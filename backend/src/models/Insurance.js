const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Insurance = sequelize.define('Insurance', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  company: { type: DataTypes.STRING, allowNull: true },
  coverageType: { type: DataTypes.STRING, allowNull: true },
  coverageLevel: { type: DataTypes.STRING, allowNull: true },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  franchise: { type: DataTypes.FLOAT, defaultValue: 0 },
  duration: { type: DataTypes.INTEGER, allowNull: true },
  region: { type: DataTypes.STRING, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'draft' }
});

module.exports = Insurance;