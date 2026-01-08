const { Sequelize } = require('sequelize');
require('dotenv').config();

// Get database configuration from environment variables
// FreeSQLDatabase uses MySQL
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_NAME = process.env.DB_NAME || 'bitebox';
const DB_USER = process.env.DB_USER || 'lokeshjangid';
const DB_PASSWORD = process.env.DB_PASSWORD || null;
// Parse port as integer (MySQL default is 3306, FreeSQLDatabase typically uses 3306)
const DB_PORT = parseInt(process.env.DB_PORT || '3306', 10);

// Log database configuration (without password) for debugging
console.log('Database Configuration (MySQL/FreeSQLDatabase):');
console.log(`  Host: ${DB_HOST}`);
console.log(`  Port: ${DB_PORT}`);
console.log(`  Database: ${DB_NAME}`);
console.log(`  User: ${DB_USER}`);
console.log(`  Password: ${DB_PASSWORD ? '***' : '(empty)'}`);

const sequelize = new Sequelize(
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'mysql', // FreeSQLDatabase uses MySQL
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    dialectOptions: {
      connectTimeout: 30000, // 30 seconds timeout for remote databases
      // MySQL specific options
      ssl: process.env.DB_SSL === 'true' ? {
        rejectUnauthorized: false
      } : false
    },
    retry: {
      max: 3
    }
  }
);

module.exports = sequelize;
