const mongoose = require("mongoose");

const connectDB = require("../utils/database");

const FoodProduct = require("../models/product");
const InventoryMovement = require("../models/inventoryMovement");

const run = async () => {
  try {
    await connectDB();

    const products = await FoodProduct.find({}).lean();

    let inserted = 0;
    let skipped = 0;

    for (const product of products) {
      const existingOpening = await InventoryMovement.findOne({
        productId: product._id,
        movementType: "opening_balance",
      });

      if (existingOpening) {
        skipped += 1;
        continue;
      }

      // Calculate net movements already recorded.
      const netResult = await InventoryMovement.aggregate([
        {
          $match: {
            productId: product._id,
          },
        },
        {
          $group: {
            _id: null,
            netChange: {
              $sum: "$quantityChange",
            },
          },
        },
      ]);

      const netChange = netResult[0]?.netChange || 0;

      const openingQuantity =
        product.quantity - netChange;

      if (openingQuantity < 0) {
        throw new Error(
          `Invalid opening balance for ${product.title} (${product.size}).`,
        );
      }

      await InventoryMovement.updateOne(
        {
          productId: product._id,
          movementType: "opening_balance",
        },
        {
          $setOnInsert: {
            productId: product._id,
            productTitle: product.title,
            productSize: product.size,

            movementType: "opening_balance",

            quantityChange: openingQuantity,
            quantityBefore: 0,
            quantityAfter: openingQuantity,

            reason:
              "Opening balance imported from current inventory. Earlier movement history was unavailable.",

            performedBy: null,
            isEstimated: true,
          },
        },
        {
          upsert: true,
        },
      );

      inserted += 1;
    }

    console.log("Inventory opening-balance migration completed.");
    console.log("Products processed:", products.length);
    console.log("Opening balances inserted:", inserted);
    console.log("Existing balances skipped:", skipped);
  } catch (error) {
    console.error("Inventory migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();