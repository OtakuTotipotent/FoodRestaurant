const express = require("express");
const auth = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");
const adminController = require("../controllers/admin");
const adminManagementController = require("../controllers/adminManagement");

const router = express.Router();

// All routes require an authenticated admin
router.use(auth, authorize("admin"));

// Dashboard overview
router.get("/dashboard", adminController.dashboard);

router.get("/analytics", adminController.analytics);

// Inventory
router.get(
  "/inventory/movements",
  adminManagementController.inventoryMovements,
);

router.post(
  "/inventory/:productId/adjust",
  adminManagementController.adjustStock,
);

// Customer management
router.get(
  "/customers",
  adminManagementController.customers,
);

router.get(
  "/customers/:id",
  adminManagementController.customerDetails,
);

router.patch(
  "/customers/:id/status",
  adminManagementController.updateCustomerStatus,
);

module.exports = router;