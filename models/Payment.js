const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

module.exports = sequelize.define('Payment', {
  amount: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } }
});
