// routes/return.js
const express = require("express");
const router = express.Router();
const {
  createReturnRequest,
  getReturnRequests,
  updateReturnRequestStatus,
} = require("../../controllers/admin/return");

// Import verifyToken function
const verifyToken = require("../../config/jwt");

router.post("/return-request", createReturnRequest);
router.get("/admin/return-requests", verifyToken, getReturnRequests);
router.patch("/admin/return-requests/:requestId", verifyToken, updateReturnRequestStatus);

module.exports = router;
