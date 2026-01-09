const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  recipientId: {
    type: String,
    required: false,
    index: true
  },
  restaurantId: {
    type: String,
    required: false,
    index: true
  },
  orderId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: [
      'ORDER_PLACED',
      'ORDER_ACCEPTED',
      'ORDER_REJECTED',
      'ORDER_PREPARING',
      'ORDER_READY',
      'ORDER_PICKED',
      'ORDER_DELIVERED'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
