const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const CartItem = require('../models/Cart');
const Product = require('../models/Product');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @route   GET /api/orders
// @desc    Get user's orders
const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { UserId: req.user.id },
      include: [{
        model: OrderItem,
        include: [Product],
        attributes: ['quantity', 'price']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route   GET /api/orders/:id
// @desc    Get specific order
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { 
        id: req.params.id,
        UserId: req.user.id 
      },
      include: [{
        model: OrderItem,
        include: [Product]
      }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route   POST /api/orders/create-checkout-session
// @desc    Create Stripe checkout session from cart
const createCheckoutSession = async (req, res) => {
  try {
    const { address } = req.body;

    // Get user's cart
    const cartItems = await CartItem.findAll({
      where: { UserId: req.user.id },
      include: [Product]
    });

    if (cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Calculate total
    const line_items = cartItems.map(item => ({
      price_data: {
        currency: 'inr',
        product_data: {
          name: item.Product.name,
          images: [item.Product.image],
          description: item.Product.description
        },
        unit_amount: Math.round(item.Product.price * 100), // Stripe uses paise
      },
      quantity: item.quantity
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${req.headers.origin}/checkout.html?success=true`,
      cancel_url: `${req.headers.origin}/cart.html?cancel=true`,
      metadata: {
        userId: req.user.id.toString(),
        address: address
      }
    });

    // Clear cart after successful checkout (webhook handles this in production)
    await CartItem.destroy({ where: { UserId: req.user.id } });

    res.json({
      success: true,
      sessionId: session.id,
      url: session.url
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment setup failed'
    });
  }
};

// @route   POST /api/orders
// @desc    Create order from cart (legacy - use Stripe checkout)
const createOrder = async (req, res) => {
  try {
    const { address } = req.body;

    // Get cart
    const cartItems = await CartItem.findAll({
      where: { UserId: req.user.id },
      include: [Product]
    });

    if (cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Calculate total
    const subtotal = cartItems.reduce((sum, item) => sum + (item.Product.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    const totalPrice = subtotal + tax;

    // Create order
    const order = await Order.create({
      UserId: req.user.id,
      totalPrice,
      shippingAddress: address
    });

    // Create order items
    const orderItems = await Promise.all(cartItems.map(async (cartItem) => {
      return OrderItem.create({
        OrderId: order.id,
        ProductId: cartItem.ProductId,
        quantity: cartItem.quantity,
        price: cartItem.Product.price
      });
    }));

    // Clear cart
    await CartItem.destroy({ where: { UserId: req.user.id } });

    // Reload order with items
    await order.reload({
      include: [{
        model: OrderItem,
        include: [Product]
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Order creation failed'
    });
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createCheckoutSession,
  createOrder
};
