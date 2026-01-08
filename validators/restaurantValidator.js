const { body } = require('express-validator');

const createRestaurantValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Restaurant name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Restaurant name must be between 2 and 100 characters'),
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required'),
  body('description')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim()
    .isMobilePhone()
    .withMessage('Invalid phone number'),
  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid image URL')
];

const updateRestaurantValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Restaurant name must be between 2 and 100 characters'),
  body('address')
    .optional()
    .trim(),
  body('description')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim()
    .isMobilePhone()
    .withMessage('Invalid phone number'),
  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid image URL'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
];

module.exports = { createRestaurantValidator, updateRestaurantValidator };
