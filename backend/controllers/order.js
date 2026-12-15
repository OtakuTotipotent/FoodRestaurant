const crypto = require("crypto");
const Joi = require("joi");
const mongoose = require("mongoose");
const Order = require("../models/order");
const FoodProduct = require("../models/product");
const recordInventoryMovement = require("../services/inventoryLedger");
const { restoreOrderStock } = require("../services/orderStock");
const { CHECKOUT_TTL_MINUTES } = require("../services/orderExpiry");
const OrderDTO = require("../utils/orderDTO");
const { getRestaurantSettings } = require("../services/restaurantSettings");
const { createCheckout, fetchPayment } = require("../services/safepay");
const { SAFEPAY_WEBHOOK_SECRET } = require("../configs/index");

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Delivered",
  "Completed",
  "Cancelled",
];
const STATUS_TRANSITIONS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["Ready for Pickup", "Delivered", "Cancelled"],
  "Ready for Pickup": ["Completed", "Cancelled"],
  Delivered: [],
  Completed: [],
  Cancelled: [],
};

const createHttpError = (status, message) =>
  Object.assign(new Error(message), { status });
const idSchema = Joi.object({ id: Joi.string().hex().length(24).required() });
const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  status: Joi.string()
    .valid(...ORDER_STATUSES)
    .optional(),
});
const phonePattern = /^\+?[0-9\s().-]{7,20}$/;
const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        productId: Joi.string().hex().length(24).required(),
        quantity: Joi.number().integer().min(1).max(100).required(),
      }),
    )
    .min(1)
    .max(30)
    .required(),
  delivery: Joi.object({
    customerName: Joi.string().trim().min(2).max(60).required(),
    phone: Joi.string().trim().pattern(phonePattern).required(),
    email: Joi.string().trim().email().allow("").default(""),
    address: Joi.string().trim().max(300).allow("").default(""),
    message: Joi.string().trim().max(500).allow("").default(""),
  }).required(),
  fulfillmentType: Joi.string().valid("delivery", "pickup").default("delivery"),
  scheduledFor: Joi.date().iso().allow(null).default(null),
  paymentMethod: Joi.string().valid("cash", "online").default("cash"),
});

