const jwt = require('jsonwebtoken');
const { User } = require('../models');
const Notification = require('../models/Notification');

const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication error'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.userId);

    if (!user) {
      return next(new Error('User not found'));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
};

const setupSocket = (io) => {
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.id} (${socket.user.role})`);

    // Join user-specific room
    socket.join(`user:${socket.user.id}`);

    // Join role-specific rooms
    if (socket.user.role === 'RESTAURANT') {
      socket.join('restaurants');
    }
    if (socket.user.role === 'RIDER') {
      socket.join('riders');
    }

    // Handle order status updates
    socket.on('order:subscribe', (orderId) => {
      socket.join(`order:${orderId}`);
      console.log(`User ${socket.user.id} subscribed to order ${orderId}`);
    });

    socket.on('order:unsubscribe', (orderId) => {
      socket.leave(`order:${orderId}`);
      console.log(`User ${socket.user.id} unsubscribed from order ${orderId}`);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });

  // Helper function to emit order updates
  const emitOrderUpdate = async (order, userId, notificationData) => {
    // Emit to order-specific room
    io.to(`order:${order.id}`).emit('order:update', order);

    // Emit to user-specific room
    io.to(`user:${userId}`).emit('order:update', order);

    // Emit to restaurant owner if applicable
    if (order.restaurantId) {
      const { Restaurant } = require('../models');
      const restaurant = await Restaurant.findByPk(order.restaurantId);
      if (restaurant) {
        io.to(`user:${restaurant.ownerId}`).emit('order:update', order);
      }
    }

    // Create notification in MongoDB
    if (notificationData) {
      await Notification.create(notificationData);
    }
  };

  return { emitOrderUpdate };
};

module.exports = { setupSocket };
