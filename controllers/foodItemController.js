const { FoodItem, Restaurant } = require('../models');

// Create food item (RESTAURANT role only, ownership checked)
const createFoodItem = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { name, description, price, imageUrl } = req.body;

    // Verify restaurant ownership (already checked by middleware, but double-check)
    const restaurant = req.restaurant;

    const foodItem = await FoodItem.create({
      name,
      description,
      price,
      imageUrl,
      restaurantId: restaurant.id
    });

    const createdFoodItem = await FoodItem.findByPk(foodItem.id, {
      include: [{
        model: Restaurant,
        as: 'restaurant',
        attributes: ['id', 'name']
      }]
    });

    res.status(201).json(createdFoodItem);
  } catch (error) {
    console.error('Create food item error:', error);
    res.status(500).json({ error: 'Failed to create food item' });
  }
};

// Update food item (RESTAURANT role only, ownership checked)
const updateFoodItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, imageUrl, isAvailable } = req.body;

    const foodItem = req.foodItem; // Set by ownership middleware

    await foodItem.update({
      name: name || foodItem.name,
      description: description !== undefined ? description : foodItem.description,
      price: price !== undefined ? price : foodItem.price,
      imageUrl: imageUrl !== undefined ? imageUrl : foodItem.imageUrl,
      isAvailable: isAvailable !== undefined ? isAvailable : foodItem.isAvailable
    });

    const updatedFoodItem = await FoodItem.findByPk(id, {
      include: [{
        model: Restaurant,
        as: 'restaurant',
        attributes: ['id', 'name']
      }]
    });

    res.json(updatedFoodItem);
  } catch (error) {
    console.error('Update food item error:', error);
    res.status(500).json({ error: 'Failed to update food item' });
  }
};

// Delete food item (RESTAURANT role only, ownership checked)
const deleteFoodItem = async (req, res) => {
  try {
    const foodItem = req.foodItem; // Set by ownership middleware

    await foodItem.destroy();

    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    console.error('Delete food item error:', error);
    res.status(500).json({ error: 'Failed to delete food item' });
  }
};

module.exports = {
  createFoodItem,
  updateFoodItem,
  deleteFoodItem
};
