const express = require("express");
const router = express.Router();
const OfferController = require("../../controllers/admin/offer");
// Import verifyToken function
const verifyToken = require("../../config/jwt");

// Admin routes
router.post("/admin/offers", verifyToken, OfferController.createOfferByAdmin);
router.get("/admin/offers", verifyToken, OfferController.getOffersByAdmin);
// Update Offer by Slug
router.put("/admin/offers/:slug", verifyToken, OfferController.updateOfferByAdminBySlug);
router.delete("/admin/offers/:slug", verifyToken, OfferController.deleteOfferByAdmin);
router.get("/admin/offers/:slug", verifyToken, OfferController.getOfferBySlug);
router.get("/active-offers/:slug", OfferController.getActiveOfferBySlug);

// Public route to get active offers
router.get("/active-offers", OfferController.getActiveOffers);
// Public route to get Mega Deal products
router.get("/mega-deal-products", OfferController.getMegaDealProducts);

module.exports = router;
