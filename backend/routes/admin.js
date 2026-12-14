const express = require("express");

const auth = require("../middlewares/auth");
const authorize = require("../middlewares/authorize");

const adminController = require("../controllers/admin");

const router = express.Router();

// All routes require an authenticated admin
router.use(auth, authorize("admin"));

// Dashboard overview
router.get("/dashboard", adminController.dashboard);

router.get("/analytics", adminController.analytics);

module.exports = router;