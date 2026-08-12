# NovaCart API Documentation

## Base URLs
- **FastAPI**: `http://localhost:8000/api/v1`
- **AI Services**: `http://localhost:6000/api/ai`
- **Legacy Node API**: `http://localhost:5000/api/v1`
- **Realtime**: `http://localhost:4000`

## Authentication

### POST /auth/login
Login with email and password.

### POST /auth/signup
Register a new user.

### POST /auth/google
Google OAuth login.

### GET /auth/me
Get current user profile.

## Products

### GET /products
List products with filtering and pagination.

Query params: `category`, `brand`, `search`, `sort`, `min_price`, `max_price`, `page`, `limit`

### GET /products/{slug}
Get product details by slug.

### POST /products
Create a new product (Seller/Admin only).

### GET /products/categories
List all categories.

## Orders

### POST /orders
Create a new order.

### GET /orders
Get user's order history.

### GET /orders/{id}
Get order details.

## Cart

### GET /cart
Get current user's cart.

### POST /cart/items
Add item to cart.

### DELETE /cart/items/{product_id}
Remove item from cart.

## Wishlist

### GET /wishlist
Get user's wishlist.

### POST /wishlist/toggle
Toggle product in wishlist.

## Payments

### POST /payments/create-payment-intent
Create Stripe payment intent.

### POST /payments/razorpay/order
Create Razorpay order.

## AI Services

### GET /api/ai/recommendations
Get personalized product recommendations.

### GET /api/ai/trending
Get trending products.

### GET /api/ai/homepage
Get personalized homepage data.

### POST /api/ai/chat
Chat with AI shopping assistant.

### POST /api/ai/fraud/check-order
Analyze order for fraud.

### POST /api/ai/review-summarizer
Summarize product reviews.

### POST /api/ai/price-prediction
Predict optimal product price.

### POST /api/ai/inventory-forecast
Forecast inventory needs.

## Realtime (WebSocket)

### Events:
- `auth` - Authenticate WebSocket connection
- `chat:message` - Send/receive chat messages
- `delivery:update` - Live delivery tracking updates
- `notification:new` - Receive real-time notifications
- `join:store` - Join store room for seller notifications
