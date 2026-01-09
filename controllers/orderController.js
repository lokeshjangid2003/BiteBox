const { Order, OrderItem, FoodItem, Restaurant, User } = require('../models');
const { Sequelize, Op } = require('sequelize');
const Notification = require('../models/Notification');

// Create order (USER role only)
const createOrder = async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, specialInstructions } = req.body;
    const userId = req.user.id;

    // Validate that restaurant exists
    const restaurant = await Restaurant.findByPk(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    // Validate items array
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    // Validate all items belong to the same restaurant
    const foodItemIds = items.map(item => item.foodItemId);
    const foodItems = await FoodItem.findAll({
      where: {
        id: foodItemIds
      }
    });

    if (foodItems.length !== items.length) {
      return res.status(400).json({ error: 'One or more food items not found' });
    }

    // Check all items belong to the same restaurant
    const allSameRestaurant = foodItems.every(item => item.restaurantId === restaurantId);
    if (!allSameRestaurant) {
      return res.status(400).json({ error: 'All items must belong to the same restaurant' });
    }

    // Check all items are available
    const unavailableItems = foodItems.filter(item => !item.isAvailable);
    if (unavailableItems.length > 0) {
      return res.status(400).json({ 
        error: 'Some items are not available',
        unavailableItems: unavailableItems.map(item => item.name)
      });
    }

    // Calculate total amount
    let totalAmount = 0;
    const orderItemsData = items.map(item => {
      const foodItem = foodItems.find(fi => fi.id === item.foodItemId);
      const itemTotal = parseFloat(foodItem.price) * item.quantity;
      totalAmount += itemTotal;

      return {
        foodItemId: item.foodItemId,
        quantity: item.quantity,
        price: foodItem.price
      };
    });

    // Create order
    const order = await Order.create({
      userId,
      restaurantId,
      status: 'PLACED',
      totalAmount,
      deliveryAddress,
      specialInstructions
    });

    // Create order items
    const orderItems = await Promise.all(
      orderItemsData.map(itemData =>
        OrderItem.create({
          orderId: order.id,
          ...itemData
        })
      )
    );

    // Fetch complete order with relations
    const completeOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'name', 'address', 'phone', 'ownerId'],
          include: [{
            model: User,
            as: 'owner',
            attributes: ['id', 'name', 'email']
          }]
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: FoodItem,
            as: 'foodItem',
            attributes: ['id', 'name', 'description', 'imageUrl']
          }]
        }
      ]
    });

    // Create notification for restaurant owner with proper scoping
    const restaurantOwner = await User.findByPk(restaurant.ownerId);
    if (restaurantOwner) {
      await Notification.create({
        userId: restaurantOwner.id,
        recipientId: restaurantOwner.id, // Restaurant owner receives this
        restaurantId: restaurantId, // CRITICAL: Scope to specific restaurant
        orderId: order.id,
        type: 'ORDER_PLACED',
        title: 'New Order Received',
        message: `You have received a new order #${order.id.substring(0, 8)}`
      });
    }

    // Emit Socket.io event for real-time update - RESTAURANT-SCOPED
    const io = req.app.get('io');
    if (io) {
      // Emit to order-specific room
      io.to(`order:${order.id}`).emit('order:update', completeOrder);
      
      // Emit to user-specific room (customer)
      io.to(`user:${userId}`).emit('order:update', completeOrder);
      
      // CRITICAL: Emit ONLY to the specific restaurant room
      // This ensures ONLY Restaurant A receives the notification, NOT B, C, etc.
      io.to(`restaurant:${restaurantId}`).emit('order:update', completeOrder);
      console.log(`New order #${order.id.substring(0, 8)} emitted to restaurant:${restaurantId} only`);
    }

    res.status(201).json(completeOrder);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

// Get user's orders (USER role only)
const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.findAll({
      where: { userId },
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'name', 'address', 'phone', 'imageUrl']
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: FoodItem,
            as: 'foodItem',
            attributes: ['id', 'name', 'description', 'imageUrl', 'price']
          }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// Get restaurant orders (RESTAURANT role only)
// CRITICAL: Only returns orders for restaurants owned by the logged-in user
const getRestaurantOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all restaurants owned by the user
    const userRestaurants = await Restaurant.findAll({
      where: { ownerId: userId }
    });

    if (userRestaurants.length === 0) {
      return res.json([]);
    }

    const restaurantIds = userRestaurants.map(r => r.id);

    // CRITICAL: Get orders ONLY for restaurants owned by this user
    // This ensures Restaurant A only sees orders for Restaurant A
    const orders = await Order.findAll({
      where: {
        restaurantId: {
          [Op.in]: restaurantIds
        }
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'address']
        },
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'name', 'address', 'phone', 'imageUrl']
        },
        {
          model: User,
          as: 'rider',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: FoodItem,
            as: 'foodItem',
            attributes: ['id', 'name', 'description', 'imageUrl', 'price']
          }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error('Get restaurant orders error:', error);
    res.status(500).json({ error: 'Failed to fetch restaurant orders' });
  }
};

