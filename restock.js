const express = require("express");
const router = express.Router();
const {  getRestockRequests, notifyRestockUsers, viewRestockRequest } = require("../../controllers/admin/restock.js");

const verifyToken = require("../../config/jwt");

// Admin panel
router.get("/admin/restock-request", verifyToken, getRestockRequests);
router.post("/admin/restock-request-notify", verifyToken, notifyRestockUsers);
router.get("/admin/restock-request/:id", verifyToken, viewRestockRequest);

module.exports = router;
