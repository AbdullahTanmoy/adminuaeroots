const express = require("express");
const marketingTools = require("../../controllers/admin/marketingTools");
const verifyToken = require("../../config/jwt");
const router = express.Router();

// 🔐 Admin Routes (Protected)
router.get("/admin/marketing-tools", verifyToken, marketingTools.getMarketingTools);
router.get("/admin/marketing-tools/:platform", verifyToken, marketingTools.getPlatformMarketingTool);
router.post("/admin/marketing-tools", verifyToken, marketingTools.createMarketingTool);
router.put("/admin/marketing-tools/:id", verifyToken, marketingTools.updateMarketingTool);
router.patch("/admin/marketing-tools/toggle/:id", verifyToken, marketingTools.toggleMarketingTool);
router.delete("/admin/marketing-tools/:id", verifyToken, marketingTools.deleteMarketingTool);

// 🌐 Public Routes
router.get("/marketing-tools/active", marketingTools.getActiveMarketingTools);

module.exports = router;