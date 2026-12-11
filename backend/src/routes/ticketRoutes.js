const express = require('express');

const {
  protect,
  admin
} = require('../middleware/authMiddleware');

const ticketController = require('../controllers/ticketController');

const router = express.Router();


// =====================================================
// همه مسیرهای پشتیبانی نیاز به ورود دارند
// =====================================================
router.use(protect);


// =====================================================
// کاربر + ادمین
//
// کاربر -> فقط تیکت‌های خودش
// ادمین -> همه تیکت‌ها
// =====================================================
router.get(
  '/',
  ticketController.getTickets
);


// =====================================================
// مشاهده یک تیکت
// =====================================================
router.get(
  '/:id',
  ticketController.getTicketById
);


// =====================================================
// ایجاد تیکت توسط کاربر
// =====================================================
router.post(
  '/',
  ticketController.createTicket
);


// =====================================================
// پاسخ ادمین
// =====================================================
router.put(
  '/:id/reply',
  admin,
  ticketController.replyAdmin
);


// =====================================================
// تغییر وضعیت توسط ادمین
// =====================================================
router.put(
  '/:id/status',
  admin,
  ticketController.updateStatus
);


module.exports = router;