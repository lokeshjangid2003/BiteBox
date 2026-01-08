#!/bin/bash

# BiteBox API Test Script
# Usage: ./test-api.sh

BASE_URL="http://localhost:3000/api"

echo "=========================================="
echo "BiteBox API Testing Script"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print colored output
print_step() {
    echo -e "${BLUE}>>> $1${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Step 1: Register Users
print_step "Step 1: Registering users..."

echo "Registering USER..."
USER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "user@test.com",
    "password": "password123",
    "role": "USER",
    "phone": "1234567890",
    "address": "123 User Street"
  }')

if echo "$USER_RESPONSE" | grep -q "token"; then
    print_success "USER registered successfully"
    USER_TOKEN=$(echo $USER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    echo "USER_TOKEN: $USER_TOKEN"
else
    print_error "USER registration failed"
    echo "$USER_RESPONSE" | jq . 2>/dev/null || echo "$USER_RESPONSE"
    exit 1
fi

echo ""
echo "Registering RESTAURANT..."
RESTAURANT_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Restaurant Owner",
    "email": "restaurant@test.com",
    "password": "password123",
    "role": "RESTAURANT",
    "phone": "9876543210"
  }')

if echo "$RESTAURANT_RESPONSE" | grep -q "token"; then
    print_success "RESTAURANT registered successfully"
    RESTAURANT_TOKEN=$(echo $RESTAURANT_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    echo "RESTAURANT_TOKEN: $RESTAURANT_TOKEN"
else
    print_error "RESTAURANT registration failed"
    echo "$RESTAURANT_RESPONSE" | jq . 2>/dev/null || echo "$RESTAURANT_RESPONSE"
    exit 1
fi

echo ""
echo "Registering RIDER..."
RIDER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Rider",
    "email": "rider@test.com",
    "password": "password123",
    "role": "RIDER",
    "phone": "5555555555"
  }')

