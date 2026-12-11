
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Transport = sequelize.define('Transport', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  type: {
    type: DataTypes.ENUM('plane', 'train', 'bus', 'car'),
    allowNull: false,
    comment: 'نوع وسیله نقلیه'
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'نام شرکت یا وسیله'
  },
  origin: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'مبدأ'
  },
  destination: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'مقصد'
  },
  departureDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  arrivalDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // --- قیمت‌ها ---
  economyPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'قیمت عادی/اقتصادی'
  },
  businessPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'قیمت فرست کلاس/ویژه'
  },
  // --- ظرفیت ---
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ظرفیت کل'
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // --- ویژگی‌های خاص قطار ---
  trainType: {
    type: DataTypes.ENUM('compartment', 'single', 'both'),
    allowNull: true,
    comment: 'نوع قطار: کوپه‌ای، انفرادی، هردو'
  },
  compartmentCount: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'تعداد کوپه'
  },
  compartmentCapacity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ظرفیت هر کوپه'
  },
  bedPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'قیمت هر تخت'
  },
  // --- ویژگی‌های خاص اتوبوس ---
  busType: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'نوع اتوبوس: دو طبقه، عادی، VIP'
  },
  // --- ویژگی‌های خاص هواپیما ---
  planeType: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'نوع هواپیما'
  },
  // --- ویژگی‌های خاص سواری ---
  carModel: {
    type: DataTypes.STRING,
    allowNull: true
  },
  driverName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  serviceType: {
    type: DataTypes.ENUM('city', 'intercity', 'both'),
    allowNull: true,
    comment: 'نوع خدمت: مقصد، بین شهر، هر دو'
  },
  rentType: {
    type: DataTypes.ENUM('rental', 'passenger'),
    allowNull: true,
    comment: 'اجاره‌ای، مسافربری'
  },
  driverStatus: {
    type: DataTypes.ENUM('on-service', 'waiting'),
    defaultValue: 'waiting',
    comment: 'در خدمت، منتظر خدمت'
  },
  // --- عمومی ---
  amenities: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'امکانات'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  insurance: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'بیمه'
  },
  // --- وضعیت انتشار ---
  status: {
    type: DataTypes.ENUM('draft', 'published', 'paused'),
    defaultValue: 'draft',
    comment: 'پیش‌نویس، منتشر شده، توقف فروش'
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'وضعیت انتشار برای فروش'
  },
  // --- منبع داده ---
  source: {
    type: DataTypes.ENUM('manual', 'api'),
    defaultValue: 'manual',
    comment: 'دستی یا از API'
  },
  apiId: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'شناسه در API خارجی'
  }
});

module.exports = Transport;