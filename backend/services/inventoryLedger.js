const InventoryMovement = require("../models/inventoryMovement");

const recordInventoryMovement = async (data, session) => {
  if (!session) {
    throw new Error("Inventory movements require a database session.");
  }

  const movement = {
    productId: data.productId,
    productTitle: data.productTitle,
    productSize: data.productSize,
    movementType: data.movementType,
    quantityChange: data.quantityChange,
    quantityBefore: data.quantityBefore,
    quantityAfter: data.quantityAfter,
    reason: data.reason || "",
    orderId: data.orderId || null,
    performedBy: data.performedBy || null,
    isEstimated: data.isEstimated || false,
  };

  const [record] = await InventoryMovement.create(
    [movement],
    { session },
  );

  return record;
};

module.exports = recordInventoryMovement;