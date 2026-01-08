# BiteBox API - cURL Commands for Testing

## Base URL
```bash
BASE_URL="http://localhost:3000/api"
```

## 1. Authentication

### Register as USER
```bash
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "lokesh kumar",
    "email": "lokesh@gmail.com",
    "password": "pass123",
    "role": "USER",
    "phone": "1234567890",
    "address": "123 Main Street"
  }'
```

### Register as RESTAURANT
```bash
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pizza Palace Owner",
    "email": "restaurant@example.com",
    "password": "password123",
    "role": "RESTAURANT",
    "phone": "9876543210"
  }'
```

### Register as RIDER
```bash
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Delivery Rider",
    "email": "rider@example.com",
    "password": "password123",
    "role": "RIDER",
    "phone": "5555555555"
  }'
```

### Login as USER
```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login as RESTAURANT
```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "restaurant@example.com",
    "password": "password123"
  }'
```

### Login as RIDER
```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rider@example.com",
    "password": "password123"
  }'
```

**Save the token from login response:**
```bash
USER_TOKEN="<token_from_response>"
RESTAURANT_TOKEN="<token_from_response>"
RIDER_TOKEN="<token_from_response>"
```

---

## 2. Restaurants (Public Endpoints)

### Get All Restaurants
```bash
curl -X GET "$BASE_URL/restaurants" \
  -H "Content-Type: application/json"
```

### Get Restaurant by ID
```bash
# Replace <restaurant_id> with actual ID from previous response
curl -X GET "$BASE_URL/restaurants/<restaurant_id>" \
  -H "Content-Type: application/json"
```

### Get Restaurant Food Items
```bash
# Replace <restaurant_id> with actual ID
curl -X GET "$BASE_URL/restaurants/<restaurant_id>/food-items" \
  -H "Content-Type: application/json"
```

---

## 3. Restaurants (RESTAURANT Role Only)

### Create Restaurant
```bash
curl -X POST "$BASE_URL/restaurants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Pizza Palace",
    "description": "Best pizza in town with authentic Italian flavors",
    "address": "123 Food Street, City, State 12345",
    "phone": "1234567890",
    "imageUrl": "https://example.com/pizza-palace.jpg"
  }'
```

### Create Another Restaurant (Same Owner)
```bash
curl -X POST "$BASE_URL/restaurants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Burger King",
    "description": "Delicious burgers and fries",
    "address": "456 Burger Avenue, City, State 12345",
    "phone": "0987654321",
    "imageUrl": "https://example.com/burger-king.jpg"
  }'
```

### Update Restaurant
```bash
# Replace <restaurant_id> with actual ID
curl -X PUT "$BASE_URL/restaurants/<restaurant_id>" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Pizza Palace Updated",
    "description": "Updated description",
    "isActive": true
  }'
```

### Delete Restaurant
```bash
# Replace <restaurant_id> with actual ID
curl -X DELETE "$BASE_URL/restaurants/<restaurant_id>" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN"
```

---

## 4. Food Items (RESTAURANT Role Only)

### Create Food Item
```bash
# Replace <restaurant_id> with actual ID
curl -X POST "$BASE_URL/food-items/restaurants/<restaurant_id>/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Margherita Pizza",
    "description": "Classic pizza with fresh tomato sauce, mozzarella, and basil",
    "price": 12.99,
    "imageUrl": "https://example.com/margherita.jpg"
  }'
```

### Create Another Food Item
```bash
# Replace <restaurant_id> with actual ID
curl -X POST "$BASE_URL/food-items/restaurants/<restaurant_id>/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Pepperoni Pizza",
    "description": "Pizza with pepperoni and cheese",
    "price": 14.99,
    "imageUrl": "https://example.com/pepperoni.jpg"
  }'
```

### Create More Food Items
```bash
# Replace <restaurant_id> with actual ID
curl -X POST "$BASE_URL/food-items/restaurants/<restaurant_id>/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Caesar Salad",
    "description": "Fresh romaine lettuce with Caesar dressing",
    "price": 8.99,
    "imageUrl": "https://example.com/caesar-salad.jpg"
  }'

curl -X POST "$BASE_URL/food-items/restaurants/<restaurant_id>/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Garlic Bread",
    "description": "Toasted bread with garlic butter",
    "price": 4.99,
    "imageUrl": "https://example.com/garlic-bread.jpg"
  }'
