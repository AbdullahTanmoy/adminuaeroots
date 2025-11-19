// routes/admin/email.js
const express = require("express");
const router = express.Router();
const sendPromoEmail = require("../../controllers/admin/email");
const verifyToken = require("../../config/jwt");

router.post("/admin/send-promo-email", verifyToken, sendPromoEmail.sendPromotionalEmail);

module.exports = router;
