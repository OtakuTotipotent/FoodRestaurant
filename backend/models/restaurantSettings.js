const mongoose = require("mongoose");
const { Schema } = mongoose;

const socialLinksSchema = new Schema(
  {
    facebook: { type: String, trim: true, default: "" },
    instagram: { type: String, trim: true, default: "" },
    tiktok: { type: String, trim: true, default: "" },
    x: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const restaurantSettingsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true, immutable: true },
    restaurantName: { type: String, trim: true, default: "FoodRest" },
    phone: { type: String, trim: true, default: "+92 315 4070154" },
    whatsapp: { type: String, trim: true, default: "+92 315 4070154" },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "foodrest@foodrest.com",
    },
    address: { type: String, trim: true, default: "" },
    openingHours: { type: String, trim: true, default: "" },
    socialLinks: {
      type: socialLinksSchema,
      default: () => ({
        facebook: "https://www.facebook.com/foodrest",
        instagram: "https://www.instagram.com/foodrest",
        tiktok: "https://www.tiktok.com/@foodrest",
        x: "https://x.com/foodrest",
      }),
    },
    deliveryFee: { type: Number, min: 0, default: 0 },
    allowDelivery: { type: Boolean, default: true },
    allowPickup: { type: Boolean, default: true },
    allowCashPayment: { type: Boolean, default: true },
    allowOnlinePayment: { type: Boolean, default: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model(
  "RestaurantSettings",
  restaurantSettingsSchema,
  "RestaurantSettings",
);
