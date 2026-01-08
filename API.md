# BiteBox API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### Register
- **POST** `/auth/register`
- **Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "USER", // Optional: USER, RESTAURANT, or RIDER
    "phone": "1234567890", // Optional
    "address": "123 Main St" // Optional
  }
  ```

#### Login
- **POST** `/auth/login`
- **Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```

### Restaurants (Public)

#### Get All Restaurants
- **GET** `/restaurants`
- **Response:** Array of restaurants

#### Get Restaurant by ID
- **GET** `/restaurants/:id`
- **Response:** Restaurant object with owner details

#### Get Restaurant Food Items
- **GET** `/restaurants/:id/food-items`
- **Response:** Array of food items for the restaurant

### Restaurants (RESTAURANT role only)

#### Create Restaurant
- **POST** `/restaurants`
- **Body:**
  ```json
  {
    "name": "Pizza Palace",
    "description": "Best pizza in town",
    "address": "123 Food St",
    "phone": "1234567890",
    "imageUrl": "https://example.com/image.jpg"
  }
  ```

#### Update Restaurant
- **PUT** `/restaurants/:id`
- **Body:** Same as create (all fields optional)

#### Delete Restaurant
- **DELETE** `/restaurants/:id`

### Food Items (RESTAURANT role only)

#### Create Food Item
- **POST** `/food-items/restaurants/:restaurantId/food-items`
- **Body:**
  ```json
  {
    "name": "Margherita Pizza",
    "description": "Classic pizza with tomato and mozzarella",
    "price": 12.99,
    "imageUrl": "https://example.com/pizza.jpg"
  }
  ```

#### Update Food Item
- **PUT** `/food-items/:id`
- **Body:** Same as create (all fields optional, plus `isAvailable` boolean)

#### Delete Food Item
- **DELETE** `/food-items/:id`

### Orders

#### Create Order (USER role only)
- **POST** `/orders`
- **Body:**
  ```json
  {
    "restaurantId": "uuid",
    "items": [
      {
        "foodItemId": "uuid",
        "quantity": 2
      }
    ],
    "deliveryAddress": "123 Delivery St",
    "specialInstructions": "Please ring the doorbell"
  }
  ```

#### Get User Orders (USER role only)
- **GET** `/orders`

#### Get Order by ID
- **GET** `/orders/:id`

#### Update Order Status (RESTAURANT or RIDER role)
- **PUT** `/orders/:id/status`
- **Body:**
  ```json
  {
    "status": "ACCEPTED_BY_RESTAURANT"
  }
  ```
- **Valid Statuses:**
  - `PLACED` (initial)
  - `ACCEPTED_BY_RESTAURANT` (RESTAURANT only)
  - `PREPARING` (RESTAURANT only)
  - `READY` (RESTAURANT only)
  - `PICKED_BY_RIDER` (RIDER only)
  - `DELIVERED` (RIDER only)

### Notifications

#### Get Notifications
- **GET** `/notifications`
- **Response:** Array of user's notifications

#### Mark Notification as Read
- **PUT** `/notifications/:id/read`

#### Mark All Notifications as Read
- **PUT** `/notifications/read-all`

## Socket.io Events

### Client → Server

#### Subscribe to Order Updates
```javascript
socket.emit('order:subscribe', orderId);
```

#### Unsubscribe from Order Updates
```javascript
socket.emit('order:unsubscribe', orderId);
```

### Server → Client

#### Order Update
```javascript
socket.on('order:update', (order) => {
  // Handle order update
});
```

## Order Status Flow

1. **PLACED** - Order created by USER
2. **ACCEPTED_BY_RESTAURANT** - Restaurant accepts the order
3. **PREPARING** - Restaurant starts preparing
4. **READY** - Order is ready for pickup
5. **PICKED_BY_RIDER** - Rider picks up the order
6. **DELIVERED** - Order delivered to customer

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message"
}
```

Common status codes:
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error
