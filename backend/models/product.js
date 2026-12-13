const mongoose = require("mongoose");

const { Schema } = mongoose;

const foodProductSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
    size: {
      type: String,
      required: true,
      enum: ["Small", "Medium", "Large", "Extra"],
    },
    imagePath: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate product variants globally
foodProductSchema.index(
  { title: 1, size: 1 },
  {
    unique: true,
    collation: {
      locale: "en",
      strength: 2,
    },
    name: "unique_product_title_size",
  },
);

module.exports = mongoose.model(
  "FoodProduct",
  foodProductSchema,
  "FoodProduct",
);
