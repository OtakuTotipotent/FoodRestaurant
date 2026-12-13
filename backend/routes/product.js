const express = require("express");
const auth = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");
const productController = require("../controllers/product");
const uploadProductImage = require("../middlewares/uploadProductImage");

const router = express.Router();

// Public routes
router.get("/", productController.showAll);

router.get("/:id", productController.showById);

// Admin-only routes
router.post(
  "/",
  auth,
  authorize("admin"),
  uploadProductImage.single("image"),
  productController.create,
);

router.put(
  "/:id",
  auth,
  authorize("admin"),
  uploadProductImage.single("image"),
  productController.update,
);

router.delete("/:id", auth, authorize("admin"), productController.delete);

module.exports = router;
