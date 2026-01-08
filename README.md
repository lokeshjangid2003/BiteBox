# BiteBox Backend

Backend API for BiteBox Food Ordering Application.

## Tech Stack
- Node.js + Express.js
- PostgreSQL (Sequelize ORM)
- MongoDB (Mongoose - notifications only)
- JWT Authentication
- Socket.io for real-time updates

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example` and configure:
   - PostgreSQL connection
   - MongoDB connection
   - JWT secret

3. Run the server:
```bash
npm run dev  # Development
npm start    # Production
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

### Restaurants (Public)
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant by ID
- `GET /api/restaurants/:id/food-items` - Get food items for a restaurant

### Restaurants (RESTAURANT role only)
- `POST /api/restaurants` - Create restaurant
- `PUT /api/restaurants/:id` - Update restaurant
- `DELETE /api/restaurants/:id` - Delete restaurant

### Food Items (RESTAURANT role only)
- `POST /api/restaurants/:restaurantId/food-items` - Create food item
- `PUT /api/food-items/:id` - Update food item
- `DELETE /api/food-items/:id` - Delete food item

### Orders
- `POST /api/orders` - Create order (USER role)
- `GET /api/orders` - Get user's orders (USER role)
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status

## Roles
- **USER**: Customer who can place orders
- **RESTAURANT**: Restaurant partner who manages restaurants and food items
- **RIDER**: Delivery rider who can update order status
