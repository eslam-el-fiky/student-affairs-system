const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

module.exports = sequelize.define('Request', {
  type: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending', validate: { isIn: [['Pending', 'Approved']] } }
});
