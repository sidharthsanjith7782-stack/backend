const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  getOrders,
  getOrderById,
  createCheckoutSession,
  createOrder
} = require('../controllers/orderController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/create-checkout-session', createCheckoutSession);
router.post('/', createOrder);

module.exports = router;
