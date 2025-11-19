const express = require('express');
const router = express.Router();
const verifyToken = require('../../config/jwt');
const { getAdmin } = require('../../config/getUser');
const UserCombo = require('../../models/UserCombo');
const Product = require('../../models/Product');

// Get pending user combos (admin view)
router.get('/admin/user-combos/pending', verifyToken, async (req, res) => {
  try {
    console.log('Fetching pending user combos...');
    await getAdmin(req, res);
    
    const combos = await UserCombo.find({ isPublished: false })
      .sort({ createdAt: -1 })
      .populate('userId', 'name email')
      .populate('productIds', 'name price salePrice images description');

    console.log('Found pending combos:', combos.length);

    return res.json({
      success: true,
      data: {
        pendingCombos: combos
      }
    });
  } catch (error) {
    console.error('Error fetching pending user combos:', error);
    return res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Get all user combos (admin view)
router.get('/admin/user-combos', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { page = 1, limit = 10, userId, published } = req.query;

    const query = {};
    if (userId) query.userId = userId;
    if (published !== undefined) query.isPublished = published === 'true';

    const combos = await UserCombo.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'name email')
      .populate('productIds', 'name price salePrice images description');

    const total = await UserCombo.countDocuments(query);

    return res.json({
      success: true,
      data: {
        userCombos: combos,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Error fetching user combos:', error);
    return res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Get single user combo (admin view)
router.get('/admin/user-combos/:id', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { id } = req.params;

    const combo = await UserCombo.findById(id)
      .populate('userId', 'name email')
      .populate('productIds', 'name price image description');

    if (!combo) {
      return res.status(404).json({ 
        success: false, 
        message: 'Combo not found' 
      });
    }

    return res.json({
      success: true,
      data: combo
    });
  } catch (error) {
    console.error('Error fetching user combo:', error);
    return res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Update user combo status (admin only)
router.patch('/admin/user-combos/:id/publish', verifyToken, async (req, res) => {
  try {
    console.log('Publishing user combo:', req.params.id, req.body);
    await getAdmin(req, res);
    const { id } = req.params;
    const { isPublished } = req.body;

    const combo = await UserCombo.findByIdAndUpdate(
      id, 
      { 
        isPublished: !!isPublished,
        publishedAt: isPublished ? new Date() : null
      }, 
      { new: true }
    ).populate('userId', 'name email');

    if (!combo) {
      return res.status(404).json({ 
        success: false, 
        message: 'Combo not found' 
      });
    }

    return res.json({
      success: true,
      message: `Combo ${isPublished ? 'published' : 'unpublished'} successfully`,
      data: combo
    });
  } catch (error) {
    console.error('Error updating combo status:', error);
    return res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// Delete user combo (admin only)
router.delete('/admin/user-combos/:id', verifyToken, async (req, res) => {
  try {
    await getAdmin(req, res);
    const { id } = req.params;

    const deleted = await UserCombo.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Combo not found' 
      });
    }

    return res.json({ 
      success: true, 
      message: 'Combo deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting user combo:', error);
    return res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
});

module.exports = router;