const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const Driver = sequelize.define('Driver', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: true, references: { model: User, key: 'id' } },
  fullName: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: true },
  phone: { type: DataTypes.STRING, allowNull: true },
  carModel: { type: DataTypes.STRING, allowNull: true },
  carYear: { type: DataTypes.STRING, allowNull: true },
  plateNumber: { type: DataTypes.STRING, allowNull: true },
  serviceType: { type: DataTypes.STRING, defaultValue: 'both' },
  rentType: { type: DataTypes.STRING, defaultValue: 'passenger' },
  baseCity: { type: DataTypes.STRING, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'pending' },
  currentStatus: { type: DataTypes.STRING, defaultValue: 'waiting' },
  isApproved: { type: DataTypes.BOOLEAN, defaultValue: false }
});

module.exports = Driver;