```

### Update Food Item
```bash
# Replace <food_item_id> with actual ID
curl -X PUT "$BASE_URL/food-items/<food_item_id>" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Margherita Pizza Deluxe",
    "price": 13.99,
    "isAvailable": true
  }'
```

### Delete Food Item
```bash
# Replace <food_item_id> with actual ID
curl -X DELETE "$BASE_URL/food-items/<food_item_id>" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN"
```

---

## 5. Orders (USER Role)

### Create Order
```bash
# Replace <restaurant_id> and <food_item_id> with actual IDs
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "restaurantId": "<restaurant_id>",
    "items": [
      {
        "foodItemId": "<food_item_id_1>",
        "quantity": 2
      },
      {
        "foodItemId": "<food_item_id_2>",
        "quantity": 1
      }
    ],
    "deliveryAddress": "123 Customer Street, City, State 12345",
    "specialInstructions": "Please ring the doorbell twice"
  }'
```

### Get User Orders
```bash
curl -X GET "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN"
```

### Get Order by ID
```bash
# Replace <order_id> with actual ID
curl -X GET "$BASE_URL/orders/<order_id>" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN"
```

---

## 6. Order Status Updates

### Restaurant: Accept Order
```bash
# Replace <order_id> with actual ID
curl -X PUT "$BASE_URL/orders/<order_id>/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "status": "ACCEPTED_BY_RESTAURANT"
  }'
```

### Restaurant: Start Preparing
```bash
# Replace <order_id> with actual ID
curl -X PUT "$BASE_URL/orders/<order_id>/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "status": "PREPARING"
  }'
```

### Restaurant: Mark as Ready
```bash
# Replace <order_id> with actual ID
curl -X PUT "$BASE_URL/orders/<order_id>/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "status": "READY"
  }'
```

### Rider: Pick Up Order
```bash
# Replace <order_id> with actual ID
curl -X PUT "$BASE_URL/orders/<order_id>/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RIDER_TOKEN" \
  -d '{
    "status": "PICKED_BY_RIDER"
  }'
```

### Rider: Mark as Delivered
```bash
# Replace <order_id> with actual ID
curl -X PUT "$BASE_URL/orders/<order_id>/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RIDER_TOKEN" \
  -d '{
    "status": "DELIVERED"
  }'
```

---

## 7. Notifications

### Get Notifications (USER)
```bash
curl -X GET "$BASE_URL/notifications" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN"
```

### Get Notifications (RESTAURANT)
```bash
curl -X GET "$BASE_URL/notifications" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN"
```

### Mark Notification as Read
```bash
# Replace <notification_id> with actual ID from MongoDB
curl -X PUT "$BASE_URL/notifications/<notification_id>/read" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN"
```

### Mark All Notifications as Read
```bash
curl -X PUT "$BASE_URL/notifications/read-all" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN"
```

---

## 8. Complete Test Flow

### Step-by-Step Complete Flow

```bash
# 1. Set base URL
BASE_URL="http://localhost:3000/api"

# 2. Register users
echo "Registering USER..."
USER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "user@test.com",
    "password": "password123",
    "role": "USER"
  }')
echo $USER_RESPONSE

echo "Registering RESTAURANT..."
RESTAURANT_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Restaurant Owner",
    "email": "restaurant@test.com",
    "password": "password123",
    "role": "RESTAURANT"
  }')
echo $RESTAURANT_RESPONSE

# 3. Login and extract tokens
echo "Logging in USER..."
USER_LOGIN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@test.com",
    "password": "password123"
  }')
USER_TOKEN=$(echo $USER_LOGIN | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "USER_TOKEN: $USER_TOKEN"

echo "Logging in RESTAURANT..."
RESTAURANT_LOGIN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "restaurant@test.com",
    "password": "password123"
  }')
