const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
module.exports = sequelize.define('SiteSetting', {
  key: { type: DataTypes.STRING(120), primaryKey: true },
  value: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} }
});
