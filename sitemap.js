const express = require('express');
const router = express.Router();
const {
  getSitemap,
  generateSitemap,
  downloadSitemap,
  getPublicSitemap,
  getSitemapHistory
} = require('../../controllers/admin/sitemap');
const verifyToken = require("../../config/jwt");

// Public route (for search engines)
router.get('/sitemap.xml', getPublicSitemap);

// Admin routes
router.get('/admin/sitemap', verifyToken, getSitemap);
router.post('/admin/sitemap/generate', verifyToken, generateSitemap);
router.get('/admin/sitemap/download', verifyToken, downloadSitemap);
router.get('/admin/sitemap/history', verifyToken, getSitemapHistory);

module.exports = router;