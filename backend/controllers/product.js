const fs = require("fs/promises");
const path = require("path");
const Joi = require("joi");
const mongoose = require("mongoose");

const Order = require("../models/order");
const recordInventoryMovement = require("../services/inventoryLedger");
const FoodProduct = require("../models/product");
const FoodProductDTO = require("../utils/productDTO");

const uploadDirectory = path.resolve(
  __dirname,
  "../public/uploads",
);

const PRODUCT_SIZES = [
  "Small",
  "Medium",
  "Large",
  "Extra",
];

const idSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

const productSchema = Joi.object({
  title: Joi.string().trim().min(3).max(30).required(),

  category: Joi.string().trim().min(3).max(30).required(),

  description: Joi.string().trim().max(100).required(),

  quantity: Joi.number().integer().min(0).required(),

  price: Joi.number().min(0).precision(2).required(),

  size: Joi.string().valid(...PRODUCT_SIZES).required(),

  stockReason: Joi.string().trim().max(300).allow(""),

  isAvailable: Joi.boolean().required(),
});

const normalizeTitle = (title) =>
  title.trim().replace(/\s+/g, " ");

const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Delete a local file safely
const removeFile = async (filePath) => {
  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Image cleanup failed:", error);
    }
  }
};

// Resolve only images managed by this application
const getManagedImagePath = (imageUrl) => {
  try {
    const pathname = new URL(
      imageUrl,
      "http://foodrest.local",
    ).pathname;

    const marker = "/public/uploads/";
    const markerIndex = pathname.lastIndexOf(marker);

    if (markerIndex === -1) return null;

    const filename = decodeURIComponent(
      pathname.slice(markerIndex + marker.length),
    );

    if (!filename || filename !== path.basename(filename)) {
      return null;
    }

    return path.join(uploadDirectory, filename);
  } catch {
    return null;
  }
};

const removeManagedImage = async (imageUrl) => {
  const imagePath = getManagedImagePath(imageUrl);

  if (imagePath) {
    await removeFile(imagePath);
  }
};

// Generate public URL for uploaded image
const createImageUrl = (filename) => {
  return `/public/uploads/${filename}`;
};

// Find duplicate title + size, ignoring capitalization
const findDuplicate = async (title, size, excludeId = null) => {
  const filter = { title, size };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  return FoodProduct.findOne(filter).collation({
    locale: "en",
    strength: 2,
  });
};

const handleDuplicateError = (error, next) => {
  if (error.code === 11000) {
    return next(
      createHttpError(
        409,
        "A product with this name and size already exists.",
      ),
    );
  }

  return next(error);
};

const productListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(20),

  search: Joi.string().trim().max(100).allow("").default(""),

  category: Joi.string().trim().max(50).allow("").default(""),

  available: Joi.string()
    .valid("all", "true", "false")
    .default("all"),

  sortBy: Joi.string()
    .valid("title_asc", "price_asc", "price_desc", "newest")
    .default("title_asc"),

  grouped: Joi.string()
    .valid("true", "false")
    .default("false"),
});

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const PRODUCT_SORTS = {
  title_asc: { title: 1 },

  price_asc: { minPrice: 1, title: 1 },

  price_desc: { minPrice: -1, title: 1 },

  newest: { newest: -1, title: 1 },
};

