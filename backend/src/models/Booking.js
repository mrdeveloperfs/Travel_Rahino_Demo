const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const Tour = require('./Tour');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  bookingNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  guestEmail: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  guestName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  guestPhone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  numberOfPeople: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  totalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'pending'
},
 /* status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
    defaultValue: 'pending'
  },*/
  
  
  passengers: {
  type: DataTypes.JSONB,
  defaultValue: [],
  comment: 'لیست مسافران با نام، نام خانوادگی، تاریخ تولد، نوع'
   },
   
  paymentStatus: {
    type: DataTypes.STRING,
    defaultValue: 'pending'
},
 /* paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid', 'refunded'),
    defaultValue: 'pending'
  },*/
  bookingDate: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW
  },
  specialRequests: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  isGuest: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  paymentMethod: {
    type: DataTypes.STRING,
    allowNull: true
  },
  transactionId: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// Relationships
Booking.belongsTo(User, { foreignKey: 'userId', allowNull: true });
Booking.belongsTo(Tour, { foreignKey: 'tourId' });
User.hasMany(Booking, { foreignKey: 'userId' });
Tour.hasMany(Booking, { foreignKey: 'tourId' });

module.exports = Booking;