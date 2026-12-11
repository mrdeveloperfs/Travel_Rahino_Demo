const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createTourLeaderRequest,
  checkTourLeaderStatus
} = require('../controllers/adminController');
const Tour = require('../models/Tour');
const TourLeader = require('../models/TourLeader');
const { Op } = require('sequelize');
const { uploadTourImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

// ارسال درخواست تورلیدری
router.post('/request', createTourLeaderRequest);

// بررسی وضعیت تورلیدری
router.get('/status', checkTourLeaderStatus);

// ایجاد تور گروهی توسط تورلیدر تایید شده
router.post('/group-tour', uploadTourImage, async (req, res) => {
  try {
    // بررسی تایید بودن تورلیدر
    const leader = await TourLeader.findOne({
      where: {
        userId: req.user.id,
        isApproved: true
      }
    });

    if (!leader) {
      return res.status(403).json({
        message: 'شما تورلیدر تایید شده نیستید'
      });
    }

    const {
      title,
      origin,
      destination,
      category,
      price,
      minCapacity,
      maxCapacity,
      startDate,
      endDate,
      description
    } = req.body;

    const finalTitle =
      title || `تور ${category || ''} - ${origin || ''} - ${destination || ''}`;

    const slug = finalTitle
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase();

    const finalMaxCapacity = Number(maxCapacity) || 20;
    const finalMinCapacity = Number(minCapacity) || 5;

    const tour = await Tour.create({
      title: finalTitle,
      slug,
      description: description || '',
      origin,
      destination,
      category,
      tourType: 'leader-group',
      price,
      minCapacity: finalMinCapacity,
      maxCapacity: finalMaxCapacity,
      availableSeats: finalMaxCapacity,
      startDate,
      endDate,

      // تور بلافاصله در پکیج‌های لندینگ قابل نمایش و رزرو است
      status: 'published',
      isActive: true,

      leaders: [leader.id],
      image: req.file && req.body.image ? req.body.image : 'default-tour.jpg'
    });

    res.status(201).json(tour);
  } catch (error) {
    console.error('Create leader tour error:', error);

    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
});

// دریافت تورهای گروهی تورلیدر
router.get('/tours', async (req, res) => {
  try {
    const leader = await TourLeader.findOne({
      where: {
        userId: req.user.id
      }
    });

    if (!leader) {
      return res.json([]);
    }

    const tours = await Tour.findAll({
      where: {
        tourType: 'leader-group',
        leaders: {
          [Op.contains]: [leader.id]
        }
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(tours);
  } catch (error) {
    console.error('Get leader tours error:', error);

    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
});

module.exports = router;