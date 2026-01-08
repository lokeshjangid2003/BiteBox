const express = require('express');
const router = express.Router();
const {
  createFoodItem,
  updateFoodItem,
  deleteFoodItem
} = require('../controllers/foodItemController');
const { authenticate, authorize } = require('../middleware/auth');
const { checkRestaurantOwnership, checkFoodItemOwnership } = require('../middleware/ownership');
const { createFoodItemValidator, updateFoodItemValidator } = require('../validators/foodItemValidator');

// Create food item (requires restaurant ownership)
router.post(
  '/restaurants/:restaurantId/food-items',
  authenticate,
  authorize('RESTAURANT'),
  checkRestaurantOwnership,
  createFoodItemValidator,
  createFoodItem
);

// Update food item (requires food item ownership)
router.put(
  '/:id',
  authenticate,
  authorize('RESTAURANT'),
  checkFoodItemOwnership,
  updateFoodItemValidator,
  updateFoodItem
);

// Delete food item (requires food item ownership)
router.delete(
  '/:id',
  authenticate,
  authorize('RESTAURANT'),
  checkFoodItemOwnership,
  deleteFoodItem
);

module.exports = router;
