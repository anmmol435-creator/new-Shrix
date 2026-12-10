const express = require('express');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

// @desc    Get all notifications for a user
// @route   GET /api/notifications
router.get('/', async (req, res) => {
  try {
    const query = [];
    query.push({ recipient: req.user._id });

    if (['Admin', 'Manager'].includes(req.user.role)) {
      query.push({ isAdminOnly: true });
    }

    const notifications = await Notification.find({
      $or: query
    }).sort({ createdAt: -1 }).limit(20);

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
router.put('/:id/read', async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Not found' });
    
    // Allow users to mark their own, or admins to mark admin ones
    if (notification.isAdminOnly && !['Admin', 'Manager'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    if (!notification.isAdminOnly && notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    notification.isRead = true;
    await notification.save();

    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
