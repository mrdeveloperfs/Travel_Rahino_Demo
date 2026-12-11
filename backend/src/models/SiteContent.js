const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SiteContent = sequelize.define('SiteContent', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.STRING(30), allowNull: false, validate: { isIn: [['slide', 'destination']] } },
  title: { type: DataTypes.STRING(200), allowNull: false },
  subtitle: { type: DataTypes.STRING(500), allowNull: true },
  image: { type: DataTypes.STRING(1000), allowNull: false },
  buttonText: { type: DataTypes.STRING(100), allowNull: true },
  buttonLink: { type: DataTypes.STRING(500), allowNull: true },
  itemCountLabel: { type: DataTypes.STRING(100), allowNull: true },
  size: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'normal' },
  displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { indexes: [{ fields: ['type', 'isActive', 'displayOrder'] }] });

module.exports = SiteContent;
