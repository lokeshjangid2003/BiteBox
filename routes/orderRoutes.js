const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getRestaurantOrders,
  getRiderOrders,
  assignOrderToRider,
  getOrderById,
  updateOrderStatus
} = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');
const { createOrderValidator, updateOrderStatusValidator } = require('../validators/orderValidator');

// Create order (USER role only)
router.post(
  '/',
  authenticate,
  authorize('USER'),
  createOrderValidator,
  createOrder
);

// Get user's orders (USER role only)
router.get(
  '/',
  authenticate,
  authorize('USER'),
  getUserOrders
);

// Get restaurant orders (RESTAURANT role only)
router.get(
  '/restaurant',
  authenticate,
  authorize('RESTAURANT'),
  getRestaurantOrders
);

// Get rider orders (RIDER role only)
router.get(
  '/rider',
  authenticate,
  authorize('RIDER'),
  getRiderOrders
);

// Assign order to rider (RIDER role only)
router.patch(
  '/:id/assign',
  authenticate,
  authorize('RIDER'),
  assignOrderToRider
);

// Get order by ID (authenticated users)
router.get(
  '/:id',
  authenticate,
  getOrderById
);

// Update order status (RESTAURANT or RIDER role)
router.put(
  '/:id/status',
  authenticate,
  authorize('RESTAURANT', 'RIDER'),
  updateOrderStatusValidator,
  updateOrderStatus
);

module.exports = router;
