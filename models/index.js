const sequelize = require('../config/database');
const User = require('./User');
const Restaurant = require('./Restaurant');
const FoodItem = require('./FoodItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

// Define associations
User.hasMany(Restaurant, { foreignKey: 'ownerId', as: 'restaurants' });
Restaurant.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

Restaurant.hasMany(FoodItem, { foreignKey: 'restaurantId', as: 'foodItems' });
FoodItem.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Restaurant.hasMany(Order, { foreignKey: 'restaurantId', as: 'orders' });
Order.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });

User.hasMany(Order, { foreignKey: 'riderId', as: 'riderOrders' });
Order.belongsTo(User, { foreignKey: 'riderId', as: 'rider' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'orderItems' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

FoodItem.hasMany(OrderItem, { foreignKey: 'foodItemId', as: 'orderItems' });
OrderItem.belongsTo(FoodItem, { foreignKey: 'foodItemId', as: 'foodItem' });

module.exports = {
  sequelize,
  User,
  Restaurant,
  FoodItem,
  Order,
  OrderItem
};
