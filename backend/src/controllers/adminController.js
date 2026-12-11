// backend/src/controllers/adminController.js

const { Op } = require('sequelize');

const User = require('../models/User');
const Tour = require('../models/Tour');
const Booking = require('../models/Booking');
const TourLeader = require('../models/TourLeader');
const Hotel = require('../models/Hotel');
const Insurance = require('../models/Insurance');
const Driver = require('../models/Driver');
const Transport = require('../models/Transport');
const Ticket = require('../models/Ticket');
const { sequelize } = require('../config/database');


// ============================================================
// داشبورد
// ============================================================

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalTours = await Tour.count();
    const totalBookings = await Booking.count();

    const revenue =
      await Booking.sum('totalPrice', {
        where: { paymentStatus: 'paid' }
      }) || 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayBookings = await Booking.count({
      where: {
        createdAt: {
          [Op.gte]: today
        }
      }
    });

    const monthlyBookings = await sequelize.query(
      `SELECT TO_CHAR(DATE_TRUNC('month', "createdAt"), 'YYYY-MM') as month,
              COUNT(*) as count
       FROM "Bookings"
       WHERE "createdAt" >= NOW() - INTERVAL '6 months'
       GROUP BY month
       ORDER BY month`,
      {
        type: sequelize.QueryTypes.SELECT
      }
    );

    const popularTours = await Booking.findAll({
      attributes: [
        'tourId',
        [sequelize.fn('COUNT', 'tourId'), 'bookingCount']
      ],
      where: {
        tourId: {
          [Op.ne]: null
        }
      },
      group: ['tourId', 'Tour.id', 'Tour.title'],
      order: [
        [sequelize.literal('"bookingCount"'), 'DESC']
      ],
      limit: 5,
      include: [
        {
          model: Tour,
          attributes: ['id', 'title']
        }
      ]
    });

    const recentBookings = await Booking.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Tour,
          attributes: ['id', 'title']
        },
        {
          model: User,
          attributes: ['id', 'fullName']
        }
      ]
    });

    res.json({
      totalUsers,
      totalTours,
      totalBookings,
      revenue,
      todayBookings,
      monthlyBookings,
      popularTours,
      recentBookings
    });

  } catch (error) {
    console.error('❌ getDashboardStats error:', error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// کاربران
// ============================================================

const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: {
        exclude: ['password']
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(users);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    const { status, role } = req.body;

    if (role) {
      user.role = role;
    }

    if (status) {
      user.status = status;

      if (status === 'approved') {
        user.isActive = true;
      } else if (
        ['rejected', 'blocked', 'deleted'].includes(status)
      ) {
        user.isActive = false;
      }
    }

    await user.save();

    res.json(user);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// تورها
// ============================================================

const getTours = async (req, res) => {
  try {
    const where = {};

    if (req.query.status) {
      where.status = req.query.status;
    }

    if (req.query.tourType) {
      where.tourType = req.query.tourType;
    }

    const tours = await Tour.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });

    res.json(tours);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const getTourById = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    res.json(tour);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


/**
 * ایجاد تور توسط ادمین
 *
 * تور ایجادشده توسط ادمین:
 * - منتشر می‌شود
 * - فعال می‌شود
 * - در Landing Page قابل نمایش است
 * - قابل رزرو است
 */
const createTour = async (req, res) => {
  try {
    const title = req.body.title || 'تور جدید';

    const slug =
      req.body.slug ||
      title
        .trim()
        .replace(/\s+/g, '-')
        .toLowerCase() ||
      `tour-${Date.now()}`;

    const tourData = {
      ...req.body,

      title,

      slug,

      status: 'published',

      isActive: true,

      availableSeats:
        req.body.availableSeats ??
        req.body.maxCapacity ??
        10
    };

    const tour = await Tour.create(tourData);

    res.status(201).json({
      message: 'تور با موفقیت ایجاد و منتشر شد',
      tour
    });

  } catch (error) {
    console.error('createTour error:', error);

    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
};


const updateTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    await tour.update(req.body);

    res.json(tour);

  } catch (error) {
    console.error('updateTour error:', error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


const deleteTour = async (req, res) => {
  try {
    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    await tour.destroy();

    res.json({
      message: 'Deleted'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


/**
 * تغییر وضعیت تور
 */
const updateTourStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'draft',
      'hidden',
      'published',
      'paused',
      'completed',
      'cancelled'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'وضعیت تور نامعتبر است'
      });
    }

    const tour = await Tour.findByPk(req.params.id);

    if (!tour) {
      return res.status(404).json({
        message: 'Tour not found'
      });
    }

    tour.status = status;

    if (status === 'published') {
      tour.isActive = true;
    }

    if (
      status === 'hidden' ||
      status === 'paused' ||
      status === 'cancelled' ||
      status === 'completed'
    ) {
      tour.isActive = false;
    }

    await tour.save();

    res.json({
      message: 'Tour status updated',
      tour
    });

  } catch (error) {
    console.error('updateTourStatus error:', error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// تورلیدرها
// ============================================================

const getTourLeaders = async (req, res) => {
  try {
    const leaders = await TourLeader.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json(leaders);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


const createTourLeaderRequest = async (req, res) => {
  try {
    console.log('📥 دریافت درخواست تورلیدری:', req.body);
    console.log('👤 کاربر:', req.user.id);

    const existing = await TourLeader.findOne({
      where: {
        userId: req.user.id
      }
    });

    if (existing) {
      return res.status(400).json({
        message: 'قبلاً درخواست داده‌اید'
      });
    }

    const leader = await TourLeader.create({
      userId: req.user.id,
      fullName: req.body.fullName || req.user.fullName,
      email: req.body.email || req.user.email,
      phone: req.body.phone || req.user.phone || '',
      age: req.body.age,
      specialty: req.body.specialty || 'عمومی',
      priceType: req.body.priceType || 'negotiable',
      price: req.body.price || null,
      bio: req.body.bio || '',
      status: 'pending',
      isApproved: false,
      currentStatus: 'available'
    });

    console.log('✅ تورلیدر ثبت شد:', leader.id);

    res.status(201).json(leader);

  } catch (error) {
    console.error('❌ خطا در ثبت تورلیدر:', error);

    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
};


const approveTourLeader = async (req, res) => {
  try {
    const leader = await TourLeader.findByPk(req.params.id);

    if (!leader) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    leader.status = 'approved';
    leader.isApproved = true;
    leader.currentStatus = 'available';

    await leader.save();

    if (leader.userId) {
      await User.update(
        {
          role: 'leader'
        },
        {
          where: {
            id: leader.userId
          }
        }
      );
    }

    res.json(leader);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const rejectTourLeader = async (req, res) => {
  try {
    const leader = await TourLeader.findByPk(req.params.id);

    if (!leader) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    leader.status = 'rejected';
    leader.isApproved = false;

    await leader.save();

    res.json(leader);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const deleteTourLeader = async (req, res) => {
  try {
    const leader = await TourLeader.findByPk(req.params.id);

    if (!leader) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    await leader.destroy();

    res.json({
      message: 'Deleted'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const updateTourLeaderStatus = async (req, res) => {
  try {
    const leader = await TourLeader.findByPk(req.params.id);

    if (!leader) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    const { currentStatus } = req.body;

    if (currentStatus) {
      leader.currentStatus = currentStatus;
    }

    await leader.save();

    res.json(leader);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const checkTourLeaderStatus = async (req, res) => {
  try {
    const leader = await TourLeader.findOne({
      where: {
        userId: req.user.id
      }
    });

    if (!leader) {
      return res.json({
        status: 'none',
        isApproved: false
      });
    }

    res.json({
      status: leader.status,
      isApproved: leader.isApproved,
      leader
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// هتل‌ها
// ============================================================

const normalizeHotelAmenities = (amenities) => {
  if (Array.isArray(amenities)) {
    return JSON.stringify(amenities);
  }

  if (typeof amenities === 'string') {
    try {
      const parsed = JSON.parse(amenities);

      if (Array.isArray(parsed)) {
        return JSON.stringify(parsed);
      }
    } catch (error) {
      return JSON.stringify(
        amenities
          .split(',')
          .map(item => item.trim())
          .filter(Boolean)
      );
    }
  }

  return JSON.stringify([]);
};


const parseHotelAmenities = (amenities) => {
  if (Array.isArray(amenities)) {
    return amenities;
  }

  if (typeof amenities === 'string') {
    try {
      const parsed = JSON.parse(amenities);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {
      return amenities
        .split(',')
        .map(item => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};


const getHotels = async (req, res) => {
  try {
    const hotels = await Hotel.findAll({
      order: [['createdAt', 'DESC']]
    });

    const result = hotels.map(hotel => {
      const data = hotel.toJSON();

      data.amenities = parseHotelAmenities(data.amenities);

      return data;
    });

    res.status(200).json(result);

  } catch (error) {
    console.error('❌ getHotels error:', error);

    res.status(500).json({
      message: error.message || 'خطا در دریافت هتل‌ها'
    });
  }
};


const createHotel = async (req, res) => {
  try {
    const {
      name,
      city,
      price,
      stars,
      amenities,
      status,
      description,
      isPublished
    } = req.body;

    if (!name || !city) {
      return res.status(400).json({
        message: 'نام هتل و شهر الزامی است'
      });
    }

    const hotel = await Hotel.create({
      name: name.trim(),
      city: city.trim(),
      price: Number(price) || 0,
      stars: Number(stars) || 3,
      amenities: normalizeHotelAmenities(amenities),
      status: status || 'active',
      description: description || '',
      isPublished: typeof isPublished === 'boolean'
        ? isPublished
        : true
    });

    const result = hotel.toJSON();

    result.amenities = parseHotelAmenities(result.amenities);

    res.status(201).json(result);

  } catch (error) {
    console.error('❌ createHotel error:', error);

    res.status(500).json({
      message: error.message || 'خطا در ثبت هتل'
    });
  }
};


const updateHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findByPk(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        message: 'هتل موردنظر پیدا نشد'
      });
    }

    const {
      name,
      city,
      price,
      stars,
      amenities,
      status,
      description,
      isPublished
    } = req.body;

    const updateData = {};

    if (name !== undefined) {
      updateData.name = String(name).trim();
    }

    if (city !== undefined) {
      updateData.city = String(city).trim();
    }

    if (price !== undefined) {
      updateData.price = Number(price) || 0;
    }

    if (stars !== undefined) {
      updateData.stars = Number(stars) || 3;
    }

    if (amenities !== undefined) {
      updateData.amenities = normalizeHotelAmenities(amenities);
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (isPublished !== undefined) {
      updateData.isPublished = Boolean(isPublished);
    }

    await hotel.update(updateData);

    const result = hotel.toJSON();

    result.amenities = parseHotelAmenities(result.amenities);

    res.status(200).json(result);

  } catch (error) {
    console.error('❌ updateHotel error:', error);

    res.status(500).json({
      message: error.message || 'خطا در ویرایش هتل'
    });
  }
};


const deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findByPk(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        message: 'هتل موردنظر پیدا نشد'
      });
    }

    await hotel.destroy();

    res.status(200).json({
      message: 'هتل با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('❌ deleteHotel error:', error);

    res.status(500).json({
      message: error.message || 'خطا در حذف هتل'
    });
  }
};


// ============================================================
// بیمه‌ها
// ============================================================

const getInsurances = async (req, res) => {
  try {
    const insurances = await Insurance.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(insurances);

  } catch (error) {
    console.error('❌ getInsurances error:', error);

    res.status(500).json({
      message: error.message || 'خطا در دریافت بیمه‌ها'
    });
  }
};


const createInsurance = async (req, res) => {
  try {
    const {
      name,
      company,
      coverageType,
      coverageLevel,
      price,
      franchise,
      duration,
      region,
      description,
      status
    } = req.body;

    if (
      !name ||
      !company ||
      !coverageType ||
      !coverageLevel
    ) {
      return res.status(400).json({
        message: 'نام بیمه، شرکت بیمه‌گر، نوع پوشش و سطح پوشش الزامی است'
      });
    }

    const insurance = await Insurance.create({
      name: String(name).trim(),
      company: String(company).trim(),
      coverageType,
      coverageLevel,
      price: Number(price) || 0,
      franchise: Number(franchise) || 0,
      duration: Number(duration) || 0,
      region: region || 'both',
      description: description || '',
      status: status || 'draft'
    });

    console.log('✅ بیمه با موفقیت ثبت شد:', insurance.id);

    res.status(201).json({
      message: 'بیمه با موفقیت ثبت شد',
      insurance
    });

  } catch (error) {
    console.error('❌ createInsurance error:', error);

    res.status(500).json({
      message: error.message || 'خطا در ثبت بیمه'
    });
  }
};


const updateInsurance = async (req, res) => {
  try {
    const insurance = await Insurance.findByPk(req.params.id);

    if (!insurance) {
      return res.status(404).json({
        message: 'بیمه موردنظر پیدا نشد'
      });
    }

    const {
      name,
      company,
      coverageType,
      coverageLevel,
      price,
      franchise,
      duration,
      region,
      description,
      status
    } = req.body;

    const updateData = {};

    if (name !== undefined) {
      updateData.name = String(name).trim();
    }

    if (company !== undefined) {
      updateData.company = String(company).trim();
    }

    if (coverageType !== undefined) {
      updateData.coverageType = coverageType;
    }

    if (coverageLevel !== undefined) {
      updateData.coverageLevel = coverageLevel;
    }

    if (price !== undefined) {
      updateData.price = Number(price) || 0;
    }

    if (franchise !== undefined) {
      updateData.franchise = Number(franchise) || 0;
    }

    if (duration !== undefined) {
      updateData.duration = Number(duration) || 0;
    }

    if (region !== undefined) {
      updateData.region = region;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    await insurance.update(updateData);

    res.status(200).json({
      message: 'بیمه با موفقیت به‌روزرسانی شد',
      insurance
    });

  } catch (error) {
    console.error('❌ updateInsurance error:', error);

    res.status(500).json({
      message: error.message || 'خطا در ویرایش بیمه'
    });
  }
};


const deleteInsurance = async (req, res) => {
  try {
    const insurance = await Insurance.findByPk(req.params.id);

    if (!insurance) {
      return res.status(404).json({
        message: 'بیمه موردنظر پیدا نشد'
      });
    }

    await insurance.destroy();

    res.status(200).json({
      message: 'بیمه با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('❌ deleteInsurance error:', error);

    res.status(500).json({
      message: error.message || 'خطا در حذف بیمه'
    });
  }
};


const updateInsuranceStatus = async (req, res) => {
  try {
    const insurance = await Insurance.findByPk(req.params.id);

    if (!insurance) {
      return res.status(404).json({
        message: 'بیمه موردنظر پیدا نشد'
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      'draft',
      'published'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'وضعیت بیمه نامعتبر است'
      });
    }

    insurance.status = status;

    await insurance.save();

    res.status(200).json({
      message:
        status === 'published'
          ? 'بیمه منتشر شد'
          : 'بیمه به پیش‌نویس تغییر کرد',
      insurance
    });

  } catch (error) {
    console.error('❌ updateInsuranceStatus error:', error);

    res.status(500).json({
      message: error.message || 'خطا در تغییر وضعیت بیمه'
    });
  }
};


const publishInsurances = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        message: 'هیچ بیمه‌ای انتخاب نشده است'
      });
    }

    await Insurance.update(
      {
        status: 'published'
      },
      {
        where: {
          id: {
            [Op.in]: ids
          }
        }
      }
    );

    res.status(200).json({
      message: 'بیمه‌های انتخاب‌شده منتشر شدند',
      count: ids.length
    });

  } catch (error) {
    console.error('❌ publishInsurances error:', error);

    res.status(500).json({
      message: error.message || 'خطا در انتشار بیمه‌ها'
    });
  }
};


// ============================================================
// راننده‌ها
// ============================================================

const getDrivers = async (req, res) => {
  try {
    const drivers = await Driver.findAll({
      order: [['createdAt', 'DESC']]
    });

    console.log('========== ADMIN DRIVERS ==========');
    console.log('تعداد رانندگان:', drivers.length);

    console.log(
      drivers.map(driver => ({
        id: driver.id,
        userId: driver.userId,
        fullName: driver.fullName,
        status: driver.status,
        isApproved: driver.isApproved,
        carModel: driver.carModel,
        carYear: driver.carYear,
        plateNumber: driver.plateNumber
      }))
    );

    console.log('===================================');

    res.status(200).json(drivers);

  } catch (error) {
    console.error('❌ getDrivers error:', error);

    res.status(500).json({
      message: error.message || 'خطا در دریافت درخواست‌های رانندگان'
    });
  }
};


const createDriverRequest = async (req, res) => {
  try {
    const existing = await Driver.findOne({
      where: {
        userId: req.user.id
      }
    });

    if (existing) {
      return res.status(400).json({
        message: 'قبلاً درخواست داده‌اید'
      });
    }

    const driver = await Driver.create({
      userId: req.user.id,
      fullName: req.body.name || req.user.fullName,
      email: req.body.email || req.user.email,
      phone: req.body.phone || req.user.phone || '',
      carModel: req.body.carModel,
      carYear: req.body.year || req.body.carYear,
      plateNumber: req.body.plate || req.body.plateNumber,
      serviceType: req.body.serviceType || 'both',
      rentType: req.body.rentType || 'passenger',
      baseCity: req.body.base || req.body.baseCity,
      notes: req.body.notes,
      status: 'pending',
      isApproved: false,
      currentStatus: 'waiting'
    });

    res.status(201).json(driver);

  } catch (error) {
    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
};


const approveDriver = async (req, res) => {
  try {
    const driver = await Driver.findByPk(req.params.id);

    if (!driver) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    driver.status = 'approved';
    driver.isApproved = true;
    driver.currentStatus = 'waiting';

    await driver.save();

    if (driver.userId) {
      await User.update(
        {
          role: 'driver'
        },
        {
          where: {
            id: driver.userId
          }
        }
      );
    }

    res.json(driver);

  } catch (error) {
    console.error('approveDriver error:', error);

    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
};


const rejectDriver = async (req, res) => {
  try {
    const driver = await Driver.findByPk(req.params.id);

    if (!driver) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    driver.status = 'rejected';
    driver.isApproved = false;

    await driver.save();

    res.json(driver);

  } catch (error) {
    console.error('rejectDriver error:', error);

    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
};


const checkDriverStatus = async (req, res) => {
  try {
    const driver = await Driver.findOne({
      where: {
        userId: req.user.id
      }
    });

    if (!driver) {
      return res.json({
        status: 'none',
        isApproved: false
      });
    }

    res.json({
      status: driver.status,
      isApproved: driver.isApproved,
      driver
    });

  } catch (error) {
    console.error('checkDriverStatus error:', error);

    res.status(500).json({
      message: error.message || 'Server error'
    });
  }
};


// ============================================================
// درخواست‌های تورلیدری
// ============================================================

const getLeaderRequests = async (req, res) => {
  try {
    const leaders = await TourLeader.findAll({
      where: {
        status: 'pending'
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(leaders);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


const getApprovedLeaders = async (req, res) => {
  try {
    const leaders = await TourLeader.findAll({
      where: {
        isApproved: true
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(leaders);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


const approveLeaderRequest = async (req, res) => {
  try {
    const leader = await TourLeader.findByPk(req.params.id);

    if (!leader) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    leader.status = 'approved';
    leader.isApproved = true;
    leader.currentStatus = 'available';

    await leader.save();

    if (leader.userId) {
      await User.update(
        {
          role: 'leader'
        },
        {
          where: {
            id: leader.userId
          }
        }
      );
    }

    res.json(leader);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


const rejectLeaderRequest = async (req, res) => {
  try {
    const leader = await TourLeader.findByPk(req.params.id);

    if (!leader) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    leader.status = 'rejected';
    leader.isApproved = false;

    await leader.save();

    res.json(leader);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// تورهای گروهی لیدرها
// ============================================================

const getLeaderGroupTours = async (req, res) => {
  try {
    const tours = await Tour.findAll({
      where: {
        tourType: 'leader-group'
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(tours);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// رزروهای در انتظار
// ============================================================

const getPendingBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: {
        status: 'pending'
      },
      include: [
        {
          model: Tour,
          attributes: ['id', 'title']
        },
        {
          model: User,
          attributes: ['id', 'fullName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(bookings);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


const approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    booking.status = 'confirmed';

    await booking.save();

    res.json(booking);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


const rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    booking.status = 'cancelled';

    await booking.save();

    const tour = await Tour.findByPk(booking.tourId);

    if (tour) {
      tour.availableSeats += booking.numberOfPeople;

      await tour.save();
    }

    res.json(booking);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// وسایل نقلیه
// ============================================================

const getTransports = async (req, res) => {
  try {
    const where = {};

    if (req.query.type) {
      where.type = req.query.type;
    }

    if (req.query.status) {
      where.status = req.query.status;
    }

    res.json(
      await Transport.findAll({
        where,
        order: [['createdAt', 'DESC']]
      })
    );

  } catch (error) {
    console.error('getTransports error:', error);

    res.status(500).json({
      message: error.message || 'خطا در دریافت وسایل نقلیه'
    });
  }
};


const createTransport = async (req, res) => {
  try {
    res.status(201).json(
      await Transport.create(req.body)
    );

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


const updateTransport = async (req, res) => {
  try {
    const transport = await Transport.findByPk(req.params.id);

    if (!transport) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    await transport.update(req.body);

    res.json(transport);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const deleteTransport = async (req, res) => {
  try {
    const transport = await Transport.findByPk(req.params.id);

    if (!transport) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    await transport.destroy();

    res.json({
      message: 'Deleted'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const publishTransports = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids?.length) {
      return res.status(400).json({
        message: 'هیچ موردی انتخاب نشده'
      });
    }

    await Transport.update(
      {
        isPublished: true,
        status: 'published'
      },
      {
        where: {
          id: {
            [Op.in]: ids
          }
        }
      }
    );

    res.json({
      message: 'Published',
      count: ids.length
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// رزروها
// ============================================================

const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        {
          model: Tour,
          attributes: ['id', 'title']
        },
        {
          model: User,
          attributes: ['id', 'fullName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(bookings);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: 'Not found'
      });
    }

    const {
      status,
      paymentStatus
    } = req.body;

    if (status) {
      booking.status = status;
    }

    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
    }

    await booking.save();

    res.json(booking);

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
};


// ============================================================
// Export
// ============================================================

module.exports = {
  // داشبورد
  getDashboardStats,

  // کاربران
  getUsers,
  updateUser,

  // تورها
  getTours,
  getTourById,
  createTour,
  updateTour,
  deleteTour,
  updateTourStatus,

  // تورلیدرها
  getTourLeaders,
  createTourLeaderRequest,
  approveTourLeader,
  rejectTourLeader,
  deleteTourLeader,
  updateTourLeaderStatus,
  checkTourLeaderStatus,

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
  createDriverRequest,
  approveDriver,
  rejectDriver,
  checkDriverStatus,

  // وسایل نقلیه
  getTransports,
  createTransport,
  updateTransport,
  deleteTransport,
  publishTransports,

  // رزروها
  getBookings,
  updateBookingStatus,

  // درخواست‌های لیدر
  getLeaderRequests,
  getApprovedLeaders,
  approveLeaderRequest,
  rejectLeaderRequest,

  // تورهای گروهی
  getLeaderGroupTours,

  // رزروهای در انتظار
  getPendingBookings,
  approveBooking,
  rejectBooking
};