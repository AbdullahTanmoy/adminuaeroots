const express = require("express");
const router = express.Router();
const Origin = require("../../controllers/admin/origin");

// Import verifyToken function
const verifyToken = require("../../config/jwt");

// Admin routes
router.post("/admin/origins", verifyToken, Origin.createOriginByAdmin);
router.get("/admin/origins", verifyToken, Origin.getOriginsByAdmin);
router.get(
  "/admin/Origins/:slug",
  verifyToken,
  Origin.getOriginBySlugByAdmin
);
router.put(
  "/admin/origins/:slug",
  verifyToken,
  Origin.updateOriginBySlugByAdmin
);
router.delete(
  "/admin/origins/:slug",
  verifyToken,
  Origin.deleteOriginBySlugByAdmin
);
router.get("/admin/all-origins", Origin.getOriginsByAdmin);
router.get("/origins/:slug", Origin.getOriginBySlugPublic);

module.exports = router;
