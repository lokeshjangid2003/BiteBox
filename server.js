const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
require('dotenv').config();

const sequelize = require('./config/database');
const connectMongoDB = require('./config/mongodb');
const { setupSocket } = require('./socket/socketHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const foodItemRoutes = require('./routes/foodItemRoutes');
const orderRoutes = require('./routes/orderRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Make io available to routes
app.set('io', io);
const { emitOrderUpdate } = setupSocket(io);

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/food-items', foodItemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/notifications', notificationRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Database connection and server startup
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Connect to MySQL (FreeSQLDatabase)
    console.log('Attempting to connect to MySQL (FreeSQLDatabase)...');
    await sequelize.authenticate();
    console.log('✅ MySQL connection established successfully.');

    // Sync database models (use { alter: true } in development, remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('Synchronizing database models...');
      await sequelize.sync({ alter: true });
      console.log('✅ Database models synchronized.');
    }

    // Connect to MongoDB
    await connectMongoDB();

    // Start server
    server.listen(PORT, () => {
      console.log(`✅ Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error.message);
    if (error.name === 'SequelizeConnectionError' || error.name === 'SequelizeConnectionRefusedError') {
      console.error('\n📋 Database Connection Troubleshooting (MySQL/FreeSQLDatabase):');
      console.error('1. Check your .env file in the Backend directory');
      console.error('2. Verify DB_HOST, DB_PORT (should be 3306 for MySQL), DB_NAME, DB_USER, and DB_PASSWORD are correct');
      console.error('3. Ensure FreeSQLDatabase is accessible and credentials are valid');
      console.error('4. Check if mysql2 package is installed: npm list mysql2');
      console.error('5. Verify network connectivity to the database host');
      console.error('\nCurrent DB configuration:');
      console.error(`   Host: ${process.env.DB_HOST || 'localhost'}`);
      console.error(`   Port: ${process.env.DB_PORT || '3306'}`);
      console.error(`   Database: ${process.env.DB_NAME || 'bitebox'}`);
      console.error(`   User: ${process.env.DB_USER || 'lokeshjangid'}`);
    }
    process.exit(1);
  }
};

// Export emitOrderUpdate for use in controllers
module.exports = { emitOrderUpdate };

// Start the server
startServer();
