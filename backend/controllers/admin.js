const FoodProduct = require("../models/product");
const Order = require("../models/order");
const User = require("../models/user");

const OrderDTO = require("../utils/orderDTO");

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Delivered",
  "Cancelled",
];

const LOW_STOCK_THRESHOLD = 5;

const adminController = {
  async dashboard(req, res, next) {
    try {
      const [
        totalProducts,
        availableProducts,
        lowStockProducts,
        outOfStockProducts,
        totalOrders,
        totalCustomers,
        orderStatusCounts,
        deliveredRevenueResult,
        recentOrders,
        bestSellingProducts,
      ] = await Promise.all([
        FoodProduct.countDocuments(),

        FoodProduct.countDocuments({
          isAvailable: { $ne: false },
          quantity: { $gt: 0 },
        }),

        FoodProduct.countDocuments({
          isAvailable: { $ne: false },
          quantity: { $gt: 0, $lte: LOW_STOCK_THRESHOLD },
        }),

        FoodProduct.countDocuments({
          $or: [
            { quantity: { $lte: 0 } },
            { isAvailable: false },
          ],
        }),

        Order.countDocuments(),

        User.countDocuments({ role: "customer" }),

        Order.aggregate([
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
        ]),

        // Revenue only from successfully delivered orders
        Order.aggregate([
          {
            $match: {
              status: "Delivered",
            },
          },
          {
            $group: {
              _id: null,
              revenue: { $sum: "$bill" },
            },
          },
        ]),

        // Latest eight orders
        Order.find({})
          .sort({ createdAt: -1 })
          .limit(8)
          .populate("user", "fullname username email"),

        // Best-selling products based on delivered orders
        Order.aggregate([
          {
            $match: {
              status: "Delivered",
            },
          },
          { $unwind: "$items" },
          {
            $group: {
              _id: {
                product: "$items.product",
                title: "$items.title",
                size: "$items.size",
              },
              unitsSold: { $sum: "$items.quantity" },
              revenue: { $sum: "$items.lineTotal" },
            },
          },
          { $sort: { unitsSold: -1 } },
          { $limit: 5 },
        ]),
      ]);

      const statusMap = new Map(
        orderStatusCounts.map(({ _id, count }) => [_id, count]),
      );

      const ordersByStatus = ORDER_STATUSES.map((status) => ({
        status,
        count: statusMap.get(status) || 0,
      }));

      const deliveredRevenue =
        deliveredRevenueResult[0]?.revenue || 0;

      return res.status(200).json({
        message: "Admin dashboard statistics fetched successfully.",

        dashboard: {
          summary: {
            totalProducts,
            availableProducts,
            lowStockProducts,
            outOfStockProducts,

            totalOrders,
            pendingOrders: statusMap.get("Pending") || 0,

            processingOrders:
              (statusMap.get("Confirmed") || 0) +
              (statusMap.get("Preparing") || 0),

            deliveredOrders: statusMap.get("Delivered") || 0,
            cancelledOrders: statusMap.get("Cancelled") || 0,

            totalCustomers,
            deliveredRevenue,
          },

          ordersByStatus,

          recentOrders: recentOrders.map(
            (order) => new OrderDTO(order),
          ),

          bestSellingProducts: bestSellingProducts.map((item) => ({
            productId: item._id.product,
            title: item._id.title,
            size: item._id.size,
            unitsSold: item.unitsSold,
            revenue: item.revenue,
          })),
        },
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = adminController;