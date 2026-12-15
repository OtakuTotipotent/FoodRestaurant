const express = require("express");
const auth = require("../middlewares/auth");
const optionalAuth = require("../middlewares/optionalAuth");
const authorize = require("../middlewares/authorize");
const orderController = require("../controllers/order");
const router = express.Router();

// Public checkout and guest order utilities.
router.post("/", optionalAuth, orderController.create);
router.get("/track", orderController.trackGuest);
router.get("/payment/status", orderController.paymentStatus);
router.post("/:orderNumber/payment", orderController.retryPayment);

// Authenticated customer utilities.
router.get("/mine", auth, orderController.showMine);
router.patch("/:id/cancel", auth, orderController.cancel);
router.get("/:id", auth, orderController.showById);

// Admin order management.
router.get("/", auth, authorize("admin"), orderController.showAll);
router.patch(
  "/:id/status",
  auth,
  authorize("admin"),
  orderController.updateStatus,
);

module.exports = router;
