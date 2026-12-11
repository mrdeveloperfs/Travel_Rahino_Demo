const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { uploadProfilePhoto, uploadTourImage } = require('../middleware/uploadMiddleware');
const {
  getProfile,
  updateProfile,
  createCustomTour,
  getCustomTours,
  createLeaderTour,
  getLeaderTours,
  createDriverService,
  getDriverServices
} = require('../controllers/userController');

const router = express.Router();

router.use(protect);

// پروفایل
router.get('/profile', getProfile);
router.put('/profile', uploadProfilePhoto, updateProfile);

// تورهای دلخواه
router.post('/custom-tours', createCustomTour);
router.get('/custom-tours', getCustomTours);

// تورهای گروهی تورلیدر
router.post('/leader-tours', uploadTourImage, createLeaderTour);
router.get('/leader-tours', getLeaderTours);

// درخواست‌های راننده
router.post('/driver-services', createDriverService);
router.get('/driver-services', getDriverServices);

module.exports = router;