const express = require('express');
const router = express.Router();
const verifyToken = require('../../config/jwt');
const { getAdmin } = require('../../config/getUser');
const QrCombo = require('../../models/QrCombo');
const Product = require('../../models/Product');

// Create
router.post('/admin/qr-combos', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { comboName, description, products = [], discountPercentage = 0, rewardPoints = 0, createdBy = 'admin' } = req.body || {};

    if (!comboName || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ success: false, message: 'Combo name and products are required' });
    }

    const found = await Product.find({ _id: { $in: products } }).select(['_id', 'price']);
    if (found.length !== products.length) {
      return res.status(400).json({ success: false, message: 'Some products are invalid' });
    }

    const totalValue = found.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
    const qrId = `QR_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const baseUrl = process.env.FRONTEND_URL || 'https://discount-bazar-client-uk.vercel.app';
    const qrUrl = `${baseUrl}/qr-lead?qrId=${encodeURIComponent(qrId)}`;

    const created = await QrCombo.create({
      qrId,
      qrUrl,
      comboName,
      description,
      products,
      totalValue,
      discountPercentage,
      rewardPoints,
      createdBy
    });

    const populated = await created.populate('products');
    return res.status(201).json({
      success: true,
      data: {
        _id: populated._id,
        qrId: populated.qrId,
        qrUrl: populated.qrUrl,
        comboName: populated.comboName,
        description: populated.description,
        products: populated.products.map((p) => p._id),
        productsDetails: populated.products,
        totalValue: populated.totalValue,
        discountPercentage: populated.discountPercentage,
        rewardPoints: populated.rewardPoints,
        isPublished: populated.isPublished,
        createdAt: populated.createdAt
      }
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// List
router.get('/admin/qr-combos', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { source } = req.query;
    const match = source === 'user' ? { createdBy: 'user' } : {};
    const combos = await QrCombo.find(match).sort({ createdAt: -1 }).populate('products');
    return res.json({
      success: true,
      data: {
        qrCombos: combos.map((c) => ({
          _id: c._id,
          qrId: c.qrId,
          qrUrl: c.qrUrl,
          comboName: c.comboName,
          description: c.description,
          products: c.products.map((p) => p._id),
          productsDetails: c.products,
          totalValue: c.totalValue,
          discountPercentage: c.discountPercentage,
          rewardPoints: c.rewardPoints,
          isPublished: c.isPublished,
          createdAt: c.createdAt
        }))
      }
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// Get one
router.get('/admin/qr-combos/:qrId', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { qrId } = req.params;
    const combo = await QrCombo.findOne({ qrId }).populate('products');
    if (!combo) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: combo });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// Update
router.put('/admin/qr-combos/:qrId', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { qrId } = req.params;
    const update = req.body || {};
    if (update.products && Array.isArray(update.products)) {
      const found = await Product.find({ _id: { $in: update.products } }).select(['_id', 'price']);
      if (found.length !== update.products.length) {
        return res.status(400).json({ success: false, message: 'Some products are invalid' });
      }
      update.totalValue = found.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
    }
    const combo = await QrCombo.findOneAndUpdate({ qrId }, update, { new: true }).populate('products');
    if (!combo) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: combo });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// Publish toggle
router.patch('/admin/qr-combos/:qrId/publish', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { qrId } = req.params;
    const { isPublished } = req.body || {};
    const combo = await QrCombo.findOneAndUpdate({ qrId }, { isPublished: !!isPublished }, { new: true });
    if (!combo) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: combo });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// Delete
router.delete('/admin/qr-combos/:qrId', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { qrId } = req.params;
    const deleted = await QrCombo.findOneAndDelete({ qrId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, message: 'Deleted' });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;


