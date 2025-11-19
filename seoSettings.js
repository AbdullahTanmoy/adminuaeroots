const express = require("express");
const seoSettings = require("../../controllers/admin/seoSettings");
const verifyToken = require("../../config/jwt");
const router = express.Router();

// 🔐 Admin Routes (Protected)
router.get("/admin/seo-settings", verifyToken, seoSettings.getSeoSettings);
router.get("/admin/seo-settings/:platform", verifyToken, seoSettings.getPlatformSeoSettings);
router.post("/admin/seo-settings", verifyToken, seoSettings.createSeoSettings);
router.put("/admin/seo-settings/:id", verifyToken, seoSettings.updateSeoSettings);
router.put("/admin/seo-settings/platform/:platform", verifyToken, seoSettings.updatePlatformSeoSettings);
router.patch("/admin/seo-settings/toggle/:id", verifyToken, seoSettings.toggleSeoSettings);
router.delete("/admin/seo-settings/:id", verifyToken, seoSettings.deleteSeoSettings);

// 🌐 Public Routes
router.get("/seo/meta-tags", seoSettings.getActiveSeoMetaTags);

module.exports = router;