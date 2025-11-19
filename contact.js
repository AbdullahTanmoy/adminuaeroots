// routes/contact.js
const express = require("express");
const contactController = require("../../controllers/admin/contact");
const verifyToken = require("../../config/jwt");
const router = express.Router();

// 🌐 Public Routes
router.post("/contact-us", contactController.submitContact);

// 🔐 Admin Routes (Protected)
router.get("/admin/contacts", verifyToken, contactController.getContacts);
router.get("/admin/contacts/stats", verifyToken, contactController.getContactStats);
router.get("/admin/contacts/:id", verifyToken, contactController.getContact);
router.put("/admin/contacts/:id", verifyToken, contactController.updateContact);
router.delete("/admin/contacts/:id", verifyToken, contactController.deleteContact);

module.exports = router;