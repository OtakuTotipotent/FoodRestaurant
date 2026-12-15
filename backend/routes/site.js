const express = require("express");
const siteController = require("../controllers/site");
const router = express.Router();

router.get("/settings", siteController.publicSettings);
router.get("/search", siteController.search);

module.exports = router;
