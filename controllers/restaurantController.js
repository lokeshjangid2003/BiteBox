const { Restaurant, FoodItem, User } = require('../models');
const { Op } = require('sequelize');

// Get all restaurants (public)
const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.findAll({
      where: { isActive: true },
      include: [{
        model: User,
        as: 'owner',
        attributes: ['id', 'name', 'email']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(restaurants);
  } catch (error) {
    console.error('Get restaurants error:', error);
    res.status(500).json({ error: 'Failed to fetch restaurants' });
  }
};

// Get restaurant by ID (public)
const getRestaurantById = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id, {
      include: [{
        model: User,
        as: 'owner',
        attributes: ['id', 'name', 'email']
      }]
    });

    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    res.json(restaurant);
  } catch (error) {
    console.error('Get restaurant error:', error);
    res.status(500).json({ error: 'Failed to fetch restaurant' });
  }
};

// Get food items for a restaurant (public)
const getRestaurantFoodItems = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    const foodItems = await FoodItem.findAll({
      where: {
        restaurantId: id,
        isAvailable: true
      },
      order: [['name', 'ASC']]
    });

    res.json(foodItems);
  } catch (error) {
    console.error('Get food items error:', error);
    res.status(500).json({ error: 'Failed to fetch food items' });
  }
};

// Create restaurant (RESTAURANT role only)
const createRestaurant = async (req, res) => {
  try {
    const { name, description, address, phone, imageUrl } = req.body;
    const ownerId = req.user.id;

    // Check if user already has a restaurant (one restaurant per user)
    const existingRestaurant = await Restaurant.findOne({
      where: { ownerId }
    });

    if (existingRestaurant) {
      return res.status(400).json({ 
        error: 'You already have a restaurant. Each user can only create one restaurant.' 
      });
    }

    const restaurant = await Restaurant.create({
      name,
      description,
      address,
      phone,
      imageUrl,
      ownerId
    });

    const createdRestaurant = await Restaurant.findByPk(restaurant.id, {
      include: [{
        model: User,
        as: 'owner',
        attributes: ['id', 'name', 'email']
      }]
    });

    res.status(201).json(createdRestaurant);
  } catch (error) {
    console.error('Create restaurant error:', error);
    res.status(500).json({ error: 'Failed to create restaurant' });
  }
};

// Update restaurant (RESTAURANT role only, ownership checked)
const updateRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, address, phone, imageUrl, isActive } = req.body;

    const restaurant = req.restaurant; // Set by ownership middleware

    await restaurant.update({
      name: name || restaurant.name,
      description: description !== undefined ? description : restaurant.description,
      address: address || restaurant.address,
      phone: phone !== undefined ? phone : restaurant.phone,
      imageUrl: imageUrl !== undefined ? imageUrl : restaurant.imageUrl,
      isActive: isActive !== undefined ? isActive : restaurant.isActive
    });

    const updatedRestaurant = await Restaurant.findByPk(id, {
      include: [{
        model: User,
        as: 'owner',
        attributes: ['id', 'name', 'email']
      }]
    });

    res.json(updatedRestaurant);
  } catch (error) {
    console.error('Update restaurant error:', error);
    res.status(500).json({ error: 'Failed to update restaurant' });
  }
};

// Delete restaurant (RESTAURANT role only, ownership checked)
const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = req.restaurant; // Set by ownership middleware

    await restaurant.destroy();

    res.json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    console.error('Delete restaurant error:', error);
    res.status(500).json({ error: 'Failed to delete restaurant' });
  }
};

module.exports = {
  getAllRestaurants,
  getRestaurantById,
  getRestaurantFoodItems,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant
};
