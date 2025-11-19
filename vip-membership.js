const express = require('express');
const router = express.Router();
const VipMembership = require('../../models/VipMembership');
const { getAdmin } = require('../../config/getUser');
const verifyToken = require('../../config/jwt');

// Get all VIP membership applications
router.get('/admin/vip-membership', verifyToken, async (req, res) => {
  try {
    // const admin = await getAdmin(req);
    await getAdmin(req, res);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const search = req.query.search;

    // Build query
    let query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { postcode: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const applications = await VipMembership.find(query)
      .sort({ applicationDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await VipMembership.countDocuments(query);

    res.json({
      success: true,
      data: applications,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get VIP applications error:', error);
    if (error.message === 'You Must Be Logged In.' || error.message === 'Access Denied.') {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single VIP membership application
router.get('/admin/vip-membership/:id', verifyToken, async (req, res) => {
  try {
    // const admin = await getAdmin(req);
    await getAdmin(req, res);

    const application = await VipMembership.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'VIP membership application not found'
      });
    }

    res.json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error('Get VIP application error:', error);
    if (error.message === 'You Must Be Logged In.' || error.message === 'Access Denied.') {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update VIP membership application status
router.put('/admin/vip-membership/:id/status', verifyToken, async (req, res) => {
  try {
    const admin = await getAdmin(req);

    const { status, notes } = req.body;

    if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required (pending, approved, rejected)'
      });
    }

    const updateData = { status };
    
    if (status === 'approved') {
      updateData.approvedDate = new Date();
    }
    
    if (notes) {
      updateData.notes = notes;
    }

    const application = await VipMembership.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'VIP membership application not found'
      });
    }

    res.json({
      success: true,
      message: `VIP membership application ${status} successfully`,
      data: application
    });

  } catch (error) {
    console.error('Update VIP status error:', error);
    if (error.message === 'You Must Be Logged In.' || error.message === 'Access Denied.') {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete VIP membership application
router.delete('/admin/vip-membership/:id', verifyToken, async (req, res) => {
  try {
    // const admin = await getAdmin(req);
    await getAdmin(req, res);

    const application = await VipMembership.findByIdAndDelete(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'VIP membership application not found'
      });
    }

    res.json({
      success: true,
      message: 'VIP membership application deleted successfully'
    });

  } catch (error) {
    console.error('Delete VIP application error:', error);
    if (error.message === 'You Must Be Logged In.' || error.message === 'Access Denied.') {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get VIP membership statistics
router.get('/admin/vip-membership/stats/overview', verifyToken, async (req, res) => {
  try {
    // const admin = await getAdmin(req);
    await getAdmin(req, res);

    const total = await VipMembership.countDocuments();
    const pending = await VipMembership.countDocuments({ status: 'pending' });
    const approved = await VipMembership.countDocuments({ status: 'approved' });
    const rejected = await VipMembership.countDocuments({ status: 'rejected' });

    // Get recent applications (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recent = await VipMembership.countDocuments({
      applicationDate: { $gte: sevenDaysAgo }
    });

    res.json({
      success: true,
      data: {
        total,
        pending,
        approved,
        rejected,
        recent
      }
    });

  } catch (error) {
    console.error('Get VIP stats error:', error);
    if (error.message === 'You Must Be Logged In.' || error.message === 'Access Denied.') {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
