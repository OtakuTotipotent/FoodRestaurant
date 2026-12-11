const express = require("express");

const auth = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");

const orderController = require("../controllers/order");

const router = express.Router();

// Customer routes
router.post("/", auth, orderController.create);

router.get("/mine", auth, orderController.showMine);

router.patch("/:id/cancel", auth, orderController.cancel);

router.get("/:id", auth, orderController.showById);

// Admin routes
router.get(
  "/",
  auth,
  authorize("admin"),
  orderController.showAll,
);

router.patch(
  "/:id/status",
  auth,
  authorize("admin"),
  orderController.updateStatus,
);

module.exports = router;