const express = require("express");
const authController = require("../controllers/auth");
const auth = require("../middlewares/auth");

const router = express.Router();

router.post("/signup", authController.signup);
router.post("/signin", authController.signin);
router.post("/signout", authController.signout);
// Refresh user tokens
router.get("/refresh", authController.refresh);

router.get("/me", auth, authController.me);
router.patch("/me", auth, authController.updateProfile);
router.patch("/password", auth, authController.changePassword);

// exports
module.exports = router;
