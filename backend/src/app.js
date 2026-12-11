
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/database');
const path = require('path');

dotenv.config();

const app = express();

app.use(cors());

// پردازش درخواست‌ها
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ارائه تصاویر و فایل‌های آپلودشده
app.use('/uploads', express.static(
  path.join(__dirname, '../uploads')
));

// مسیرهای API
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/support', require('./routes/ticketRoutes'));
app.use('/api/leader', require('./routes/leaderRoutes'));
app.use('/api/driver', require('./routes/driverRoutes'));
app.use('/api/tours', require('./routes/tourRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/engagement', require('./routes/engagementRoutes'));

// مسیرهای محتوایی
const contentRoutes = require('./routes/contentRoutes');

app.use('/api/content', contentRoutes.publicRouter);
app.use('/api/admin/content', contentRoutes.adminRouter);

// بررسی سلامت سرور
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// مدیریت خطاها
app.use((err, req, res, next) => {
  console.error(err.stack || err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    message: 'Something went wrong!'
  });
});

// مسیرهای ناموجود
app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

// اجرای سرور
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });
