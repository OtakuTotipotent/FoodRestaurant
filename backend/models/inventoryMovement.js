const mongoose = require("mongoose");

const { Schema } = mongoose;

const inventoryMovementSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "FoodProduct",
      required: true,
    },

    productTitle: {
      type: String,
      required: true,
    },

    productSize: {
      type: String,
      required: true,
    },

    movementType: {
      type: String,
      enum: [
        "opening_balance",
        "stock_received",
        "manual_adjustment",
        "sale",
        "cancellation_return",
        "product_removed",
      ],
      required: true,
    },

    quantityChange: {
      type: Number,
      required: true,
    },

    quantityBefore: {
      type: Number,
      required: true,
      min: 0,
    },

    quantityAfter: {
      type: Number,
      required: true,
      min: 0,
    },

    reason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },

    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    isEstimated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

inventoryMovementSchema.index({
  productId: 1,
  createdAt: -1,
});

inventoryMovementSchema.index({
  createdAt: -1,
});

inventoryMovementSchema.index({
  movementType: 1,
  createdAt: -1,
});

inventoryMovementSchema.index(
  { productId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      movementType: "opening_balance",
    },
    name: "unique_product_opening_balance",
  },
);

module.exports = mongoose.model(
  "InventoryMovement",
  inventoryMovementSchema,
  "InventoryMovement",
);
