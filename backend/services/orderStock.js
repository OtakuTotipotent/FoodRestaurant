const FoodProduct = require("../models/product");
const recordInventoryMovement = require("./inventoryLedger");

const restoreOrderStock = async (
  order,
  session,
  performedBy = null,
  reason = "Stock restored after order cancellation.",
) => {
  if (order.stockRestored) return;

  for (const item of order.items) {
    const product = await FoodProduct.findById(item.product).session(session);
    if (!product) continue;

    const quantityBefore = product.quantity;
    const quantityAfter = quantityBefore + item.quantity;

    await FoodProduct.updateOne(
      { _id: product._id },
      { $inc: { quantity: item.quantity } },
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
        reason,
        orderId: order._id,
        performedBy,
      },
      session,
    );
  }

  order.stockRestored = true;
};

module.exports = { restoreOrderStock };
