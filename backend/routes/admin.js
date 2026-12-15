const express = require("express");
const auth = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");
const adminController = require("../controllers/admin");
const adminManagementController = require("../controllers/adminManagement");
const settingsController = require("../controllers/settings");

const router = express.Router();

router.use(auth, authorize("admin"));

router.get("/dashboard", adminController.dashboard);
router.get("/analytics", adminController.analytics);

router.get("/settings", settingsController.get);
router.patch("/settings", settingsController.update);

router.get(
  "/inventory/movements",
  adminManagementController.inventoryMovements,
);
router.post(
  "/inventory/:productId/adjust",
  adminManagementController.adjustStock,
);

router.get("/customers", adminManagementController.customers);
router.get("/customers/:id", adminManagementController.customerDetails);

router.patch(
  "/customers/:id/status",
  adminManagementController.updateCustomerStatus,
);

module.exports = router;