const orderNumber = () => {
  const date = new Date();
  const datePart = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `FR-${datePart}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
};

const normalizePhone = (phone) => String(phone || "").replace(/[\s().-]/g, "");

const markPaymentSucceeded = async (tracker, data = {}) => {
  const order = await Order.findOne({ "payment.tracker": tracker });
  if (!order || order.payment.status === "paid") return order;

  const expectedAmount = Math.round(order.bill * 100);
  const actualAmount = Number(
    data.amount ?? data.purchase_totals?.base_amount?.amount,
  );
  const currency = data.currency ?? data.purchase_totals?.base_amount?.currency;
  if (!Number.isInteger(actualAmount) || actualAmount !== expectedAmount) {
    throw createHttpError(
      400,
      "Safepay payment amount does not match the order total.",
    );
  }
  if (currency !== "PKR") {
    throw createHttpError(
      400,
      "Safepay payment currency does not match the order currency.",
    );
  }

  order.payment.status = "paid";
  order.payment.paidAt = new Date();
  order.payment.expiresAt = null;
  order.payment.checkoutUrl = "";
  if (order.status === "Cancelled") order.payment.refundStatus = "pending";
  order.payment.transactionRef =
    data.action?.token || data.request_id || tracker;
  await order.save();
  return order;
};

const populateOrder = (query) =>
  query.populate("user", "fullname username email");

const orderController = {
  async create(req, res, next) {
    try {
      const { error, value } = createOrderSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      if (error) return next(error);

      const { items, delivery, fulfillmentType, scheduledFor, paymentMethod } =
        value;
      const settings = await getRestaurantSettings();
      if (fulfillmentType === "delivery" && !settings.allowDelivery)
        return next(
          createHttpError(400, "Home delivery is currently unavailable."),
        );
      if (fulfillmentType === "pickup" && !settings.allowPickup)
        return next(createHttpError(400, "Pickup is currently unavailable."));
      if (paymentMethod === "cash" && !settings.allowCashPayment)
        return next(
          createHttpError(400, "Cash payment is currently unavailable."),
        );
      if (fulfillmentType === "delivery" && !delivery.address.trim())
        return next(createHttpError(400, "Delivery address is required."));
      if (paymentMethod === "online" && !settings.allowOnlinePayment)
        return next(
          createHttpError(400, "Online payment is currently unavailable."),
        );
      if (scheduledFor) {
        const earliest = Date.now() + 30 * 60 * 1000;
        const latest = Date.now() + 14 * 24 * 60 * 60 * 1000;
        if (
          scheduledFor.getTime() < earliest ||
          scheduledFor.getTime() > latest
        ) {
          return next(
            createHttpError(
              400,
              "Scheduled orders must be at least 30 minutes ahead and within the next 14 days.",
            ),
          );
        }
      }

      const uniqueProductIds = items.map((item) => item.productId);
      if (new Set(uniqueProductIds).size !== uniqueProductIds.length)
        return next(
          createHttpError(400, "Duplicate products found in the order."),
        );

      const session = await mongoose.startSession();
      let createdOrder;
      try {
        await session.withTransaction(
          async () => {
            const products = await FoodProduct.find({
              _id: { $in: uniqueProductIds },
            }).session(session);
            const productMap = new Map(
              products.map((product) => [String(product._id), product]),
            );
            if (productMap.size !== items.length)
              throw createHttpError(
                404,
                "One or more products could not be found.",
              );

            const orderItems = [];
            const movements = [];
            let subtotal = 0;
            for (const item of items) {
              const product = productMap.get(item.productId);
              if (
                !product ||
                product.isAvailable === false ||
                product.quantity < item.quantity
              ) {
                throw createHttpError(
                  409,
                  `${product?.title || "A requested product"} is unavailable or has insufficient stock.`,
                );
              }
              const stockUpdate = await FoodProduct.updateOne(
                {
                  _id: product._id,
                  isAvailable: { $ne: false },
                  quantity: { $gte: item.quantity },
                },
                { $inc: { quantity: -item.quantity } },
                { session },
              );
              if (stockUpdate.modifiedCount !== 1)
                throw createHttpError(
                  409,
                  `Insufficient stock for ${product.title} (${product.size}).`,
                );

              const price = Number(product.price);
              const lineTotal = Number((price * item.quantity).toFixed(2));
              subtotal = Number((subtotal + lineTotal).toFixed(2));
              orderItems.push({
                product: product._id,
                title: product.title,
                category: product.category,
                size: product.size,
                image: product.imagePath,
                quantity: item.quantity,
                price,
                lineTotal,
              });
              movements.push({
                productId: product._id,
                productTitle: product.title,
                productSize: product.size,
                movementType: "sale",
                quantityChange: -item.quantity,
                quantityBefore: product.quantity,
                quantityAfter: product.quantity - item.quantity,
                reason: "Inventory reserved for customer order.",
                performedBy: req.user?._id || null,
              });
            }

            const deliveryFee =
              fulfillmentType === "delivery"
                ? Number(settings.deliveryFee || 0)
                : 0;
            const bill = Number((subtotal + deliveryFee).toFixed(2));
            const [order] = await Order.create(
              [
                {
                  orderNumber: orderNumber(),
                  user: req.user?._id || null,
                  items: orderItems,
                  delivery: {
                    ...delivery,
                    phone: normalizePhone(delivery.phone),
                    address:
                      fulfillmentType === "delivery" ? delivery.address : "",
                  },
                  fulfillmentType,
                  scheduledFor: scheduledFor || null,
                  payment: {
                    method: paymentMethod,
                    status: "pending",
                    provider: paymentMethod === "online" ? "safepay" : "none",
                  },
                  subtotal,
                  deliveryFee,
                  bill,
                  status: "Pending",
                },
              ],
              { session },
            );

            for (const movement of movements)
              await recordInventoryMovement(
                { ...movement, orderId: order._id },
                session,
              );
            createdOrder = order;
          },
          {
            readConcern: { level: "snapshot" },
            writeConcern: { w: "majority" },
          },
        );
      } finally {
        await session.endSession();
      }

      if (paymentMethod === "online") {
        try {
          const checkout = await createCheckout(createdOrder);
          createdOrder.payment.tracker = checkout.tracker;
          createdOrder.payment.checkoutUrl = checkout.checkoutUrl;
          createdOrder.payment.expiresAt = new Date(
            Date.now() + CHECKOUT_TTL_MINUTES * 60 * 1000,
          );
          await createdOrder.save();
          return res.status(201).json({
            message: "Order created. Complete your payment to confirm it.",
            order: new OrderDTO(createdOrder),
            checkoutUrl: checkout.checkoutUrl,
          });
        } catch (paymentError) {
          const rollbackSession = await mongoose.startSession();
          try {
            await rollbackSession.withTransaction(async () => {
              const order = await Order.findById(createdOrder._id).session(
                rollbackSession,
              );
              if (order && !order.stockRestored) {
                await restoreOrderStock(
                  order,
                  rollbackSession,
                  req.user?._id || null,
                  "Stock restored because online checkout could not be initialized.",
                );
                order.status = "Cancelled";
                order.payment.status = "failed";
                order.payment.expiresAt = null;
                order.payment.checkoutUrl = "";
                await order.save({ session: rollbackSession });
              }
            });
          } finally {
            await rollbackSession.endSession();
          }
          return next(paymentError);
        }
      }

      return res.status(201).json({
        message: "Your order has been placed successfully.",
        order: new OrderDTO(createdOrder),
      });
    } catch (error) {
      return next(error);
    }
  },

  async showMine(req, res, next) {
    try {
      const { error, value } = paginationSchema.validate(req.query);
      if (error) return next(error);
      const filter = { user: req.user._id };
      const [orders, total] = await Promise.all([
        populateOrder(
          Order.find(filter)
            .sort({ createdAt: -1 })
            .skip((value.page - 1) * value.limit)
            .limit(value.limit),
        ),
        Order.countDocuments(filter),
      ]);
      return res.status(200).json({
        message: "Your orders were fetched successfully.",
        orders: orders.map((order) => new OrderDTO(order)),
        pagination: {
          page: value.page,
          limit: value.limit,
          total,
          totalPages: Math.ceil(total / value.limit),
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  async showAll(req, res, next) {
    try {
      const { error, value } = paginationSchema.validate(req.query);
      if (error) return next(error);
      const filter = value.status ? { status: value.status } : {};
      const [orders, total] = await Promise.all([
        populateOrder(
          Order.find(filter)
            .sort({ createdAt: -1 })
            .skip((value.page - 1) * value.limit)
            .limit(value.limit),
        ),
        Order.countDocuments(filter),
      ]);
      return res.status(200).json({
        message: "Orders fetched successfully.",
        orders: orders.map((order) => new OrderDTO(order)),
        pagination: {
          page: value.page,
          limit: value.limit,
          total,
          totalPages: Math.ceil(total / value.limit),
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  async showById(req, res, next) {
    try {
      const { error, value } = idSchema.validate(req.params);
      if (error) return next(error);
      const filter = { _id: value.id };
      if (req.user.role !== "admin") filter.user = req.user._id;
      const order = await populateOrder(Order.findOne(filter));
      if (!order) return next(createHttpError(404, "Order not found."));
      return res
        .status(200)
        .json({
          message: "Order fetched successfully.",
          order: new OrderDTO(order),
        });
    } catch (error) {
      return next(error);
    }
  },

  async cancel(req, res, next) {
    try {
      const { error, value } = idSchema.validate(req.params);
      if (error) return next(error);
      const session = await mongoose.startSession();
      let cancelledOrder;
      try {
        await session.withTransaction(async () => {
          const order = await Order.findOne({
            _id: value.id,
            user: req.user._id,
          }).session(session);
          if (!order) throw createHttpError(404, "Order not found.");
          if (order.status !== "Pending")
            throw createHttpError(
              409,
              "Only pending orders can be cancelled by customers.",
            );
          if (order.payment.status === "paid")
            throw createHttpError(
              409,
              "A paid order cannot be cancelled online. Contact FoodRest for assistance.",
            );
          if (
            order.payment.method === "online" &&
            order.payment.expiresAt &&
            order.payment.expiresAt > new Date()
          ) {
            throw createHttpError(
              409,
              "This online payment session is still active. Wait for it to expire or contact FoodRest for assistance.",
            );
          }
          await restoreOrderStock(
            order,
            session,
            req.user._id,
            "Stock restored after customer cancellation.",
          );
          order.status = "Cancelled";
          await order.save({ session });
          cancelledOrder = order;
        });
      } finally {
        await session.endSession();
      }
      return res
        .status(200)
        .json({
          message: "Your order has been cancelled.",
          order: new OrderDTO(cancelledOrder),
        });
    } catch (error) {
      return next(error);
    }
  },

  async trackGuest(req, res, next) {
    try {
      const schema = Joi.object({
        orderNumber: Joi.string().trim().min(8).max(40).required(),
        phone: Joi.string().trim().pattern(phonePattern).required(),
      });
      const { error, value } = schema.validate(req.query);
      if (error) return next(error);
      const order = await populateOrder(
        Order.findOne({
          orderNumber: value.orderNumber.toUpperCase(),
          "delivery.phone": normalizePhone(value.phone),
        }),
      );
      if (!order)
        return next(
          createHttpError(
            404,
            "No order matches that reference and phone number.",
          ),
        );
      return res
        .status(200)
        .json({ message: "Order found.", order: new OrderDTO(order) });
    } catch (error) {
      return next(error);
    }
  },

  async paymentStatus(req, res, next) {
    try {
      const tracker = String(req.query.tracker || "").trim();
      if (!tracker || tracker.length > 150)
        return next(
          createHttpError(400, "A valid payment tracker is required."),
        );
      const order = await Order.findOne({ "payment.tracker": tracker });
      if (!order)
        return next(createHttpError(404, "Payment session not found."));

      if (order.payment.status !== "paid") {
        try {
          const response = await fetchPayment(tracker);
          const trackerInfo = response?.data?.tracker || {};
          if (trackerInfo.state === "TRACKER_ENDED") {
            await markPaymentSucceeded(tracker, {
              amount: trackerInfo.purchase_totals?.base_amount?.amount,
              currency: trackerInfo.purchase_totals?.base_amount?.currency,
              action: response?.data?.action,
              request_id: trackerInfo.next_actions?.CYBERSOURCE?.request_id,
            });
          }
        } catch (verificationError) {
          // A webhook can confirm the payment asynchronously; retain pending status on transient API errors.
          if (verificationError.status) throw verificationError;
        }
      }

      const refreshed = await Order.findById(order._id).select(
        "orderNumber status payment",
      );
      return res.status(200).json({
        orderNumber: refreshed.orderNumber,
        orderStatus: refreshed.status,
        paymentStatus: refreshed.payment.status,
        refundStatus: refreshed.payment.refundStatus,
        checkoutUrl:
          refreshed.payment.status === "pending" &&
          refreshed.payment.expiresAt > new Date()
            ? refreshed.payment.checkoutUrl
            : "",
        expiresAt: refreshed.payment.expiresAt,
      });
    } catch (error) {
      return next(error);
    }
  },

  async retryPayment(req, res, next) {
    try {
      const schema = Joi.object({
        phone: Joi.string().trim().pattern(phonePattern).required(),
      });
      const { error, value } = schema.validate(req.body);
      if (error) return next(error);
      const order = await Order.findOne({
        orderNumber: String(req.params.orderNumber || "").toUpperCase(),
        "delivery.phone": normalizePhone(value.phone),
      });
      if (!order) return next(createHttpError(404, "Order not found."));
      if (
        order.status !== "Pending" ||
        order.payment.method !== "online" ||
        order.payment.status === "paid"
      ) {
        return next(
          createHttpError(409, "This order is not eligible for payment retry."),
        );
      }

      const now = new Date();
      if (
        order.payment.expiresAt &&
        order.payment.expiresAt > now &&
        order.payment.checkoutUrl
      ) {
        return res.status(200).json({
          checkoutUrl: order.payment.checkoutUrl,
          message:
            "Your existing payment session is still active. Continue that checkout to avoid duplicate payments.",
        });
      }

      const checkout = await createCheckout(order);
      order.payment.tracker = checkout.tracker;
      order.payment.checkoutUrl = checkout.checkoutUrl;
      order.payment.status = "pending";
      order.payment.expiresAt = new Date(
        Date.now() + CHECKOUT_TTL_MINUTES * 60 * 1000,
      );
      await order.save();
      return res
        .status(200)
        .json({
          checkoutUrl: checkout.checkoutUrl,
          message: "A new payment session is ready.",
        });
    } catch (error) {
      return next(error);
    }
  },

  async safepayWebhook(req, res, next) {
    try {
      if (!SAFEPAY_WEBHOOK_SECRET)
        return next(
          createHttpError(
            503,
            "Safepay webhook verification is not configured.",
          ),
        );
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from("");
      const signature = req.get("X-SFPY-SIGNATURE") || "";
      const expected = crypto
        .createHmac("sha512", SAFEPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest("hex");
      const receivedBuffer = Buffer.from(signature, "hex");
      const expectedBuffer = Buffer.from(expected, "hex");
      if (
        !signature ||
        receivedBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
      ) {
        return res.status(400).json({ message: "Invalid webhook signature." });
      }

      const event = JSON.parse(rawBody.toString("utf8"));
      if (event.type === "payment.succeeded") {
        const rawTracker = event.data?.tracker;
        const tracker =
          typeof rawTracker === "string" ? rawTracker : rawTracker?.token;
        if (tracker) await markPaymentSucceeded(tracker, event.data);
      }
      // payment.failed can be a retryable card attempt; do not cancel or release stock here.
      return res.status(200).json({ received: true });
    } catch (error) {
      return next(error);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const { error: idError, value: idValue } = idSchema.validate(req.params);
      if (idError) return next(idError);
      const statusSchema = Joi.object({
        status: Joi.string()
          .valid(...ORDER_STATUSES)
          .required(),
      });
      const { error, value } = statusSchema.validate(req.body);
      if (error) return next(error);
      const session = await mongoose.startSession();
      let updatedOrder;
      try {
        await session.withTransaction(async () => {
          const order = await Order.findById(idValue.id).session(session);
          if (!order) throw createHttpError(404, "Order not found.");
          const allowed =
            order.status === "Preparing"
              ? [
                  order.fulfillmentType === "pickup"
                    ? "Ready for Pickup"
                    : "Delivered",
                  "Cancelled",
                ]
              : order.status === "Ready for Pickup"
                ? ["Completed", "Cancelled"]
                : STATUS_TRANSITIONS[order.status] || [];
          if (!allowed.includes(value.status))
            throw createHttpError(
              409,
              `An order cannot move from ${order.status} to ${value.status} for this fulfilment method.`,
            );
          if (
            order.payment.method === "online" &&
            order.payment.status !== "paid" &&
            [
              "Confirmed",
              "Preparing",
              "Ready for Pickup",
              "Delivered",
              "Completed",
            ].includes(value.status)
          ) {
            throw createHttpError(
              409,
              "Online payment must be confirmed before FoodRest can process this order.",
            );
          }
          if (value.status === "Cancelled") {
            if (order.payment.status === "paid") {
              throw createHttpError(
                409,
                "This order has already been paid. Refund it through Safepay before cancelling it.",
              );
            }
            if (
              order.payment.method === "online" &&
              order.payment.expiresAt &&
              order.payment.expiresAt > new Date()
            ) {
              throw createHttpError(
                409,
                "This online payment session is still active. Wait for it to expire before cancelling the order.",
              );
            }
            await restoreOrderStock(
              order,
              session,
              req.user._id,
              "Stock restored after admin cancellation.",
            );
          }
          if (value.status === "Delivered" || value.status === "Completed") {
            order.deliveredAt = new Date();
            order.deliveredAtEstimated = false;
            if (
              order.payment.method === "cash" &&
              order.payment.status !== "paid"
            ) {
              order.payment.status = "paid";
              order.payment.paidAt = new Date();
            }
          }
          order.status = value.status;
          await order.save({ session });
          updatedOrder = order;
        });
      } finally {
        await session.endSession();
      }
      return res
        .status(200)
        .json({
          message: "Order status updated successfully.",
          order: new OrderDTO(updatedOrder),
        });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = orderController;
