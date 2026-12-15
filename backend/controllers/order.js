const Joi = require("joi");
const mongoose = require("mongoose");
const Order = require("../models/order");
const FoodProduct = require("../models/product");
const recordInventoryMovement = require("../services/inventoryLedger");
const OrderDTO = require("../utils/orderDTO");

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Delivered",
  "Cancelled",
];

// Allowed order status transitions
const STATUS_TRANSITIONS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

// Create HTTP errors
const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Validate MongoDB ID
const idSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

// Pagination validation
const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  status: Joi.string()
    .valid(...ORDER_STATUSES)
    .optional(),
});

// Order creation validation
const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        productId: Joi.string().hex().length(24).required(),
        quantity: Joi.number().integer().min(1).max(100).required(),
      }).required(),
    )
    .min(1)
    .max(30)
    .required(),

  delivery: Joi.object({
    customerName: Joi.string().trim().min(2).max(60).required(),

    phone: Joi.string()
      .trim()
      .pattern(/^\+?[0-9\s().-]{7,20}$/)
      .required(),

    address: Joi.string().trim().min(5).max(300).required(),

    message: Joi.string().trim().max(500).allow("").default(""),
  }).required(),
});

// Order controller
const orderController = {
  // Create a new order
  async create(req, res, next) {
    try {
      const { error, value } = createOrderSchema.validate(req.body, {
        abortEarly: false,
      });

      if (error) return next(error);

      const { items, delivery } = value;

      // Reject repeated product IDs
      const productIds = items.map((item) => item.productId);

      if (new Set(productIds).size !== productIds.length) {
        return next(
          createHttpError(
            400,
            "Duplicate products found in the order.",
          ),
        );
      }

      const session = await mongoose.startSession();

      let createdOrder;

      try {
        // Execute stock reservation and order creation atomically
        await session.withTransaction(
          async () => {
            const products = await FoodProduct.find({
              _id: { $in: productIds },
            }).session(session);

            const productMap = new Map(
              products.map((product) => [
                String(product._id),
                product,
              ]),
            );

            // Ensure all requested products exist
            if (productMap.size !== items.length) {
              throw createHttpError(
                404,
                "One or more products could not be found.",
              );
            }

            const orderItems = [];
            let bill = 0;
            const inventoryMovements = [];

            for (const item of items) {
              const product = productMap.get(item.productId);

              if (!product) {
                throw createHttpError(
                  404,
                  "Product not found.",
                );
              }

              if (
                product.isAvailable === false ||
                product.quantity < item.quantity
              ) {
                throw createHttpError(
                  409,
                  `${product.title} (${product.size}) is unavailable or has insufficient stock.`,
                );
              }

              // Atomically reserve available stock
              const stockUpdate = await FoodProduct.updateOne(
                {
                  _id: product._id,
                  isAvailable: { $ne: false },
                  quantity: { $gte: item.quantity },
                },
                {
                  $inc: {
                    quantity: -item.quantity,
                  },
                },
                { session },
              );

              if (stockUpdate.modifiedCount !== 1) {
                throw createHttpError(
                  409,
                  `Insufficient stock for ${product.title} (${product.size}).`,
                );
              }

              inventoryMovements.push({
                productId: product._id,
                productTitle: product.title,
                productSize: product.size,
                movementType: "sale",
                quantityChange: -item.quantity,
                quantityBefore: product.quantity,
                quantityAfter: product.quantity - item.quantity,
                reason: "Inventory reserved for customer order.",
                performedBy: req.user._id,
              });

              // Always calculate prices from the database
              const price = Number(product.price);

              const lineTotal = Number(
                (price * item.quantity).toFixed(2),
              );

              bill = Number((bill + lineTotal).toFixed(2));

              // Preserve product snapshot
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
            }

            // Create order
            const [order] = await Order.create(
              [
                {
                  user: req.user._id,
                  items: orderItems,
                  delivery,
                  bill,
                  status: "Pending",
                },
              ],
              { session },
            );

            for (const movement of inventoryMovements) {
              await recordInventoryMovement(
                {
                  ...movement,
                  orderId: order._id,
                },
                session,
              );
            }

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

      return res.status(201).json({
        message: "Your order has been placed successfully.",
        order: new OrderDTO(createdOrder),
      });
    } catch (error) {
      return next(error);
    }
  },

  // Show the authenticated user's orders
  async showMine(req, res, next) {
    try {
      const { error, value } = paginationSchema.validate(req.query);

      if (error) return next(error);

      const { page, limit } = value;
      const skip = (page - 1) * limit;

      const filter = {
        user: req.user._id,
      };

      const [orders, total] = await Promise.all([
        Order.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate("user", "fullname username email"),

        Order.countDocuments(filter),
      ]);

      return res.status(200).json({
        message: "Your orders were fetched successfully.",
        orders: orders.map((order) => new OrderDTO(order)),

        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  // Show all orders (admin)
  async showAll(req, res, next) {
    try {
      const { error, value } = paginationSchema.validate(req.query);

      if (error) return next(error);

      const { page, limit, status } = value;
      const skip = (page - 1) * limit;

      const filter = status ? { status } : {};

      const [orders, total] = await Promise.all([
        Order.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate("user", "fullname username email"),

        Order.countDocuments(filter),
      ]);

      return res.status(200).json({
        message: "Orders fetched successfully.",
        orders: orders.map((order) => new OrderDTO(order)),

        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  // Show one order
  async showById(req, res, next) {
    try {
      const { error, value } = idSchema.validate(req.params);

      if (error) return next(error);

      const filter = {
        _id: value.id,
      };

      // Customers can only access their own orders
      if (req.user.role !== "admin") {
        filter.user = req.user._id;
      }

      const order = await Order.findOne(filter).populate(
        "user",
        "fullname username email",
      );

      if (!order) {
        return next(
          createHttpError(404, "Order not found."),
        );
      }

      return res.status(200).json({
        message: "Order fetched successfully.",
        order: new OrderDTO(order),
      });
    } catch (error) {
      return next(error);
    }
  },

  // Customer cancellation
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

          if (!order) {
            throw createHttpError(
              404,
              "Order not found.",
            );
          }

          // Customers may cancel pending orders only
          if (order.status !== "Pending") {
            throw createHttpError(
              409,
              "Only pending orders can be cancelled by customers.",
            );
          }

          // Restore reserved stock and record inventory movements
          for (const item of order.items) {
            const product = await FoodProduct.findById(
              item.product,
            ).session(session);

            if (!product) {
              throw createHttpError(
                409,
                `Cannot restore stock: ${item.title} no longer exists in inventory.`,
              );
            }

            const quantityBefore = product.quantity;
            const quantityAfter = quantityBefore + item.quantity;

            await FoodProduct.updateOne(
              { _id: product._id },
              {
                $inc: {
                  quantity: item.quantity,
                },
              },
              { session },
            );

            await recordInventoryMovement(
              {
                productId: product._id,
                productTitle: item.title,
                productSize: item.size,
                movementType: "cancellation_return",
                quantityChange: item.quantity,
                quantityBefore,
                quantityAfter,
                reason: "Stock restored after customer cancellation.",
                orderId: order._id,
                performedBy: req.user._id,
              },
              session,
            );
          }

          order.status = "Cancelled";

          await order.save({ session });

          cancelledOrder = order;
        });
      } finally {
        await session.endSession();
      }

      return res.status(200).json({
        message: "Your order has been cancelled.",
        order: new OrderDTO(cancelledOrder),
      });
    } catch (error) {
      return next(error);
    }
  },

  // Update order status (admin)
  async updateStatus(req, res, next) {
    try {
      const { error: idError, value: idValue } =
        idSchema.validate(req.params);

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
          const order = await Order.findById(
            idValue.id,
          ).session(session);

          if (!order) {
            throw createHttpError(
              404,
              "Order not found.",
            );
          }

          const allowedTransitions =
            STATUS_TRANSITIONS[order.status] || [];

          if (!allowedTransitions.includes(value.status)) {
            throw createHttpError(
              409,
              `An order cannot move from ${order.status} to ${value.status}.`,
            );
          }

          // Restore reserved stock and record inventory movements
          if (value.status === "Cancelled") {
            for (const item of order.items) {
              const product = await FoodProduct.findById(
                item.product,
              ).session(session);

              if (!product) {
                throw createHttpError(
                  409,
                  `Cannot restore stock: ${item.title} no longer exists.`,
                );
              }

              const quantityBefore = product.quantity;
              const quantityAfter = quantityBefore + item.quantity;

              await FoodProduct.updateOne(
                { _id: product._id },
                {
                  $inc: {
                    quantity: item.quantity,
                  },
                },
                { session },
              );

              await recordInventoryMovement(
                {
                  productId: product._id,
                  productTitle: item.title,
                  productSize: item.size,
                  movementType: "cancellation_return",
                  quantityChange: item.quantity,
                  quantityBefore,
                  quantityAfter,
                  reason: "Stock restored after admin cancellation.",
                  orderId: order._id,
                  performedBy: req.user._id,
                },
                session,
              );
            }
          }

          if (value.status === "Delivered") {
            order.deliveredAt = new Date();
            order.deliveredAtEstimated = false;
          }

          order.status = value.status;

          await order.save({ session });

          updatedOrder = order;
        });
      } finally {
        await session.endSession();
      }

      return res.status(200).json({
        message: "Order status updated successfully.",
        order: new OrderDTO(updatedOrder),
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = orderController;