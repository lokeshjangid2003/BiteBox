const { body } = require('express-validator');

const createOrderValidator = [
  body('restaurantId')
    .notEmpty()
    .withMessage('Restaurant ID is required')
    .isUUID()
    .withMessage('Invalid restaurant ID'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.foodItemId')
    .notEmpty()
    .withMessage('Food item ID is required')
    .isUUID()
    .withMessage('Invalid food item ID'),
  body('items.*.quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('deliveryAddress')
    .trim()
    .notEmpty()
    .withMessage('Delivery address is required'),
  body('specialInstructions')
    .optional()
    .trim()
];

const updateOrderStatusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn([
      'PLACED',
      'ACCEPTED_BY_RESTAURANT',
      'PREPARING',
      'READY',
      'PICKED_BY_RIDER',
      'DELIVERED'
    ])
    .withMessage('Invalid order status')
];

module.exports = { createOrderValidator, updateOrderStatusValidator };
