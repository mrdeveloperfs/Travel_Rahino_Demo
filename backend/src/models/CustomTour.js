const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const CustomTour = sequelize.define('CustomTour', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: User, key: 'id' } },
  origin: { type: DataTypes.STRING, allowNull: false },
  destination: { type: DataTypes.STRING, allowNull: false },
  startDate: { type: DataTypes.DATEONLY, allowNull: false },
  endDate: { type: DataTypes.DATEONLY, allowNull: false },
  hotelId: { type: DataTypes.UUID, allowNull: true },
  transportId: { type: DataTypes.UUID, allowNull: true },
  insuranceId: { type: DataTypes.UUID, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: 'pending' }
});

CustomTour.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(CustomTour, { foreignKey: 'userId' });

module.exports = CustomTour;