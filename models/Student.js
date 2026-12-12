const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

module.exports = sequelize.define('Student', {
  studentNo: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  faculty: { type: DataTypes.STRING, allowNull: false },
  year: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 7 } },
  feeTotal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 10000 }
});
