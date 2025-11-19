const express = require("express");
const router = express.Router();
const Page = require("../../controllers/admin/page");

// Import verifyToken function
const verifyToken = require("../../config/jwt");

// Admin routes
router.post("/admin/pages", verifyToken, Page.createPageByAdmin);
router.get("/admin/pages", verifyToken, Page.getPagesByAdmin);
router.get(
  "/admin/Pages/:slug",
  verifyToken,
  Page.getPageBySlugByAdmin
);
router.put(
  "/admin/pages/:slug",
  verifyToken,
  Page.updatePageBySlugByAdmin
);
router.delete(
  "/admin/pages/:slug",
  verifyToken,
  Page.deletePageBySlugByAdmin
);
router.get("/admin/all-pages", Page.getPagesByAdmin);

module.exports = router;
