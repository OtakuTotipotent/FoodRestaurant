const mongoose = require("mongoose");
const Joi = require("joi");

const FoodProduct = require("../models/product");
const InventoryMovement = require("../models/inventoryMovement");
const User = require("../models/user");
const Order = require("../models/order");
const RefreshToken = require("../models/token");

const OrderDTO = require("../utils/orderDTO");

const recordInventoryMovement = require("../services/inventoryLedger");

const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const idSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const movementTypes = [
  "opening_balance",
  "stock_received",
  "manual_adjustment",
  "sale",
  "cancellation_return",
  "product_removed",
];

const movementQuerySchema = paginationSchema.keys({
  type: Joi.string().valid(...movementTypes).optional(),
  productId: Joi.string().hex().length(24).optional(),
});

const customerQuerySchema = paginationSchema.keys({
  search: Joi.string().trim().max(100).allow("").default(""),
});

const customerDTO = (user, stats = {}) => ({
  _id: user._id,
  fullname: user.fullname,
  username: user.username,
  email: user.email,
  isActive: user.isActive !== false,
  createdAt: user.createdAt,

  totalOrders: stats.totalOrders || 0,
  deliveredOrders: stats.deliveredOrders || 0,
  deliveredSpend: stats.deliveredSpend || 0,
});

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const adminManagementController = {
  // List inventory movements
  async inventoryMovements(req, res, next) {
    try {
      const { error, value } = movementQuerySchema.validate(
        req.query,
      );

      if (error) return next(error);

      const { page, limit, type, productId } = value;

      const filter = {};

      if (type) filter.movementType = type;
      if (productId) filter.productId = productId;

      const [movements, total] = await Promise.all([
        InventoryMovement.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .populate("performedBy", "fullname username")
          .lean(),

        InventoryMovement.countDocuments(filter),
      ]);

      return res.status(200).json({
        message: "Inventory movements fetched successfully.",

        movements: movements.map((movement) => ({
          ...movement,
          productId: String(movement.productId),
          orderId: movement.orderId
            ? String(movement.orderId)
            : null,
          performedBy: movement.performedBy
            ? {
              _id: movement.performedBy._id,
              fullname: movement.performedBy.fullname,
              username: movement.performedBy.username,
            }
            : null,
        })),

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

  // Adjust inventory manually
  async adjustStock(req, res, next) {
    try {
      const { error: idError, value: idValue } =
        idSchema.validate({ id: req.params.productId });

      if (idError) return next(idError);

      const adjustmentSchema = Joi.object({
        quantityChange: Joi.number()
          .integer()
          .min(-10000)
          .max(10000)
          .invalid(0)
          .required(),

        reason: Joi.string().trim().min(3).max(300).required(),
      });

      const { error, value } = adjustmentSchema.validate(req.body);

      if (error) return next(error);

      const session = await mongoose.startSession();

      let updatedProduct;
      let movement;

      try {
        await session.withTransaction(async () => {
          const product = await FoodProduct.findById(
            idValue.id,
          ).session(session);

          if (!product) {
            throw createHttpError(404, "Product not found.");
          }

          const quantityBefore = product.quantity;
          const quantityAfter =
            quantityBefore + value.quantityChange;

          if (quantityAfter < 0) {
            throw createHttpError(
              409,
              "Stock adjustment would make inventory negative.",
            );
          }

          updatedProduct = await FoodProduct.findOneAndUpdate(
            {
              _id: product._id,
              quantity: quantityBefore,
            },
            {
              $inc: {
                quantity: value.quantityChange,
              },
            },
            {
              new: true,
              session,
            },
          );

          if (!updatedProduct) {
            throw createHttpError(
              409,
              "Inventory changed during adjustment. Please retry.",
            );
          }

          movement = await recordInventoryMovement(
            {
              productId: product._id,
              productTitle: product.title,
              productSize: product.size,

              movementType:
                value.quantityChange > 0
                  ? "stock_received"
                  : "manual_adjustment",

              quantityChange: value.quantityChange,
              quantityBefore,
              quantityAfter,
              reason: value.reason,
              performedBy: req.user._id,
            },
            session,
          );
        });
      } finally {
        await session.endSession();
      }

      return res.status(200).json({
        message: "Inventory adjusted successfully.",

        product: {
          _id: updatedProduct._id,
          title: updatedProduct.title,
          size: updatedProduct.size,
          quantity: updatedProduct.quantity,
        },

        movement,
      });
    } catch (error) {
      return next(error);
    }
  },

  // List customers
  async customers(req, res, next) {
    try {
      const { error, value } = customerQuerySchema.validate(
        req.query,
      );

      if (error) return next(error);

      const { page, limit, search } = value;

      const filter = {
        role: "customer",
      };

      if (search) {
        const expression = new RegExp(escapeRegex(search), "i");

        filter.$or = [
          { fullname: expression },
          { username: expression },
          { email: expression },
        ];
      }

      const [users, total] = await Promise.all([
        User.find(filter)
          .select("_id fullname username email isActive createdAt")
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        User.countDocuments(filter),
      ]);

      const userIds = users.map((user) => user._id);

      const stats = await Order.aggregate([
        {
          $match: {
            user: { $in: userIds },
          },
        },
        {
          $group: {
            _id: "$user",

            totalOrders: { $sum: 1 },

            deliveredOrders: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "Delivered"] },
                  1,
                  0,
                ],
              },
            },

            deliveredSpend: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "Delivered"] },
                  "$bill",
                  0,
                ],
              },
            },
          },
        },
      ]);

      const statsMap = new Map(
        stats.map((item) => [String(item._id), item]),
      );

      return res.status(200).json({
        message: "Customers fetched successfully.",

        customers: users.map((user) =>
          customerDTO(
            user,
            statsMap.get(String(user._id)),
          ),
        ),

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

  // Customer details and recent orders
  async customerDetails(req, res, next) {
    try {
      const { error, value } = idSchema.validate(req.params);

      if (error) return next(error);

      const customer = await User.findOne({
        _id: value.id,
        role: "customer",
      }).select("_id fullname username email isActive createdAt");

      if (!customer) {
        return next(createHttpError(404, "Customer not found."));
      }

      const [statsResult, recentOrders] = await Promise.all([
        Order.aggregate([
          {
            $match: {
              user: customer._id,
            },
          },
          {
            $group: {
              _id: null,

              totalOrders: { $sum: 1 },

              deliveredOrders: {
                $sum: {
                  $cond: [
                    { $eq: ["$status", "Delivered"] },
                    1,
                    0,
                  ],
                },
              },

              deliveredSpend: {
                $sum: {
                  $cond: [
                    { $eq: ["$status", "Delivered"] },
                    "$bill",
                    0,
                  ],
                },
              },
            },
          },
        ]),

        Order.find({ user: customer._id })
          .sort({ createdAt: -1 })
          .limit(10)
          .populate("user", "fullname username email"),
      ]);

      return res.status(200).json({
        message: "Customer details fetched successfully.",

        customer: customerDTO(
          customer,
          statsResult[0],
        ),

        recentOrders: recentOrders.map(
          (order) => new OrderDTO(order),
        ),
      });
    } catch (error) {
      return next(error);
    }
  },

  // Activate or deactivate a customer
  async updateCustomerStatus(req, res, next) {
    try {
      const { error: idError, value: idValue } =
        idSchema.validate(req.params);

      if (idError) return next(idError);

      const statusSchema = Joi.object({
        isActive: Joi.boolean().required(),
      });

      const { error, value } = statusSchema.validate(req.body);

      if (error) return next(error);

      const customer = await User.findOneAndUpdate(
        {
          _id: idValue.id,
          role: "customer",
        },
        {
          $set: {
            isActive: value.isActive,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      ).select("_id fullname username email isActive createdAt");

      if (!customer) {
        return next(createHttpError(404, "Customer not found."));
      }

      // Revoke refresh sessions when account is disabled
      if (!value.isActive) {
        await RefreshToken.deleteMany({
          userId: customer._id,
        });
      }

      return res.status(200).json({
        message: value.isActive
          ? "Customer account activated."
          : "Customer account deactivated.",

        customer: customerDTO(customer),
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = adminManagementController;