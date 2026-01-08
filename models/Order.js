const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    field: 'user_id'
  },
  restaurantId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'id'
    },
    field: 'restaurant_id'
  },
  riderId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    },
    field: 'rider_id'
  },
  status: {
    type: DataTypes.ENUM(
      'PLACED',
      'ACCEPTED_BY_RESTAURANT',
      'REJECTED_BY_RESTAURANT',
      'PREPARING',
      'READY',
      'PICKED_BY_RIDER',
      'DELIVERED'
    ),
    defaultValue: 'PLACED',
    allowNull: false
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'total_amount'
  },
  deliveryAddress: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'delivery_address'
  },
  specialInstructions: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'special_instructions'
  }
}, {
  tableName: 'orders',
  timestamps: true
});

module.exports = Order;
