const CartItem = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const { Op } = require('sequelize');

// @route   GET /api/cart
// @desc    Get user's cart
const getCart = async (req, res) => {
  try {
    const cartItems = await CartItem.findAll({
      where: { UserId: req.user.id },
      include: [{
        model: Product,
        attributes: ['id', 'name', 'price', 'image', 'category']
      }],
      order: [['createdAt', 'DESC']]
    });

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => sum + (item.Product.price * item.quantity), 0);
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      cart: cartItems,
      summary: {
        totalItems,
        subtotal: parseFloat(subtotal.toFixed(2)),
        tax: parseFloat((subtotal * 0.08).toFixed(2)),
        total: parseFloat((subtotal * 1.08).toFixed(2))
      }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route   POST /api/cart
// @desc    Add item to cart
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Check if product exists
    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.stock}`
      });
    }

    // Find existing cart item or create new
    let cartItem = await CartItem.findOne({
      where: {
        UserId: req.user.id,
        ProductId: productId
      }
    });

    if (cartItem) {
      // Update quantity
      cartItem.quantity += parseInt(quantity);
      await cartItem.save();
    } else {
      // Create new
      cartItem = await CartItem.create({
        UserId: req.user.id,
        ProductId: productId,
        quantity: parseInt(quantity)
      });
    }

    // Reload with product data
    await cartItem.reload({
      include: [Product]
    });

    res.status(201).json({
      success: true,
      message: 'Item added to cart',
      cartItem
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route   PUT /api/cart/:id
// @desc    Update cart item quantity
const updateCartItem = async (req, res) => {
  try {
    const cartItem = await CartItem.findOne({
      where: {
        id: req.params.id,
        UserId: req.user.id
      }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    const { quantity } = req.body;
    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    const product = await Product.findByPk(cartItem.ProductId);
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.stock}`
      });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    await cartItem.reload({
      include: [Product]
    });

    res.json({
      success: true,
      message: 'Cart updated',
      cartItem
    });

  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route   DELETE /api/cart/:id
// @desc    Remove item from cart
const removeFromCart = async (req, res) => {
  try {
    const cartItem = await CartItem.findOne({
      where: {
        id: req.params.id,
        UserId: req.user.id
      }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    await cartItem.destroy();

    res.json({
      success: true,
      message: 'Item removed from cart'
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @route   DELETE /api/cart
// @desc    Clear entire cart
const clearCart = async (req, res) => {
  try {
    await CartItem.destroy({
      where: { UserId: req.user.id }
    });

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};
