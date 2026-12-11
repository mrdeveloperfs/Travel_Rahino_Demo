const express = require('express');
const { body } = require('express-validator');
const {
  createBooking,
  getBookings,
  updateBookingStatus,
  cancelBooking,
  getBookingByNumber
} = require('../controllers/bookingController');
const { protect, admin, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// bookingRoutes.js — تغییر
router.post(
  '/',
  optionalAuth,
  [
    body('tourId').notEmpty().withMessage('Tour ID is required'),
    body('passengers').isArray({ min: 1 }).withMessage('At least 1 passenger required'),
    body('guestEmail').optional().isEmail(),
    body('guestName').optional().notEmpty()
  ],
  createBooking
);

router.get('/', protect, getBookings);

router.put('/:id/status', protect, admin, updateBookingStatus);
router.put('/:id/cancel', optionalAuth, cancelBooking);
router.get('/lookup/:bookingNumber', getBookingByNumber);

module.exports = router;