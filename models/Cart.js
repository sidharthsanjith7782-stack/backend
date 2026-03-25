const { DataTypes } = require('sequelize');
const sequelize = require('../config/database').sequelize;
const User = require('./User');
const Product = require('./Product');

const CartItem = sequelize.define('CartItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1
    }
  }
});

// Associations
CartItem.belongsTo(User);
CartItem.belongsTo(Product);

module.exports = CartItem;
