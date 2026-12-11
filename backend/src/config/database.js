const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connected successfully.');
    
    const models = [
      require('../models/User'),
      require('../models/Tour'),
      require('../models/Booking'),
      require('../models/Ticket'),
      require('../models/Transport'),
      require('../models/Insurance'),
      require('../models/Hotel'),
      require('../models/TourLeader'),
      require('../models/Driver'),
      require('../models/CustomTour'),
      require('../models/SiteContent'),
      require('../models/Review'),
      require('../models/SiteSetting'),
      require('../models/BuddyRequest'),
      require('../models/Rating')
    ];
    
    for (const model of models) {
      try {
		  await model.sync({ alter: true });
        //await model.sync({ force: true });
        console.log(`✅ ${model.name} synced.`);
      } catch (syncError) {
        console.warn(`⚠️ ${model.name} skipped:`, syncError.message);
      }
    }
    
    // Seed the landing page only on first setup. Admin can later edit/delete these records.
    try {
      const SiteContent = require('../models/SiteContent');
      const existingSlides = await SiteContent.count({ where: { type: 'slide' } });
      if (existingSlides === 0) {
        await SiteContent.bulkCreate([
          { type: 'slide', title: 'با هم دنیا را بگردیم!', subtitle: 'جهان را کشف کنید', buttonText: 'مشاهده تورها', buttonLink: '#packages', image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920', displayOrder: 0, isActive: true },
          { type: 'slide', title: 'سفر به بهترین مقاصد دنیا', subtitle: 'مقاصد رویایی', buttonText: 'مشاهده مقاصد', buttonLink: '#destinations', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920', displayOrder: 1, isActive: true },
          { type: 'slide', title: 'پیشنهادهای ویژه سفر', subtitle: 'لحظه‌های تازه در انتظار شماست', buttonText: 'مشاهده تورها', buttonLink: '#packages', image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1920', displayOrder: 2, isActive: true }
        ]);
      }
      const existingDestinations = await SiteContent.count({ where: { type: 'destination' } });
      if (existingDestinations === 0) {
        await SiteContent.bulkCreate([
          { type: 'destination', title: 'پاریس، فرانسه', itemCountLabel: 'مقصد محبوب', image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=600', buttonLink: '#packages', displayOrder: 0, size: 'normal', isActive: true },
          { type: 'destination', title: 'ونیز، ایتالیا', itemCountLabel: 'شهر کانال‌ها', image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=600', buttonLink: '#packages', displayOrder: 1, size: 'normal', isActive: true },
          { type: 'destination', title: 'لندن، انگلستان', itemCountLabel: 'تاریخ و فرهنگ', image: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=600', buttonLink: '#packages', displayOrder: 2, size: 'normal', isActive: true },
          { type: 'destination', title: 'دبی، امارات', itemCountLabel: 'تفریح و خرید', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900', buttonLink: '#packages', displayOrder: 3, size: 'large', isActive: true }
        ]);
      }
    } catch (seedError) {
      console.warn('⚠️ Site content seed skipped:', seedError.message);
    }

    console.log('✅ Database ready.');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };