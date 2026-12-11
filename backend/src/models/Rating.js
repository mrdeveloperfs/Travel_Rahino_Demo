const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
module.exports = sequelize.define('Rating', {
 id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
 userId: { type: DataTypes.UUID, allowNull: false },
 targetType: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [['tour','leader']] } },
 targetId: { type: DataTypes.UUID, allowNull: false },
 bookingId: { type: DataTypes.UUID, allowNull: true },
 score: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
 comment: { type: DataTypes.STRING(1000), allowNull: true }
}, { indexes: [{ unique: true, fields: ['userId','targetType','targetId'] }, { fields: ['targetType','targetId'] }] });