if echo "$RIDER_RESPONSE" | grep -q "token"; then
    print_success "RIDER registered successfully"
    RIDER_TOKEN=$(echo $RIDER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    echo "RIDER_TOKEN: $RIDER_TOKEN"
else
    print_error "RIDER registration failed"
    echo "$RIDER_RESPONSE" | jq . 2>/dev/null || echo "$RIDER_RESPONSE"
    exit 1
fi

echo ""
echo "=========================================="

# Step 2: Create Restaurant
print_step "Step 2: Creating restaurant..."

RESTAURANT_CREATE=$(curl -s -X POST "$BASE_URL/restaurants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Test Pizza Place",
    "description": "A test restaurant for API testing",
    "address": "123 Test Restaurant Street, City, State 12345",
    "phone": "1234567890",
    "imageUrl": "https://example.com/pizza.jpg"
  }')

if echo "$RESTAURANT_CREATE" | grep -q "id"; then
    print_success "Restaurant created successfully"
    RESTAURANT_ID=$(echo $RESTAURANT_CREATE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
    echo "RESTAURANT_ID: $RESTAURANT_ID"
    echo "$RESTAURANT_CREATE" | jq . 2>/dev/null || echo "$RESTAURANT_CREATE"
else
    print_error "Restaurant creation failed"
    echo "$RESTAURANT_CREATE" | jq . 2>/dev/null || echo "$RESTAURANT_CREATE"
    exit 1
fi

echo ""
echo "=========================================="

# Step 3: Create Food Items
print_step "Step 3: Creating food items..."

echo "Creating Food Item 1: Margherita Pizza"
FOOD_ITEM_1=$(curl -s -X POST "$BASE_URL/food-items/restaurants/$RESTAURANT_ID/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Margherita Pizza",
    "description": "Classic pizza with tomato sauce, mozzarella, and basil",
    "price": 12.99,
    "imageUrl": "https://example.com/margherita.jpg"
  }')

if echo "$FOOD_ITEM_1" | grep -q "id"; then
    print_success "Food item 1 created"
    FOOD_ITEM_1_ID=$(echo $FOOD_ITEM_1 | grep -o '"id":"[^"]*' | cut -d'"' -f4)
    echo "FOOD_ITEM_1_ID: $FOOD_ITEM_1_ID"
else
    print_error "Food item 1 creation failed"
    echo "$FOOD_ITEM_1" | jq . 2>/dev/null || echo "$FOOD_ITEM_1"
fi

echo ""
echo "Creating Food Item 2: Pepperoni Pizza"
FOOD_ITEM_2=$(curl -s -X POST "$BASE_URL/food-items/restaurants/$RESTAURANT_ID/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Pepperoni Pizza",
    "description": "Pizza with pepperoni and cheese",
    "price": 14.99,
    "imageUrl": "https://example.com/pepperoni.jpg"
  }')

if echo "$FOOD_ITEM_2" | grep -q "id"; then
    print_success "Food item 2 created"
    FOOD_ITEM_2_ID=$(echo $FOOD_ITEM_2 | grep -o '"id":"[^"]*' | cut -d'"' -f4)
    echo "FOOD_ITEM_2_ID: $FOOD_ITEM_2_ID"
else
    print_error "Food item 2 creation failed"
    echo "$FOOD_ITEM_2" | jq . 2>/dev/null || echo "$FOOD_ITEM_2"
fi

echo ""
echo "Creating Food Item 3: Caesar Salad"
FOOD_ITEM_3=$(curl -s -X POST "$BASE_URL/food-items/restaurants/$RESTAURANT_ID/food-items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{
    "name": "Caesar Salad",
    "description": "Fresh romaine lettuce with Caesar dressing",
    "price": 8.99,
    "imageUrl": "https://example.com/caesar.jpg"
  }')

if echo "$FOOD_ITEM_3" | grep -q "id"; then
    print_success "Food item 3 created"
    FOOD_ITEM_3_ID=$(echo $FOOD_ITEM_3 | grep -o '"id":"[^"]*' | cut -d'"' -f4)
    echo "FOOD_ITEM_3_ID: $FOOD_ITEM_3_ID"
else
    print_error "Food item 3 creation failed"
    echo "$FOOD_ITEM_3" | jq . 2>/dev/null || echo "$FOOD_ITEM_3"
fi

echo ""
echo "=========================================="

# Step 4: Test Public Endpoints
print_step "Step 4: Testing public endpoints..."

echo "Getting all restaurants (public)..."
RESTAURANTS=$(curl -s -X GET "$BASE_URL/restaurants" \
  -H "Content-Type: application/json")
if echo "$RESTAURANTS" | grep -q "id"; then
    print_success "Retrieved restaurants"
    echo "$RESTAURANTS" | jq '.[0]' 2>/dev/null || echo "Restaurants retrieved"
else
    print_error "Failed to retrieve restaurants"
fi

echo ""
echo "Getting restaurant food items (public)..."
FOOD_ITEMS=$(curl -s -X GET "$BASE_URL/restaurants/$RESTAURANT_ID/food-items" \
  -H "Content-Type: application/json")
if echo "$FOOD_ITEMS" | grep -q "id"; then
    print_success "Retrieved food items"
    echo "$FOOD_ITEMS" | jq '.[0]' 2>/dev/null || echo "Food items retrieved"
else
    print_error "Failed to retrieve food items"
fi

echo ""
echo "=========================================="

# Step 5: Create Order
print_step "Step 5: Creating order..."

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
    \"deliveryAddress\": \"123 Customer Delivery Street, City, State 12345\",
    \"specialInstructions\": \"Please ring the doorbell twice\"
  }")

if echo "$ORDER_CREATE" | grep -q "id"; then
    print_success "Order created successfully"
    ORDER_ID=$(echo $ORDER_CREATE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
    echo "ORDER_ID: $ORDER_ID"
    echo "$ORDER_CREATE" | jq '.status, .totalAmount' 2>/dev/null || echo "Order created"
else
    print_error "Order creation failed"
    echo "$ORDER_CREATE" | jq . 2>/dev/null || echo "$ORDER_CREATE"
    exit 1
fi

echo ""
echo "=========================================="

# Step 6: Update Order Status
print_step "Step 6: Updating order status..."

echo "Restaurant accepting order..."
STATUS_ACCEPT=$(curl -s -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{"status": "ACCEPTED_BY_RESTAURANT"}')
if echo "$STATUS_ACCEPT" | grep -q "ACCEPTED_BY_RESTAURANT"; then
    print_success "Order accepted"
else
    print_error "Failed to accept order"
    echo "$STATUS_ACCEPT" | jq . 2>/dev/null || echo "$STATUS_ACCEPT"
fi

echo ""
echo "Restaurant preparing order..."
STATUS_PREPARE=$(curl -s -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{"status": "PREPARING"}')
if echo "$STATUS_PREPARE" | grep -q "PREPARING"; then
    print_success "Order being prepared"
else
    print_error "Failed to update status"
fi

echo ""
echo "Restaurant marking order as ready..."
STATUS_READY=$(curl -s -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN" \
  -d '{"status": "READY"}')
if echo "$STATUS_READY" | grep -q "READY"; then
    print_success "Order ready for pickup"
else
    print_error "Failed to mark as ready"
fi

echo ""
echo "Rider picking up order..."
STATUS_PICKED=$(curl -s -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RIDER_TOKEN" \
  -d '{"status": "PICKED_BY_RIDER"}')
if echo "$STATUS_PICKED" | grep -q "PICKED_BY_RIDER"; then
    print_success "Order picked up by rider"
else
    print_error "Failed to update status"
fi

echo ""
echo "Rider delivering order..."
STATUS_DELIVERED=$(curl -s -X PUT "$BASE_URL/orders/$ORDER_ID/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RIDER_TOKEN" \
  -d '{"status": "DELIVERED"}')
if echo "$STATUS_DELIVERED" | grep -q "DELIVERED"; then
    print_success "Order delivered"
else
    print_error "Failed to mark as delivered"
fi

echo ""
echo "=========================================="

# Step 7: Get Notifications
print_step "Step 7: Getting notifications..."

echo "USER notifications:"
USER_NOTIFICATIONS=$(curl -s -X GET "$BASE_URL/notifications" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN")
echo "$USER_NOTIFICATIONS" | jq . 2>/dev/null || echo "$USER_NOTIFICATIONS"

echo ""
echo "RESTAURANT notifications:"
RESTAURANT_NOTIFICATIONS=$(curl -s -X GET "$BASE_URL/notifications" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RESTAURANT_TOKEN")
echo "$RESTAURANT_NOTIFICATIONS" | jq . 2>/dev/null || echo "$RESTAURANT_NOTIFICATIONS"

echo ""
echo "=========================================="
echo -e "${GREEN}All tests completed!${NC}"
echo ""
echo "Summary:"
echo "  USER_TOKEN: $USER_TOKEN"
echo "  RESTAURANT_TOKEN: $RESTAURANT_TOKEN"
echo "  RIDER_TOKEN: $RIDER_TOKEN"
echo "  RESTAURANT_ID: $RESTAURANT_ID"
echo "  ORDER_ID: $ORDER_ID"
echo "=========================================="
