const express = require('express');
const router = express.Router();
const {
  getRobotsTxt,
  updateRobotsTxt,
  getRobotsHistory,
  restoreRobotsTxt,
  deleteRobotsVersion,
  toggleRobotsTxt,
  getPublicRobotsTxt
} = require('../../controllers/admin/robots');
const verifyToken = require("../../config/jwt");

// Public route (for search engines)
router.get('/robots.txt', getPublicRobotsTxt);

// Admin routes
router.get('/admin/robots', verifyToken, getRobotsTxt);
router.put('/admin/robots', verifyToken, updateRobotsTxt);
router.get('/admin/robots/history', verifyToken, getRobotsHistory);
router.post('/admin/robots/restore/:id', verifyToken, restoreRobotsTxt);
router.delete('/admin/robots/:id', verifyToken, deleteRobotsVersion);
router.patch('/admin/robots/toggle/:id', verifyToken, toggleRobotsTxt);

module.exports = router;