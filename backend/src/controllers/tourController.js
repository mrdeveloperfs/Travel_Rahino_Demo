
const { Op } = require('sequelize');
const Tour = require('../models/Tour');
const User = require('../models/User');

/**
 * دریافت تورهای قابل نمایش در Landing Page
 *
 * GET /api/tours/public
 *
 * این API عمومی است و کاربر برای دیدن پکیج‌ها
 * نیازی به ورود به حساب ندارد.
 */
const getPublicTours = async (req, res) => {
  try {
    const tours = await Tour.findAll({
      where: {
        status: 'published',
        isActive: true,
        availableSeats: {
          [Op.gt]: 0
        }
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(tours);
  } catch (error) {
    console.error('getPublicTours error:', error);

    res.status(500).json({
      message: 'خطا در دریافت پکیج‌های تور'
    });
  }
};


/**
 * دریافت یک تور منتشرشده
 *
 * GET /api/tours/public/:id
 *
 * برای صفحه جزئیات تور و شروع فرآیند رزرو استفاده می‌شود.
 */
const getPublicTourById = async (req, res) => {
  try {
    const tour = await Tour.findOne({
      where: {
        id: req.params.id,
        status: 'published',
        isActive: true
      }
    });

    if (!tour) {
      return res.status(404).json({
        message: 'تور مورد نظر یافت نشد یا در حال حاضر قابل رزرو نیست'
      });
    }

    res.json(tour);
  } catch (error) {
    console.error('getPublicTourById error:', error);

    res.status(500).json({
      message: 'خطا در دریافت اطلاعات تور'
    });
  }
};


/**
 * دریافت همه تورها برای ادمین
 *
 * GET /api/tours/admin
 *
 * ادمین باید بتواند تورهای:
 * draft
 * hidden
 * published
 * paused
 * completed
 * cancelled
 *
 * را مشاهده کند.
 */
const getAllToursForAdmin = async (req, res) => {
  try {
    const tours = await Tour.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json(tours);
  } catch (error) {
    console.error('getAllToursForAdmin error:', error);

    res.status(500).json({
      message: 'خطا در دریافت لیست تورها'
    });
  }
};


/**
 * دریافت تورهای ایجادشده توسط یک تورلیدر
 *
 * GET /api/tours/leader/my
 *
 * تورلیدر فقط تورهای خودش را دریافت می‌کند.
 *
 * نکته:
 * مدل فعلی Tour فیلد createdBy ندارد و فقط
 * leaders را به صورت ARRAY نگهداری می‌کند.
 *
 * بنابراین در نسخه فعلی، تورلیدرهایی که شناسه‌شان
 * در leaders قرار دارد، قابل شناسایی هستند.
 */
const getLeaderTours = async (req, res) => {
  try {
    const userId = req.user.id;

    const tours = await Tour.findAll({
      where: {
        leaders: {
          [Op.contains]: [userId]
        }
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(tours);
  } catch (error) {
    console.error('getLeaderTours error:', error);

    res.status(500).json({
      message: 'خطا در دریافت تورهای تورلیدر'
    });
  }
};


/**
 * انتشار یک تور
 *
 * PUT /api/tours/:id/publish
 *
 * این متد فعلاً برای ادمین در نظر گرفته شده است.
 */
const publishTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'تور یافت نشد'
      });
    }

    tour.status = 'published';
    tour.isActive = true;

    await tour.save();

    res.json({
      message: 'تور با موفقیت منتشر شد',
      tour
    });
  } catch (error) {
    console.error('publishTour error:', error);

    res.status(500).json({
      message: 'خطا در انتشار تور'
    });
  }
};


/**
 * توقف نمایش یک تور
 *
 * PUT /api/tours/:id/pause
 */
const pauseTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'تور یافت نشد'
      });
    }

    tour.status = 'paused';

    await tour.save();

    res.json({
      message: 'تور متوقف شد',
      tour
    });
  } catch (error) {
    console.error('pauseTour error:', error);

    res.status(500).json({
      message: 'خطا در توقف تور'
    });
  }
};


/**
 * مخفی کردن تور
 *
 * PUT /api/tours/:id/hide
 */
const hideTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'تور یافت نشد'
      });
    }

    tour.status = 'hidden';

    await tour.save();

    res.json({
      message: 'تور مخفی شد',
      tour
    });
  } catch (error) {
    console.error('hideTour error:', error);

    res.status(500).json({
      message: 'خطا در مخفی کردن تور'
    });
  }
};


/**
 * دریافت جزئیات تور برای ادمین
 *
 * GET /api/tours/admin/:id
 */
const getTourByIdForAdmin = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'تور یافت نشد'
      });
    }

    res.json(tour);
  } catch (error) {
    console.error('getTourByIdForAdmin error:', error);

    res.status(500).json({
      message: 'خطا در دریافت اطلاعات تور'
    });
  }
};


module.exports = {
  getPublicTours,
  getPublicTourById,
  getAllToursForAdmin,
  getLeaderTours,
  publishTour,
  pauseTour,
  hideTour,
  getTourByIdForAdmin
};

