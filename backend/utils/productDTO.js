const normalizeImagePath = (imagePath) => {
  if (!imagePath) return "";

  try {
    const pathname = new URL(
      imagePath,
      "http://foodrest.local",
    ).pathname;

    if (pathname.startsWith("/public/uploads/")) {
      return pathname;
    }

    return imagePath;
  } catch {
    return imagePath;
  }
};

class FoodProductDTO {
  constructor(foodProduct) {
    this._id = foodProduct._id;
    this.title = foodProduct.title;
    this.category = foodProduct.category;
    this.description = foodProduct.description;
    this.quantity = foodProduct.quantity;
    this.price = foodProduct.price;
    this.size = foodProduct.size;
    this.isAvailable = foodProduct.isAvailable;
    this.image = normalizeImagePath(foodProduct.imagePath);
    this.createdAt = foodProduct.createdAt;
  }
}

module.exports = FoodProductDTO;