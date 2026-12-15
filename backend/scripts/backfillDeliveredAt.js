const mongoose = require("mongoose");

const connectDB = require("../utils/database");
const Order = require("../models/order");

const run = async () => {
  try {
    await connectDB();

    const result = await Order.updateMany(
      {
        status: "Delivered",
        $or: [
          { deliveredAt: { $exists: false } },
          { deliveredAt: null },
        ],
      },
      [
        {
          $set: {
            deliveredAt: {
              $ifNull: ["$updatedAt", "$createdAt"],
            },

            deliveredAtEstimated: true,
          },
        },
      ],
      { updatePipeline: true },
    );

    console.log("Delivered-date backfill completed.");
    console.log("Matched:", result.matchedCount);
    console.log("Modified:", result.modifiedCount);
  } catch (error) {
    console.error("Delivered-date migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();