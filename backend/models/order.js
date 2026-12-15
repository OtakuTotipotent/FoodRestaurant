const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderItemSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "FoodProduct",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    size: { type: String, required: true },
    image: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const customerSchema = new Schema(
  {
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    address: { type: String, trim: true, default: "" },
    message: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { _id: false },
);

const paymentSchema = new Schema(
  {
    method: {
      type: String,
      enum: ["cash", "online"],
      required: true,
      default: "cash",
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    provider: { type: String, enum: ["none", "safepay"], default: "none" },
    tracker: { type: String, default: "", index: true },
    checkoutUrl: { type: String, default: "" },
    transactionRef: { type: String, default: "" },
    paidAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    refundStatus: {
      type: String,
      enum: ["none", "pending", "refunded"],
      default: "none",
    },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    user: { type: Schema.Types.ObjectId, ref: "User", default: null },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain at least one item.",
      },
    },
    delivery: { type: customerSchema, required: true },
    fulfillmentType: {
      type: String,
      enum: ["delivery", "pickup"],
      default: "delivery",
    },
    scheduledFor: { type: Date, default: null },
    payment: { type: paymentSchema, required: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0, default: 0 },
    bill: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Preparing",
        "Ready for Pickup",
        "Delivered",
        "Completed",
        "Cancelled",
      ],
      default: "Pending",
    },
    stockRestored: { type: Boolean, default: false },
    deliveredAt: { type: Date, default: null },
    deliveredAtEstimated: { type: Boolean, default: false },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "delivery.phone": 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema, "Order");
