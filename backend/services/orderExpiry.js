const mongoose = require("mongoose");
const Order = require("../models/order");
const { restoreOrderStock } = require("./orderStock");

const CHECKOUT_TTL_MINUTES = 65;
const EXPIRY_BATCH_SIZE = 100;

const expirePendingOnlineOrders = async () => {
  const now = new Date();
  const candidates = await Order.find({
    status: "Pending",
    "payment.method": "online",
    "payment.status": "pending",
    "payment.expiresAt": { $lte: now },
  })
    .select("_id")
    .limit(EXPIRY_BATCH_SIZE)
    .lean();

  let expiredCount = 0;

  for (const candidate of candidates) {
    const session = await mongoose.startSession();

    let didExpire = false;
    try {
      await session.withTransaction(async () => {
        const order = await Order.findOne({
          _id: candidate._id,
          status: "Pending",
          "payment.method": "online",
          "payment.status": "pending",
          "payment.expiresAt": { $lte: now },
        }).session(session);

        if (!order) return;

        await restoreOrderStock(
          order,
          session,
          null,
          "Stock released because the unpaid online checkout expired.",
        );

        order.status = "Cancelled";
        order.payment.status = "failed";
        order.payment.expiresAt = null;
        order.payment.checkoutUrl = "";
        await order.save({ session });
        didExpire = true;
      });
      if (didExpire) expiredCount += 1;
    } catch (error) {
      // Keep processing other expired checkouts if one transaction fails.
      console.error(`Failed to expire FoodRest order ${candidate._id}:`, error);
    } finally {
      await session.endSession();
    }
  }

  return expiredCount;
};

const startOrderExpiryWorker = () => {
  let isRunning = false;

  const run = async () => {
    if (isRunning) return;
    isRunning = true;

    try {
      const expiredCount = await expirePendingOnlineOrders();
      if (expiredCount > 0) {
        console.info(
          `FoodRest released stock for ${expiredCount} expired online order(s).`,
        );
      }
    } catch (error) {
      console.error("FoodRest order expiry worker failed:", error);
    } finally {
      isRunning = false;
    }
  };

  void run();
  const interval = setInterval(run, 60_000);
  interval.unref();
  return interval;
};

module.exports = {
  CHECKOUT_TTL_MINUTES,
  expirePendingOnlineOrders,
  startOrderExpiryWorker,
};
