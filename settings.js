const express = require("express");
const settings = require("../../controllers/admin/settings");
const verifyToken = require("../../config/jwt");
const router = express.Router();

router.get("/admin/settings/settings", verifyToken, settings.getSettings);
router.get("/admin/settings/main", verifyToken, settings.getMainSettings);
router.get("/admin/settings/general", verifyToken, settings.getGeneralSettings);
router.get("/admin/settings/home", verifyToken, settings.getHomeSettings);
router.get(
  "/admin/settings/branding",
  verifyToken,
  settings.getBrandingSettings
);
router.put(
  "/admin/settings/main/:id",
  verifyToken,
  settings.updateMainSettings
);
router.put(
  "/admin/settings/general/:id",
  verifyToken,
  settings.updateGeneralSettings
);
router.put(
  "/admin/settings/home/:id",
  verifyToken,
  settings.updateHomeSettings
);
router.put(
  "/admin/settings/branding/:id",
  verifyToken,
  settings.updateBrandingSettings
);

router.post("/admin/settings/settings", verifyToken, settings.createSettings);

module.exports = router;
