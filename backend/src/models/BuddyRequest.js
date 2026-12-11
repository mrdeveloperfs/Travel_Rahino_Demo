const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
module.exports = sequelize.define('BuddyRequest', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  userName: { type: DataTypes.STRING(160), allowNull: false },
  destination: { type: DataTypes.STRING(200), allowNull: false },
  travelDate: { type: DataTypes.DATEONLY, allowNull: false },
  returnDate: { type: DataTypes.DATEONLY, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pending', validate: { isIn: [['pending','approved','rejected','closed']] } }
}, { indexes: [{ fields: ['userId'] }, { fields: ['status','travelDate'] }] });
