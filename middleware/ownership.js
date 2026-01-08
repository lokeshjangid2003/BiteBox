const { Restaurant, FoodItem } = require('../models');

// Check if user owns the restaurant
const checkRestaurantOwnership = async (req, res, next) => {
  try {
    const restaurantId = req.params.id || req.params.restaurantId;
    const userId = req.user.id;

    const restaurant = await Restaurant.findByPk(restaurantId);

    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    if (restaurant.ownerId !== userId) {
      return res.status(403).json({ error: 'You do not own this restaurant' });
    }

    req.restaurant = restaurant;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Error checking restaurant ownership' });
  }
};

// Check if user owns the restaurant that the food item belongs to
const checkFoodItemOwnership = async (req, res, next) => {
  try {
    const foodItemId = req.params.id;
    const userId = req.user.id;

    const foodItem = await FoodItem.findByPk(foodItemId, {
      include: [{
        model: Restaurant,
        as: 'restaurant'
      }]
    });

    if (!foodItem) {
      return res.status(404).json({ error: 'Food item not found' });
    }

    if (foodItem.restaurant.ownerId !== userId) {
      return res.status(403).json({ error: 'You do not own this food item' });
    }

    req.foodItem = foodItem;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Error checking food item ownership' });
  }
};

module.exports = { checkRestaurantOwnership, checkFoodItemOwnership };
