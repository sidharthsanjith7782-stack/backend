const { DataTypes } = require('sequelize');
const sequelize = require('../config/database').sequelize;
const Order = require('./Order');
const Product = require('./Product');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
});

// Associations
OrderItem.belongsTo(Order);
OrderItem.belongsTo(Product);

module.exports = OrderItem;
