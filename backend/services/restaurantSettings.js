const RestaurantSettings = require("../models/restaurantSettings");

const DEFAULT_SETTINGS = {
  key: "default",
  restaurantName: "FoodRest",
  phone: "+92 315 4070154",
  whatsapp: "+92 315 4070154",
  email: "foodrest@foodrest.com",
  address: "",
  openingHours: "",
  socialLinks: {
    facebook: "https://www.facebook.com/foodrest",
    instagram: "https://www.instagram.com/foodrest",
    tiktok: "https://www.tiktok.com/@foodrest",
    x: "https://x.com/foodrest",
  },
  deliveryFee: 0,
  allowDelivery: true,
  allowPickup: true,
  allowCashPayment: true,
  allowOnlinePayment: true,
};

const getRestaurantSettings = async () =>
  RestaurantSettings.findOneAndUpdate(
    { key: "default" },
    { $setOnInsert: DEFAULT_SETTINGS },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

module.exports = { DEFAULT_SETTINGS, getRestaurantSettings };
