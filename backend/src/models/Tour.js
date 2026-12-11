
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Tour = sequelize.define('Tour', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  
  // --- فیلدهای جدید ---
  origin: {
    type: DataTypes.STRING,// type: DataTypes.TEXT
    allowNull: true,
    comment: 'مبدأ'
  },
  destination: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'مقصد'
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'international',
    comment: 'دسته‌بندی: تفریحی، طبیعت‌گردی، تاریخی و...'
  },
  tourType: {
    type: DataTypes.ENUM('closed-package', 'semi-closed', 'leader-group'),
    defaultValue: 'closed-package',
    comment: 'نوع تور: پکیج بسته، نیمه بسته، لیدری-گروهی'
  },
  // --- قیمت‌گذاری ---
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'قیمت پایه هر نفر'
  },
  childDiscount: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'تخفیف خردسال (نصف قیمت)'
  },
  // --- ظرفیت ---
  minCapacity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: 'حداقل ظرفیت'
  },
  maxCapacity: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
    comment: 'حداکثر ظرفیت'
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },
  // --- تاریخ ---
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  // --- لغو ---
  cancellationEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'امکان لغو دارد یا خیر'
  },
  cancellationDeadline: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'چند ساعت قبل از حرکت'
  },
  cancellationFeePercent: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    comment: 'درصد کسر از مبلغ پرداختی'
  },
  // --- وضعیت ---
  status: {
    type: DataTypes.ENUM('draft', 'hidden', 'published', 'paused', 'completed', 'cancelled'),
    defaultValue: 'draft',
    comment: 'پیش‌نویس، مخفی، منتشر، توقف، اتمام، لغو'
  },
  // --- وسیله نقلیه ---
  transportType: {
    type: DataTypes.ENUM('plane', 'train', 'bus', 'car', 'none'),
    allowNull: true,
    comment: 'نوع وسیله نقلیه'
  },
  transportId: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: 'شناسه وسیله نقلیه انتخاب شده'
  },
  // --- هتل ---
  hotelId: {
    type: DataTypes.UUID,
    allowNull: true
  },
  hotelName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  hotelType: {
    type: DataTypes.STRING,
    allowNull: true
  },
  // --- بیمه ---
  insuranceId: {
    type: DataTypes.UUID,
    allowNull: true
  },
  // --- تورلیدرها ---
  leaders: {
    type: DataTypes.ARRAY(DataTypes.UUID),
    defaultValue: [],
    comment: 'شناسه تورلیدرهای انتخاب شده'
  },
  // --- پکیج نیمه‌بسته ---
  customizableItems: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
    comment: 'موارد قابل شخصی‌سازی توسط کاربر: hotel, transport, insurance, buddy'
  },
  // --- سایر ---
  amenities: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  image: {
    type: DataTypes.STRING,
    defaultValue: 'default-tour.jpg'
  },
  gallery: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  rating: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  reviewsCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

module.exports = Tour;