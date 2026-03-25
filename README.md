# E-Commerce Backend for Scoops & Smiles

Complete Node.js/Express/MySQL backend with Stripe payments.

## Tech Stack
- Express.js
- MySQL (Sequelize ORM)
- JWT Authentication
- Stripe Payments
- CORS enabled

## Setup Instructions

### 1. Prerequisites
```bash
Node.js 18+
MySQL 8+
Stripe account (test mode)
```

### 2. Clone & Install
```bash
cd backend
npm install
```

### 3. Configure Environment (.env)
```
DB_HOST=localhost
DB_USER=root
DB_PASS=yourpassword
DB_NAME=ecommerce_db
JWT_SECRET=your-super-secret-key
STRIPE_SECRET_KEY=sk_test_...
```

### 4. Setup Database
```bash
npm run db:migrate
```
Or run SQL:
```sql
CREATE DATABASE ecommerce_db;
```
Server auto-syncs tables.

### 5. Run Server
```bash
npm run dev  # Development with nodemon
npm start    # Production
```

Server runs on `http://localhost:5000`

### 6. Test APIs
```bash
curl http://localhost:5000/api/health
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"123456"}'
```

## API Endpoints

### Auth
```
POST /api/auth/signup - Register
POST /api/auth/login  - Login
```

### Products
```
GET  /api/products           - All products
GET  /api/products/:id       - Single product
POST /api/products           - Create (admin)
PUT  /api/products/:id       - Update (admin)
DELETE /api/products/:id     - Delete (admin)
```
Query params: `?category=classic&search=vanilla&page=1&limit=8`

### Cart (Auth Required)
```
GET    /api/cart              - Get cart
POST   /api/cart              - Add item {productId, quantity}
PUT    /api/cart/:id          - Update quantity
DELETE /api/cart/:id          - Remove item
DELETE /api/cart              - Clear cart
```

### Orders (Auth Required)
```
GET    /api/orders                 - Order history
GET    /api/orders/:id             - Single order
POST   /api/orders                 - Create order {address}
POST   /api/orders/create-checkout-session - Stripe checkout
```

## Frontend Integration Examples

### 1. Fetch Products
```javascript
async function fetchProducts(category = 'all') {
  const response = await fetch(`/api/products?category=${category}`);
  const data = await response.json();
  return data.products;
}
```

### 2. Login
```javascript
async function login(email, password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data;
}
```

### 3. Add to Cart
```javascript
async function addToCart(productId) {
  const token = localStorage.getItem('token');
  await fetch('/api/cart', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ productId, quantity: 1 })
  });
}
```

### 4. Stripe Checkout
```javascript
async function checkout(address) {
  const token = localStorage.getItem('token');
  const response = await fetch('/api/orders/create-checkout-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ address })
  });
  const { url } = await response.json();
  window.location.href = url;
}
```

## Deployment

### Render.com (Free)
1. Push to GitHub
2. Connect repo to Render
3. Add env vars
4. Set build command: `npm install`
5. Set start command: `npm start`
6. MySQL: Use Railway/PlanetScale

### Railway
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Update Frontend
```javascript
// In script-final.js
const API_BASE = 'https://your-backend.onrender.com/api';

// Replace localStorage cart with API calls
```

## Seed Data
Run this after setup:
```javascript
// Seed script available on request
```

## Production Notes
- Use Redis for cart sessions
- Add rate limiting
- Webhook for Stripe
- Email notifications
- Image upload (Cloudinary)

Backend ready! 🚀
