
const express = require('express');

const {
  // داشبورد
  getDashboardStats,

  // کاربران
  getUsers,
  updateUser,

  // تورها
  getTours,
  createTour,
  updateTour,
  deleteTour,
  updateTourStatus,

  // تورلیدرها
  getTourLeaders,
  approveTourLeader,
  rejectTourLeader,
  deleteTourLeader,
  updateTourLeaderStatus,

  // درخواست‌های لیدر
  getLeaderRequests,
  getApprovedLeaders,
  approveLeaderRequest,
  rejectLeaderRequest,

  // تورهای گروهی
  getLeaderGroupTours,

  // هتل‌ها
  getHotels,
  createHotel,
  updateHotel,
  deleteHotel,

  // بیمه‌ها
  getInsurances,
  createInsurance,
  updateInsurance,
  deleteInsurance,
  updateInsuranceStatus,
  publishInsurances,

  // راننده‌ها
  getDrivers,
  approveDriver,
  rejectDriver,

  // وسایل نقلیه
  getTransports,
  createTransport,
  updateTransport,
  deleteTransport,
  publishTransports,

  // رزروها
  getBookings,
  getPendingBookings,
  approveBooking,
  rejectBooking

} = require('../controllers/adminController');

const { protect, admin } = require('../middleware/authMiddleware');
const { uploadTourImage } = require('../middleware/uploadMiddleware');

const router = express.Router();


// ============================================================
// Middleware
// ============================================================

router.use(protect, admin);


// ============================================================
// داشبورد و کاربران
// ============================================================

router.get('/stats', getDashboardStats);

router.get('/users', getUsers);

router.put('/users/:id', updateUser);


// ============================================================
// تورها
// ============================================================

router.get('/tours', getTours);

router.post('/tours', uploadTourImage, createTour);

router.put('/tours/:id', uploadTourImage, updateTour);

router.put('/tours/:id/status', updateTourStatus);

router.delete('/tours/:id', deleteTour);


// ============================================================
// تورهای قابل رزرو برای کاربران
// ============================================================

router.get('/published-tours', async (req, res) => {
  try {
    const Tour = require('../models/Tour');

    const tours = await Tour.findAll({
      where: {
        status: 'published'
      },
      order: [
        ['createdAt', 'DESC']
      ]
    });

    res.json(tours);

  } catch (error) {
    console.error('published-tours error:', error);

    res.status(500).json({
      message: 'خطا در دریافت تورها'
    });
  }
});


// ============================================================
// تغییر وضعیت تور
// ============================================================

router.put('/tours/:id/status', async (req, res) => {
  try {
    const Tour = require('../models/Tour');

    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'تور یافت نشد'
      });
    }

    tour.status = req.body.status;

    await tour.save();

    res.json({
      message: 'وضعیت تور تغییر کرد',
      tour
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'خطا در تغییر وضعیت'
    });
  }
});


// ============================================================
// درخواست‌های تورلیدری
// ============================================================

router.get(
  '/leader-requests',
  getLeaderRequests
);

router.get(
  '/leaders/approved',
  getApprovedLeaders
);

router.put(
  '/leader-requests/:id/approve',
  approveLeaderRequest
);

router.put(
  '/leader-requests/:id/reject',
  rejectLeaderRequest
);


// ============================================================
// تورهای گروهی
// ============================================================

router.get(
  '/leader-tours',
  getLeaderGroupTours
);


// ============================================================
// تورلیدرها
// ============================================================

router.get(
  '/leaders',
  getTourLeaders
);

router.put(
  '/leaders/:id/approve',
  approveTourLeader
);

router.put(
  '/leaders/:id/reject',
  rejectTourLeader
);

router.put(
  '/leaders/:id/status',
  updateTourLeaderStatus
);

router.delete(
  '/leaders/:id',
  deleteTourLeader
);


// ============================================================
// رزروها
// ============================================================

router.get(
  '/bookings',
  getBookings
);

router.get(
  '/bookings/pending',
  getPendingBookings
);

router.put(
  '/bookings/:id/approve',
  approveBooking
);

router.put(
  '/bookings/:id/reject',
  rejectBooking
);


// ============================================================
// هتل‌ها
// ============================================================

router.get(
  '/hotels',
  getHotels
);

router.post(
  '/hotels',
  createHotel
);

router.put(
  '/hotels/:id',
  updateHotel
);

router.delete(
  '/hotels/:id',
  deleteHotel
);


// ============================================================
// بیمه‌ها
// ============================================================

router.get(
  '/insurance',
  getInsurances
);

router.post(
  '/insurance',
  createInsurance
);

router.put(
  '/insurance/:id',
  updateInsurance
);

router.put(
  '/insurance/:id/status',
  updateInsuranceStatus
);

router.delete(
  '/insurance/:id',
  deleteInsurance
);

router.post(
  '/insurance/publish',
  publishInsurances
);


// ============================================================
// راننده‌ها
// ============================================================

router.get(
  '/drivers',
  getDrivers
);

router.put(
  '/drivers/:id/approve',
  approveDriver
);

router.put(
  '/drivers/:id/reject',
  rejectDriver
);


// ============================================================
// وسایل نقلیه
// ============================================================

router.get(
  '/transports',
  getTransports
);

router.post(
  '/transports',
  createTransport
);

router.put(
  '/transports/:id',
  updateTransport
);

router.delete(
  '/transports/:id',
  deleteTransport
);

router.post(
  '/transports/publish',
  publishTransports
);


// ============================================================
// Export
// ============================================================

module.exports = router;