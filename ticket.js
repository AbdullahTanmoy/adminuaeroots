const express = require("express");
const router = express.Router();
const Ticket = require("../../models/Ticket");
const { multiFileUploader } = require("../../config/uploader"); 
const bodyParser = require("body-parser");
router.use(bodyParser.json({ limit: "50mb" }));
router.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));
const mongoose = require("mongoose");
const User = require("../../models/User"); 

// Admin: get all tickets (populate user + assignedTo)
router.get("/admin/tickets-assign", async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("user", "_id firstName lastName email")
      .populate("assignedTo", "_id firstName lastName email")
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: get vendors list (for assignment dropdown)
router.get("/admin/vendors-list", async (req, res) => {
  try {
    // Only return required fields
    const vendors = await User.find({ role: "vendor" }).select("_id firstName lastName email");
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign ticket to vendor (PATCH)
router.patch("/tickets/:ticketId/assign", async (req, res) => {
  try {
    const { vendorId } = req.body;

    // allow unassign when vendorId is falsy
    if (vendorId) {
      if (!mongoose.Types.ObjectId.isValid(vendorId)) {
        return res.status(400).json({ message: "Invalid vendorId" });
      }

      const vendor = await User.findById(vendorId);
      if (!vendor) return res.status(404).json({ message: "Vendor not found" });
      if (vendor.role !== "vendor" && vendor.role !== "support-agent") {
        return res.status(400).json({ message: "User is not a vendor/support-agent" });
      }
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.ticketId,
      { assignedTo: vendorId || null },
      { new: true }
    )
      .populate("user", "_id firstName lastName email")
      .populate("assignedTo", "_id firstName lastName email");

    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Get tickets assigned to a vendor (for vendor dashboard)
router.get("/tickets/assigned/:vendorId", async (req, res) => {
  try {
    const vendorId = req.params.vendorId;
    if (!mongoose.Types.ObjectId.isValid(vendorId)) {
      return res.status(400).json({ message: "Invalid vendorId" });
    }
    const tickets = await Ticket.find({ assignedTo: vendorId })
      .populate("user", "_id firstName lastName email")
      .populate("assignedTo", "_id firstName lastName email")
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.post("/support-tickets", async (req, res) => {
  try {
    const { userId, subject, product, description, attachments } = req.body;
    const ticket = await Ticket.create({
      user: userId,
      subject,
      product,
      description,
      attachments: attachments || [], 
    });

    res.status(201).json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create ticket", error: err.message });
  }
});

router.get("/support-tickets/:userId", async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.params.userId); 
    const tickets = await Ticket.find({ user: userId }).sort({ createdAt: -1 });
    console.log("Tickets found:", tickets.length);
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.get("/admin/tickets", async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("user", "_id name email") 
      .populate({
        path: "product",
        select: "name shop",            // fetch product name and shop
        populate: {
          path: "shop",                 // populate the shop
          select: "name shopEmail vendor", // shop fields
          populate: {
            path: "vendor",             // populate the vendor (User)
            select: "firstName lastName email"
          }
        }
      })
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/tickets/:ticketId", async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(req.params.ticketId, req.body, { new: true });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/tickets/:ticketId", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId)
      .populate("user", "_id name email")
      .populate("messages.sender", "_id name email");
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/tickets/:ticketId/status", async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.ticketId,
      { status },
      { new: true }
    );
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/tickets/:id', async (req, res) => {
  const ticket = await Ticket.findByIdAndDelete(req.params.id);
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
  res.status(200).json({ success: true, message: 'Ticket Deleted Successfully' });
});

router.post('/tickets/:ticketId/replies', async (req, res) => {
  try {
    const { senderId, text, attachments } = req.body;
    const ticket = await Ticket.findById(req.params.ticketId);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.messages.push({
      sender: senderId,
      text,
      attachments: attachments || [],
    });

    await ticket.save();
    res.status(201).json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
