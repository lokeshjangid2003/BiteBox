const express = require('express');
const router = express.Router();
const {
  getAllRestaurants,
  getRestaurantById,
  getRestaurantFoodItems,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant
} = require('../controllers/restaurantController');
const { authenticate, authorize } = require('../middleware/auth');
const { checkRestaurantOwnership } = require('../middleware/ownership');
const { createRestaurantValidator, updateRestaurantValidator } = require('../validators/restaurantValidator');

// Public routes
router.get('/', getAllRestaurants);
router.get('/:id', getRestaurantById);
router.get('/:id/food-items', getRestaurantFoodItems);

// Protected routes (RESTAURANT role only)
router.post(
  '/',
  authenticate,
  authorize('RESTAURANT'),
  createRestaurantValidator,
  createRestaurant
);

router.put(
  '/:id',
  authenticate,
  authorize('RESTAURANT'),
  checkRestaurantOwnership,
  updateRestaurantValidator,
  updateRestaurant
);

router.delete(
  '/:id',
  authenticate,
  authorize('RESTAURANT'),
  checkRestaurantOwnership,
  deleteRestaurant
);

module.exports = router;