// Get rider orders (RIDER role only)
const getRiderOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let whereClause = {};

    if (status === 'available') {
      // Get orders that are READY and not assigned to any rider
      whereClause = {
        status: 'READY',
        riderId: null
      };
    } else if (status === 'assigned') {
      // Get orders assigned to this rider
      whereClause = {
        riderId: userId,
        status: {
          [Op.in]: ['PICKED_BY_RIDER', 'DELIVERED']
        }
      };
    } else {
      // Get all orders for this rider (assigned + available)
      whereClause = {
        [Op.or]: [
          { riderId: userId },
          { status: 'READY', riderId: null }
        ]
      };
    }

    const orders = await Order.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'address']
        },
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'name', 'address', 'phone', 'imageUrl']
        },
        {
          model: User,
          as: 'rider',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: FoodItem,
            as: 'foodItem',
            attributes: ['id', 'name', 'description', 'imageUrl', 'price']
          }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error('Get rider orders error:', error);
    res.status(500).json({ error: 'Failed to fetch rider orders' });
  }
};

// Assign order to rider
const assignOrderToRider = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findByPk(id, {
      include: [
        {
          model: Restaurant,
          as: 'restaurant'
        },
        {
          model: User,
          as: 'user'
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if order is ready for pickup
    if (order.status !== 'READY') {
      return res.status(400).json({ error: 'Order is not ready for pickup' });
    }

    // Check if order is already assigned
    if (order.riderId) {
      return res.status(400).json({ error: 'Order is already assigned to another rider' });
    }

    // Assign order to rider and update status to PICKED_BY_RIDER
    await order.update({ 
      riderId: userId,
      status: 'PICKED_BY_RIDER'
    });

    // Fetch updated order with restaurant info
    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'address']
        },
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'name', 'address', 'phone', 'imageUrl', 'ownerId']
        },
        {
          model: User,
          as: 'rider',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: FoodItem,
            as: 'foodItem',
            attributes: ['id', 'name', 'description', 'imageUrl', 'price']
          }]
        }
      ]
    });

    // Create notification with proper scoping
    await Notification.create({
      userId: order.userId,
      recipientId: order.userId, // Customer receives this notification
      restaurantId: order.restaurantId, // Scope to specific restaurant
      orderId: order.id,
      type: 'ORDER_PICKED',
      title: 'Order Picked Up',
      message: `Your order #${order.id.substring(0, 8)} has been picked up by a rider`
    });

    // Emit Socket.io event - RESTAURANT-SCOPED
    const io = req.app.get('io');
    if (io) {
      io.to(`order:${order.id}`).emit('order:update', updatedOrder);
      io.to(`user:${order.userId}`).emit('order:update', updatedOrder); // Customer
      io.to(`user:${userId}`).emit('order:update', updatedOrder); // Rider
      
      // CRITICAL: Emit ONLY to the specific restaurant room
      if (updatedOrder.restaurantId) {
        io.to(`restaurant:${updatedOrder.restaurantId}`).emit('order:update', updatedOrder);
        console.log(`Order assignment emitted to restaurant:${updatedOrder.restaurantId} only`);
      }
    }

    res.json(updatedOrder);
  } catch (error) {
    console.error('Assign order to rider error:', error);
    res.status(500).json({ error: 'Failed to assign order to rider' });
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const order = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'address']
        },
        {
          model: Restaurant,
          as: 'restaurant',
          include: [{
            model: User,
            as: 'owner',
            attributes: ['id', 'name', 'email']
          }]
        },
        {
          model: User,
          as: 'rider',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: FoodItem,
            as: 'foodItem',
            attributes: ['id', 'name', 'description', 'imageUrl', 'price']
          }]
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check access permissions
    if (userRole === 'USER' && order.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (userRole === 'RESTAURANT') {
      const restaurant = await Restaurant.findByPk(order.restaurantId);
      if (restaurant.ownerId !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    const validStatuses = [
      'PLACED',
      'ACCEPTED_BY_RESTAURANT',
      'REJECTED_BY_RESTAURANT',
      'PREPARING',
      'READY',
      'PICKED_BY_RIDER',
      'DELIVERED'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findByPk(id, {
      include: [
        {
          model: Restaurant,
          as: 'restaurant',
          include: [{
            model: User,
            as: 'owner',
            attributes: ['id', 'name', 'email']
          }]
        },
        {
          model: User,
          as: 'user'
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Validate status transitions based on role
    const currentStatus = order.status;
    let canUpdate = false;
    let notificationType = '';
    let notificationTitle = '';
    let notificationMessage = '';

    if (userRole === 'RESTAURANT') {
      // Check if restaurant is already loaded with owner
      let restaurant = order.restaurant;
      if (!restaurant || !restaurant.ownerId) {
        restaurant = await Restaurant.findByPk(order.restaurantId);
      }
      if (!restaurant || restaurant.ownerId !== userId) {
        return res.status(403).json({ error: 'You do not own this restaurant' });
      }

      if (status === 'ACCEPTED_BY_RESTAURANT' && currentStatus === 'PLACED') {
        canUpdate = true;
        notificationType = 'ORDER_ACCEPTED';
        notificationTitle = 'Order Accepted';
        notificationMessage = `Your order #${order.id.substring(0, 8)} has been accepted`;
      } else if (status === 'REJECTED_BY_RESTAURANT' && currentStatus === 'PLACED') {
        canUpdate = true;
        notificationType = 'ORDER_REJECTED';
        notificationTitle = 'Order Rejected';
        notificationMessage = `Your order #${order.id.substring(0, 8)} has been rejected by the restaurant`;
      } else if (status === 'PREPARING' && currentStatus === 'ACCEPTED_BY_RESTAURANT') {
        canUpdate = true;
        notificationType = 'ORDER_PREPARING';
        notificationTitle = 'Order Being Prepared';
        notificationMessage = `Your order #${order.id.substring(0, 8)} is being prepared`;
      } else if (status === 'READY' && currentStatus === 'PREPARING') {
        canUpdate = true;
        notificationType = 'ORDER_READY';
        notificationTitle = 'Order Ready';
        notificationMessage = `Your order #${order.id.substring(0, 8)} is ready for pickup`;
      }
    } else if (userRole === 'RIDER') {
      if (status === 'PICKED_BY_RIDER' && currentStatus === 'READY') {
        canUpdate = true;
        order.riderId = userId;
        notificationType = 'ORDER_PICKED';
        notificationTitle = 'Order Picked Up';
        notificationMessage = `Your order #${order.id.substring(0, 8)} has been picked up by a rider`;
      } else if (status === 'DELIVERED' && currentStatus === 'PICKED_BY_RIDER') {
        if (order.riderId !== userId) {
          return res.status(403).json({ error: 'You did not pick up this order' });
        }
        canUpdate = true;
        notificationType = 'ORDER_DELIVERED';
        notificationTitle = 'Order Delivered';
        notificationMessage = `Your order #${order.id.substring(0, 8)} has been delivered`;
      }
    }

    if (!canUpdate) {
      return res.status(400).json({ 
        error: `Invalid status transition from ${currentStatus} to ${status} for your role` 
      });
    }

    // Update order
    await order.update({ status });

    // Fetch updated order with restaurant info
    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: Restaurant,
          as: 'restaurant',
          attributes: ['id', 'name', 'address', 'phone', 'ownerId']
        },
        {
          model: User,
          as: 'rider',
          attributes: ['id', 'name', 'email', 'phone'],
          required: false
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: FoodItem,
            as: 'foodItem',
            attributes: ['id', 'name', 'description', 'imageUrl', 'price']
          }]
        }
      ]
    });

    // Create notification with proper scoping
    if (notificationType) {
      const notificationData = {
        userId: order.userId,
        recipientId: order.userId, // Customer receives status updates
        orderId: order.id,
        type: notificationType,
        title: notificationTitle,
        message: notificationMessage
      };

      // If restaurant-related notification, add restaurantId
      if (updatedOrder.restaurantId) {
        notificationData.restaurantId = updatedOrder.restaurantId;
      }

      await Notification.create(notificationData);
    }

    // Emit Socket.io event for real-time update - RESTAURANT-SCOPED
    const io = req.app.get('io');
    if (io) {
      // Emit to order-specific room
      io.to(`order:${order.id}`).emit('order:update', updatedOrder);
      
      // Emit to user-specific room (customer)
      io.to(`user:${order.userId}`).emit('order:update', updatedOrder);
      
      // CRITICAL: Emit ONLY to the specific restaurant room
      // This ensures ONLY the restaurant that owns the order receives updates
      if (updatedOrder.restaurantId) {
        io.to(`restaurant:${updatedOrder.restaurantId}`).emit('order:update', updatedOrder);
        console.log(`Order status update emitted to restaurant:${updatedOrder.restaurantId} only`);
      }
      
      // Emit to rider if assigned
      if (updatedOrder.riderId) {
        io.to(`user:${updatedOrder.riderId}`).emit('order:update', updatedOrder);
      }
      
      // If order is READY, emit to all riders (for available deliveries)
      if (updatedOrder.status === 'READY' && !updatedOrder.riderId) {
        io.to('riders').emit('order:update', updatedOrder);
      }
    }

    res.json(updatedOrder);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getRestaurantOrders,
  getRiderOrders,
  assignOrderToRider,
  getOrderById,
  updateOrderStatus
};
