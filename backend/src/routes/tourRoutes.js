
const express = require('express');

const {
  protect,
  admin
} = require('../middleware/authMiddleware');

const {
  getPublicTours,
  getPublicTourById,
  getAllToursForAdmin,
  getLeaderTours,
  publishTour,
  pauseTour,
  hideTour,
  getTourByIdForAdmin
} = require('../controllers/tourController');

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Tours
|--------------------------------------------------------------------------
|
| این مسیرها برای Landing Page هستند.
| کاربر برای مشاهده پکیج‌های قابل رزرو
| نیازی به ورود ندارد.
|
*/

/**
 * دریافت پکیج‌های منتشرشده و قابل رزرو
 *
 * GET /api/tours/public
 */
router.get('/public', getPublicTours);


/**
 * دریافت جزئیات یک تور منتشرشده
 *
 * GET /api/tours/public/:id
 */
router.get('/public/:id', getPublicTourById);


/*
|--------------------------------------------------------------------------
| Authenticated Tours
|--------------------------------------------------------------------------
|
| مسیرهای زیر نیاز به ورود کاربر دارند.
|
*/

/**
 * دریافت تورهای منتشرشده
 *
 * GET /api/tours
 *
 * برای بخش‌هایی از پنل کاربر که به لیست تورهای
 * منتشرشده نیاز دارند.
 */
router.get('/', protect, getPublicTours);


/*
|--------------------------------------------------------------------------
| Tour Leader
|--------------------------------------------------------------------------
|
| تورلیدر می‌تواند تورهایی را که در آن به عنوان
| لیدر ثبت شده مشاهده کند.
|
*/

/**
 * دریافت تورهای تورلیدر جاری
 *
 * GET /api/tours/leader/my
 */
router.get('/leader/my', protect, getLeaderTours);


/*
|--------------------------------------------------------------------------
| Admin
|--------------------------------------------------------------------------
|
| مدیریت کامل تورها توسط ادمین.
|
*/

/**
 * دریافت تمام تورها برای ادمین
 *
 * GET /api/tours/admin
 */
router.get('/admin', protect, admin, getAllToursForAdmin);


/**
 * دریافت جزئیات یک تور برای ادمین
 *
 * GET /api/tours/admin/:id
 */
router.get('/admin/:id', protect, admin, getTourByIdForAdmin);


/**
 * انتشار تور
 *
 * PUT /api/tours/:id/publish
 */
router.put('/:id/publish', protect, admin, publishTour);


/**
 * توقف تور
 *
 * PUT /api/tours/:id/pause
 */
router.put('/:id/pause', protect, admin, pauseTour);


/**
 * مخفی کردن تور
 *
 * PUT /api/tours/:id/hide
 */
router.put('/:id/hide', protect, admin, hideTour);


module.exports = router;