const productController = {
  // Create product
  async create(req, res, next) {
    try {
      if (!req.file) {
        return next(
          createHttpError(400, "Product image is required."),
        );
      }

      const { error, value } = productSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        await removeFile(req.file.path);
        return next(error);
      }

      const data = {
        ...value,
        title: normalizeTitle(value.title),
      };

      const duplicate = await findDuplicate(
        data.title,
        data.size,
      );

      if (duplicate) {
        await removeFile(req.file.path);

        return next(
          createHttpError(
            409,
            "A product with this name and size already exists.",
          ),
        );
      }

      const session = await mongoose.startSession();

      let product;

      try {
        await session.withTransaction(async () => {
          const [createdProduct] = await FoodProduct.create(
            [
              {
                ...data,
                imagePath: createImageUrl(req.file.filename),
              },
            ],
            { session },
          );

          product = createdProduct;

          // Record the product's opening inventory
          await recordInventoryMovement(
            {
              productId: product._id,
              productTitle: product.title,
              productSize: product.size,
              movementType: "opening_balance",
              quantityChange: product.quantity,
              quantityBefore: 0,
              quantityAfter: product.quantity,
              reason: "Initial product inventory.",
              performedBy: req.user._id,
            },
            session,
          );
        });
      } finally {
        await session.endSession();
      }

      return res.status(201).json({
        message: "New food product created successfully.",
        product: new FoodProductDTO(product),
      });
    } catch (error) {
      await removeFile(req.file?.path);

      return handleDuplicateError(error, next);
    }
  },

  // Show all products
  async showAll(req, res, next) {
    try {
      const { error, value } = productListQuerySchema.validate(
        req.query,
      );

      if (error) return next(error);

      const {
        page,
        limit,
        search,
        category,
        available,
        sortBy,
        grouped,
      } = value;

      const filter = {};

      if (search) {
        const expression = new RegExp(escapeRegex(search), "i");

        filter.$or = [
          { title: expression },
          { category: expression },
          { description: expression },
        ];
      }

      if (category) {
        filter.category = new RegExp(
          `^${escapeRegex(category)}$`,
          "i",
        );
      }

      if (available === "true") {
        filter.isAvailable = { $ne: false };
        filter.quantity = { $gt: 0 };
      }

      if (available === "false") {
        filter.$and = [
          ...(filter.$and || []),
          {
            $or: [
              { isAvailable: false },
              { quantity: { $lte: 0 } },
            ],
          },
        ];
      }

      let products = [];
      let total = 0;

      if (grouped === "true") {
        // Paginate by normalized dish title.
        // All size variants of a dish remain on the same page.
        const result = await FoodProduct.aggregate([
          { $match: filter },

          {
            $sort: {
              title: 1,
              size: 1,
            },
          },

          {
            $addFields: {
              normalizedTitle: {
                $toLower: {
                  $trim: {
                    input: "$title",
                  },
                },
              },
            },
          },

          {
            $group: {
              _id: "$normalizedTitle",

              title: { $first: "$title" },

              minPrice: { $min: "$price" },

              newest: { $max: "$createdAt" },

              variants: {
                $push: "$$ROOT",
              },
            },
          },

          {
            $sort: PRODUCT_SORTS[sortBy],
          },

          {
            $facet: {
              metadata: [
                { $count: "total" },
              ],

              data: [
                { $skip: (page - 1) * limit },
                { $limit: limit },
                { $unwind: "$variants" },
                {
                  $replaceRoot: {
                    newRoot: "$variants",
                  },
                },
              ],
            },
          },
        ]);

        total = result[0]?.metadata[0]?.total || 0;

        products = result[0]?.data || [];
      } else {
        // Admin view: paginate individual variants
        const sort =
          sortBy === "price_asc"
            ? { price: 1 }
            : sortBy === "price_desc"
              ? { price: -1 }
              : sortBy === "newest"
                ? { createdAt: -1 }
                : { title: 1, size: 1 };

        [products, total] = await Promise.all([
          FoodProduct.find(filter)
            .sort(sort)
            .skip((page - 1) * limit)
            .limit(limit),

          FoodProduct.countDocuments(filter),
        ]);
      }

      const categories = await FoodProduct.distinct("category");

      return res.status(200).json({
        message: "Food products fetched successfully.",

        products: products.map(
          (product) => new FoodProductDTO(product),
        ),

        categories: categories.sort((a, b) =>
          a.localeCompare(b),
        ),

        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  // Show product by ID
  async showById(req, res, next) {
    try {
      const { error, value } = idSchema.validate(req.params);

      if (error) return next(error);

      const product = await FoodProduct.findById(value.id);

      if (!product) {
        return next(
          createHttpError(404, "Product not found."),
        );
      }

      return res.status(200).json({
        message: "Product fetched successfully.",
        product: new FoodProductDTO(product),
      });
    } catch (error) {
      return next(error);
    }
  },

  // Update product
  async update(req, res, next) {
    try {
      const { error: idError, value: idValue } =
        idSchema.validate(req.params);

      if (idError) {
        await removeFile(req.file?.path);
        return next(idError);
      }

      const { error, value } = productSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        await removeFile(req.file?.path);
        return next(error);
      }

      const data = {
        ...value,
        title: normalizeTitle(value.title),
      };

      const session = await mongoose.startSession();

      let updatedProduct;
      let previousImage;

      try {
        await session.withTransaction(async () => {
          const existingProduct = await FoodProduct.findById(
            idValue.id,
          ).session(session);

          if (!existingProduct) {
            throw createHttpError(404, "Product not found.");
          }

          const duplicate = await FoodProduct.findOne({
            title: data.title,
            size: data.size,
            _id: { $ne: idValue.id },
          })
            .collation({ locale: "en", strength: 2 })
            .session(session);

          if (duplicate) {
            throw createHttpError(
              409,
              "A product with this name and size already exists.",
            );
          }

          previousImage = existingProduct.imagePath;

          const quantityBefore = existingProduct.quantity;
          const quantityAfter = data.quantity;
          const quantityChange = quantityAfter - quantityBefore;

          updatedProduct = await FoodProduct.findByIdAndUpdate(
            idValue.id,
            {
              ...data,

              ...(req.file && {
                imagePath: createImageUrl(req.file.filename),
              }),
            },
            {
              new: true,
              runValidators: true,
              session,
            },
          );

          if (quantityChange !== 0) {
            await recordInventoryMovement(
              {
                productId: existingProduct._id,
                productTitle: data.title,
                productSize: data.size,

                movementType:
                  quantityChange > 0
                    ? "stock_received"
                    : "manual_adjustment",

                quantityChange,
                quantityBefore,
                quantityAfter,

                reason:
                  req.body.stockReason?.trim() ||
                  "Inventory quantity changed through product editing.",

                performedBy: req.user._id,
              },
              session,
            );
          }
        });
      } finally {
        await session.endSession();
      }

      // Delete the previous image only after transaction success
      if (req.file) {
        await removeManagedImage(previousImage);
      }

      return res.status(200).json({
        message: "Product updated successfully.",
        product: new FoodProductDTO(updatedProduct),
      });
    } catch (error) {
      await removeFile(req.file?.path);
      return handleDuplicateError(error, next);
    }
  },

  // Delete product
  async delete(req, res, next) {
    try {
      const { error, value } = idSchema.validate(req.params);

      if (error) return next(error);

      const activeOrder = await Order.findOne({
        "items.product": value.id,
        status: {
          $in: ["Pending", "Confirmed", "Preparing"],
        },
      });

      if (activeOrder) {
        return next(
          createHttpError(
            409,
            "This product is referenced by an active order and cannot be deleted yet.",
          ),
        );
      }

      const session = await mongoose.startSession();

      let product;

      try {
        await session.withTransaction(async () => {
          product = await FoodProduct.findById(
            value.id,
          ).session(session);

          if (!product) {
            throw createHttpError(404, "Product not found.");
          }

          if (product.quantity > 0) {
            await recordInventoryMovement(
              {
                productId: product._id,
                productTitle: product.title,
                productSize: product.size,
                movementType: "product_removed",
                quantityChange: -product.quantity,
                quantityBefore: product.quantity,
                quantityAfter: 0,
                reason: "Remaining inventory written off during product removal.",
                performedBy: req.user._id,
              },
              session,
            );
          }

          await FoodProduct.deleteOne(
            { _id: product._id },
            { session },
          );
        });
      } finally {
        await session.endSession();
      }

      await removeManagedImage(product.imagePath);

      return res.status(200).json({
        message: "Product deleted successfully.",
        productId: String(product._id),
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = productController;