RESTAURANT_TOKEN=$(echo $RESTAURANT_LOGIN | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "RESTAURANT_TOKEN: $RESTAURANT_TOKEN"

# 4. Create restaurant
echo "Creating restaurant..."
RESTAURANT_CREATE=$(curl -s -X POST "$BASE_URL/restaurants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Test Pizza Place",
    "description": "A test restaurant",
    "address": "123 Test St",
    "phone": "1234567890"
  }')
RESTAURANT_ID=$(echo $RESTAURANT_CREATE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo "RESTAURANT_ID: $RESTAURANT_ID"

# 5. Create food items
echo "Creating food items..."
FOOD_ITEM_1=$(curl -s -X POST "$BASE_URL/food-items/restaurants/$RESTAURANT_ID/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Test Pizza",
    "description": "A test pizza",
    "price": 10.99
  }')
FOOD_ITEM_1_ID=$(echo $FOOD_ITEM_1 | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo "FOOD_ITEM_1_ID: $FOOD_ITEM_1_ID"

FOOD_ITEM_2=$(curl -s -X POST "$BASE_URL/food-items/restaurants/$RESTAURANT_ID/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Test Salad",
    "description": "A test salad",
    "price": 5.99
  }')
FOOD_ITEM_2_ID=$(echo $FOOD_ITEM_2 | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo "FOOD_ITEM_2_ID: $FOOD_ITEM_2_ID"

# 6. Get restaurants (public)
echo "Getting all restaurants..."
curl -X GET "$BASE_URL/restaurants" \
  -H "Content-Type: application/json"

# 7. Get food items (public)
echo "Getting food items..."
curl -X GET "$BASE_URL/restaurants/$RESTAURANT_ID/food-items" \
  -H "Content-Type: application/json"

# 8. Create order
echo "Creating order..."
ORDER_CREATE=$(curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d "{
    \"restaurantId\": \"$RESTAURANT_ID\",
    \"items\": [
      {
        \"foodItemId\": \"$FOOD_ITEM_1_ID\",
        \"quantity\": 2
      },
      {
        \"foodItemId\": \"$FOOD_ITEM_2_ID\",
        \"quantity\": 1
      }
    ],
    \"deliveryAddress\": \"123 Test Delivery St\"
  }")
ORDER_ID=$(echo $ORDER_CREATE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo "ORDER_ID: $ORDER_ID"

# 9. Update order status (Restaurant)
echo "Restaurant accepting order..."
curl -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{"status": "ACCEPTED_BY_RESTAURANT"}'

echo "Restaurant preparing order..."
curl -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{"status": "PREPARING"}'

echo "Restaurant marking order as ready..."
curl -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{"status": "READY"}'

# 10. Get notifications
echo "Getting USER notifications..."
curl -X GET "$BASE_URL/notifications" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN"

echo "Getting RESTAURANT notifications..."
curl -X GET "$BASE_URL/notifications" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN"
```

---

## 9. Error Testing

### Test Unauthorized Access
```bash
# Try to access protected route without token
curl -X GET "$BASE_URL/orders" \
  -H "Content-Type: application/json"
```

### Test Wrong Role
```bash
# Try to create restaurant as USER
curl -X POST "$BASE_URL/restaurants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "name": "Test Restaurant",
    "address": "123 Test St"
  }'
```

### Test Invalid Order (Items from Different Restaurants)
```bash
# This should fail - items must be from same restaurant
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "restaurantId": "<restaurant_id_1>",
    "items": [
      {
        "foodItemId": "<food_item_from_restaurant_2>",
        "quantity": 1
      }
    ],
    "deliveryAddress": "123 Test St"
  }'
```

### Test Invalid Status Transition
```bash
# Try to skip status (should fail)
curl -X PUT "$BASE_URL/orders/<order_id>/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "status": "READY"
  }'
# This will fail if order is still in PLACED status
```

---

## 10. Health Check

```bash
curl -X GET "http://localhost:3000/health" \
  -H "Content-Type: application/json"
```

---

## Notes

1. **Replace placeholders**: Replace `<restaurant_id>`, `<food_item_id>`, `<order_id>`, etc. with actual IDs from API responses
2. **Save tokens**: After login, save the tokens to environment variables for easier testing
3. **UUID format**: All IDs are UUIDs, so they look like: `550e8400-e29b-41d4-a716-446655440000`
4. **Socket.io**: For real-time testing, use a WebSocket client or the frontend application
5. **MongoDB IDs**: Notification IDs are MongoDB ObjectIds, different format from PostgreSQL UUIDs

## Using jq for Better Output

If you have `jq` installed, pipe responses through it for formatted JSON:

```bash
curl -X GET "$BASE_URL/restaurants" | jq
```
