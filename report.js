const express = require("express");
const router = express.Router();
const verifyToken = require("../../config/jwt");
const {
  getProductReport,
  exportOrders,
} = require("../../controllers/admin/report");

router.get("/admin/product-report", getProductReport);
router.get("/admin/order-report", exportOrders);

module.exports = router;
