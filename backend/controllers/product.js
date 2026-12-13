const fs = require("fs/promises");
const path = require("path");
const Joi = require("joi");

const FoodProduct = require("../models/product");

const {
  BACKEND_SERVER_PATH,
} = require("../configs/index");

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
    const pathname = new URL(imageUrl).pathname;
    const marker = "/public/uploads/";

    const markerIndex = pathname.lastIndexOf(marker);

    if (markerIndex === -1) return null;

    const filename = decodeURIComponent(
      pathname.slice(markerIndex + marker.length),
    );

    if (
      !filename ||
      filename !== path.basename(filename)
    ) {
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
  const baseUrl = BACKEND_SERVER_PATH.replace(/\/+$/, "");

  return `${baseUrl}/public/uploads/${filename}`;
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

      const product = await FoodProduct.create({
        ...data,
        imagePath: createImageUrl(req.file.filename),
      });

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
      const products = await FoodProduct.find({})
        .sort({ title: 1, size: 1 });

      return res.status(200).json({
        message: "All food products fetched successfully.",
        products: products.map(
          (product) => new FoodProductDTO(product),
        ),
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

      const existingProduct = await FoodProduct.findById(
        idValue.id,
      );

      if (!existingProduct) {
        await removeFile(req.file?.path);

        return next(
          createHttpError(404, "Product not found."),
        );
      }

      const duplicate = await findDuplicate(
        data.title,
        data.size,
        idValue.id,
      );

      if (duplicate) {
        await removeFile(req.file?.path);

        return next(
          createHttpError(
            409,
            "A product with this name and size already exists.",
          ),
        );
      }

      const previousImage = existingProduct.imagePath;

      const updatedProduct = await FoodProduct.findByIdAndUpdate(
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
        },
      );

      if (!updatedProduct) {
        await removeFile(req.file?.path);

        return next(
          createHttpError(404, "Product not found."),
        );
      }

      // Delete old image only after successful DB update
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

      const product = await FoodProduct.findByIdAndDelete(
        value.id,
      );

      if (!product) {
        return next(
          createHttpError(404, "Product not found."),
        );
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