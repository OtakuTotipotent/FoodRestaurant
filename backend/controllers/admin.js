const Joi = require("joi");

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

const analyticsQuerySchema = Joi.object({
  period: Joi.string()
    .valid("7d", "30d", "90d")
    .default("30d"),
});

const createDailyAnalytics = (
  startDate,
  endDate,
  revenueRows,
  orderRows,
) => {
  const days = new Map();

  for (
    let date = new Date(startDate);
    date <= endDate;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const key = date.toISOString().slice(0, 10);

    days.set(key, {
      date: key,
      revenue: 0,
      deliveredOrders: 0,
      estimatedDeliveredOrders: 0,
      totalOrders: 0,
    });
  }

  // Revenue and deliveries grouped by actual delivery date
  revenueRows.forEach((row) => {
    const day = days.get(row._id);

    if (!day) return;

    day.revenue = row.revenue;
    day.deliveredOrders = row.deliveredOrders;
    day.estimatedDeliveredOrders = row.estimatedDeliveredOrders;
  });

  // Orders placed grouped by creation date
  orderRows.forEach((row) => {
    const day = days.get(row._id);

    if (!day) return;

    day.totalOrders = row.totalOrders;
  });

  return Array.from(days.values());
};

const adminController = {
  // Dashboard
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

  // Sales analytics
  async analytics(req, res, next) {
    try {
      const { error, value } = analyticsQuerySchema.validate(
        req.query,
      );

      if (error) return next(error);

      const period = value.period;
      const numberOfDays = Number.parseInt(period, 10);

      const endDate = new Date();
      endDate.setUTCHours(23, 59, 59, 999);

      const startDate = new Date();
      startDate.setUTCHours(0, 0, 0, 0);
      startDate.setUTCDate(
        startDate.getUTCDate() - numberOfDays + 1,
      );

      const dateFilter = {
        $gte: startDate,
        $lte: endDate,
      };

      const [
        totalOrders,
        deliveredSummaryResult,
        cancelledOrders,
        revenueRows,
        orderRows,
        categoryRows,
      ] = await Promise.all([
        // Orders placed during the selected period
        Order.countDocuments({
          createdAt: dateFilter,
        }),

        // Orders delivered during the selected period
        Order.aggregate([
          {
            $match: {
              status: "Delivered",
              deliveredAt: dateFilter,
            },
          },
          {
            $group: {
              _id: null,

              deliveredOrders: { $sum: 1 },

              deliveredRevenue: { $sum: "$bill" },

              estimatedDeliveredOrders: {
                $sum: {
                  $cond: [
                    { $eq: ["$deliveredAtEstimated", true] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ]),

        // Cancellation timestamp approximated by updatedAt
        Order.countDocuments({
          status: "Cancelled",
          updatedAt: dateFilter,
        }),

        // Daily delivered revenue, grouped by deliveredAt
        Order.aggregate([
          {
            $match: {
              status: "Delivered",
              deliveredAt: dateFilter,
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$deliveredAt",
                  timezone: "UTC",
                },
              },

              revenue: { $sum: "$bill" },

              deliveredOrders: { $sum: 1 },

              estimatedDeliveredOrders: {
                $sum: {
                  $cond: [
                    { $eq: ["$deliveredAtEstimated", true] },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          { $sort: { _id: 1 } },
        ]),

        // Daily order creation volume
        Order.aggregate([
          {
            $match: {
              createdAt: dateFilter,
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$createdAt",
                  timezone: "UTC",
                },
              },

              totalOrders: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),

        // Category sales, grouped by delivery date
        Order.aggregate([
          {
            $match: {
              status: "Delivered",
              deliveredAt: dateFilter,
            },
          },
          { $unwind: "$items" },
          {
            $group: {
              _id: "$items.category",
              unitsSold: { $sum: "$items.quantity" },
              revenue: { $sum: "$items.lineTotal" },
            },
          },
          { $sort: { revenue: -1 } },
          { $limit: 8 },
        ]),
      ]);

      const summary = deliveredSummaryResult[0] || {
        deliveredOrders: 0,
        deliveredRevenue: 0,
        estimatedDeliveredOrders: 0,
      };

      const deliveredOrders = summary.deliveredOrders || 0;
      const deliveredRevenue = summary.deliveredRevenue || 0;

      const dailyTrends = createDailyAnalytics(
        startDate,
        endDate,
        revenueRows,
        orderRows,
      );

      return res.status(200).json({
        message: "Delivery-date analytics fetched successfully.",

        analytics: {
          period,

          range: {
            from: startDate.toISOString(),
            to: endDate.toISOString(),
          },

          summary: {
            totalOrders,
            deliveredOrders,
            cancelledOrders,
            deliveredRevenue,

            averageDeliveredOrderValue:
              deliveredOrders > 0
                ? Number(
                  (deliveredRevenue / deliveredOrders).toFixed(2),
                )
                : 0,

            estimatedDeliveredOrders:
              summary.estimatedDeliveredOrders || 0,
          },

          dailyTrends,

          categoryPerformance: categoryRows.map((row) => ({
            category: row._id || "Other",
            unitsSold: row.unitsSold,
            revenue: row.revenue,
          })),
        },
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = adminController;