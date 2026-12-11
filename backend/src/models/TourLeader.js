const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const TourLeader = sequelize.define('TourLeader', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: true, references: { model: User, key: 'id' } },
  fullName: { type: DataTypes.STRING, allowNull: false, defaultValue: 'نامشخص' },
  email: { type: DataTypes.STRING, allowNull: true },
  phone: { type: DataTypes.STRING, allowNull: true },
  age: { type: DataTypes.INTEGER, allowNull: true },
  specialty: { type: DataTypes.STRING, defaultValue: 'عمومی' },
  priceType: { type: DataTypes.STRING, defaultValue: 'negotiable' },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  bio: { type: DataTypes.TEXT, allowNull: true },
  successfulTours: { type: DataTypes.INTEGER, defaultValue: 0 },
  status: { type: DataTypes.STRING, defaultValue: 'pending' },
  currentStatus: { type: DataTypes.STRING, defaultValue: 'available' },
  isApproved: { type: DataTypes.BOOLEAN, defaultValue: false }
});

module.exports = TourLeader;