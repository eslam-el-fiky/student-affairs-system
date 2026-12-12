const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

module.exports = sequelize.define('Enrollment', {
  score: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 0, max: 100 } }
});
