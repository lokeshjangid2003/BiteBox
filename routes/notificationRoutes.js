const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const Notification = require('../models/Notification');
const { Restaurant } = require('../models');

// Get user's notifications
// CRITICAL: For restaurant users, filter by restaurantId to ensure proper scoping
router.get('/', authenticate, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'RESTAURANT') {
      // For restaurant users, get their restaurants first
      const userRestaurants = await Restaurant.findAll({
        where: { ownerId: req.user.id }
      });

      if (userRestaurants.length === 0) {
        return res.json([]);
      }

      const restaurantIds = userRestaurants.map(r => r.id);

      // CRITICAL: Filter notifications by restaurantId
      // This ensures Restaurant A only sees notifications for Restaurant A's orders
      // Notifications are created with userId = restaurant owner, so filter by restaurantId
      query = {
        restaurantId: { $in: restaurantIds },
        $or: [
          { userId: req.user.id },
          { recipientId: req.user.id }
        ]
      };
    } else {
      // For USER and RIDER roles, get notifications where they are the recipient
      query = {
        $or: [
          { userId: req.user.id },
          { recipientId: req.user.id }
        ]
      };
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.put('/:id/read', authenticate, async (req, res) => {
  try {
    let query = { _id: req.params.id };

    if (req.user.role === 'RESTAURANT') {
      // For restaurant users, also filter by restaurantId
      const userRestaurants = await Restaurant.findAll({
        where: { ownerId: req.user.id }
      });

      if (userRestaurants.length === 0) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      const restaurantIds = userRestaurants.map(r => r.id);
      query = {
        _id: req.params.id,
        restaurantId: { $in: restaurantIds },
        $or: [
          { userId: req.user.id },
          { recipientId: req.user.id }
        ]
      };
    } else {
      query = {
        _id: req.params.id,
        $or: [
          { userId: req.user.id },
          { recipientId: req.user.id }
        ]
      };
    }

    const notification = await Notification.findOne(query);

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    res.json(notification);
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Mark all notifications as read
router.put('/read-all', authenticate, async (req, res) => {
  try {
    let query = { isRead: false };

    if (req.user.role === 'RESTAURANT') {
      // For restaurant users, filter by restaurantId
      const userRestaurants = await Restaurant.findAll({
        where: { ownerId: req.user.id }
      });

      if (userRestaurants.length === 0) {
        return res.json({ message: 'All notifications marked as read' });
      }

      const restaurantIds = userRestaurants.map(r => r.id);
      query = {
        isRead: false,
        restaurantId: { $in: restaurantIds },
        $or: [
          { userId: req.user.id },
          { recipientId: req.user.id }
        ]
      };
    } else {
      query = {
        isRead: false,
        $or: [
          { userId: req.user.id },
          { recipientId: req.user.id }
        ]
      };
    }

    await Notification.updateMany(
      query,
      { $set: { isRead: true } }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

module.exports = router;
