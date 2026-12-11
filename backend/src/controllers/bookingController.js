const { validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Tour = require('../models/Tour');
const User = require('../models/User');

const generateBookingNumber = () => {
  const prefix = 'TRV';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

// @desc    Create a booking (guest or registered)
// @route   POST /api/bookings

// bookingController.js — تغییر createBooking
const createBooking = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    tourId,
    guestEmail,
    guestName,
    guestPhone,
    passengers, // آرایه مسافران
    specialRequests,
    bookingDate
  } = req.body;

  try {
    const tour = await Tour.findByPk(tourId);
    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' });
    }

    const totalPassengers = passengers ? passengers.length : (req.body.numberOfPeople || 1);
    
    if (tour.availableSeats < totalPassengers) {
      return res.status(400).json({ message: 'ظرفیت کافی نیست' });
    }

    // محاسبه قیمت با تخفیف خردسال
    let totalPrice = 0;
    const basePrice = parseFloat(tour.discountPrice || tour.price);
    
    if (passengers && passengers.length > 0) {
      passengers.forEach(p => {
        if (p.type === 'child') {
          totalPrice += basePrice / 2; // نصف قیمت
        } else {
          totalPrice += basePrice;
        }
      });
    } else {
      totalPrice = basePrice * totalPassengers;
    }

    // شماره رزرو یکتا
    let bookingNumber;
    let isUnique = false;
    while (!isUnique) {
      bookingNumber = generateBookingNumber();
      const existing = await Booking.findOne({ where: { bookingNumber } });
      if (!existing) isUnique = true;
    }

    const booking = await Booking.create({
      bookingNumber,
      tourId: tour.id,
      userId: req.user ? req.user.id : null,
      guestEmail: req.user ? null : guestEmail,
      guestName: req.user ? null : guestName,
      guestPhone: req.user ? null : guestPhone,
      passengers: passengers || [],
      numberOfPeople: totalPassengers,
      totalPrice,
      bookingDate: bookingDate || new Date(),
      specialRequests,
      isGuest: !req.user,
      status: 'pending'
    });

    // کم کردن ظرفیت تور
    tour.availableSeats -= totalPassengers;
    await tour.save();

    res.status(201).json({
      booking,
      message: 'رزرو با موفقیت ثبت شد'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


// @desc    Get all bookings (admin) or user bookings
// @route   GET /api/bookings
const getBookings = async (req, res) => {
  try {
    let where = {};

    if (req.user.role !== 'admin') {
      // User sees only their bookings
      where.userId = req.user.id;
    }

    const bookings = await Booking.findAll({
      where,
      include: [
        { model: Tour, attributes: ['id', 'title', 'image', 'location'] },
        { model: User, attributes: ['id', 'fullName', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update booking status (admin only)
// @route   PUT /api/bookings/:id/status
const updateBookingStatus = async (req, res) => {
  const { status, paymentStatus } = req.body;

  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    await booking.save();

    // اگر رزرو لغو شد، ظرفیت را برگردان
    if (status === 'cancelled') {
      const tour = await Tour.findByPk(booking.tourId);
      if (tour) {
        tour.availableSeats += booking.numberOfPeople;
        await tour.save();
      }
    }

    // اگر رزرو تایید شد و قبلاً لغو بود، ظرفیت کم کن
    if (status === 'confirmed' && booking._previousDataValues.status === 'cancelled') {
      const tour = await Tour.findByPk(booking.tourId);
      if (tour) {
        tour.availableSeats -= booking.numberOfPeople;
        await tour.save();
      }
    }

    res.json({ booking, message: 'Booking updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Cancel booking (user or guest)
// @route   PUT /api/bookings/:id/cancel
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check permission
    if (!req.user && booking.guestEmail !== req.body.email) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (req.user && booking.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Restore seats
    const tour = await Tour.findByPk(booking.tourId);
    if (tour) {
      tour.availableSeats += booking.numberOfPeople;
      await tour.save();
    }

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get booking by number (for guest lookup)
// @route   GET /api/bookings/lookup/:bookingNumber
const getBookingByNumber = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      where: { bookingNumber: req.params.bookingNumber },
      include: [
        { model: Tour, attributes: ['id', 'title', 'image', 'location'] }
      ]
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createBooking,
  getBookings,
  updateBookingStatus,
  cancelBooking,
  getBookingByNumber
};