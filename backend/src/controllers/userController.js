const User = require('../models/User');
const CustomTour = require('../models/CustomTour');
const TourLeader = require('../models/TourLeader');
const Driver = require('../models/Driver');
const Tour = require('../models/Tour');

// @desc    Get user profile
// @route   GET /api/user/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'خطا در دریافت پروفایل' });
  }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
const updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'کاربر پیدا نشد' });
    user.fullName = req.body.fullName || user.fullName;
    user.phone = req.body.phone ?? user.phone;
    // مسیر avatar فقط از فایل اعتبارسنجی‌شده آپلودشده پذیرفته می‌شود.
    if (req.file && req.body.avatar) user.avatar = req.body.avatar;
    await user.save();
    
    res.json({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      status: user.status
    });
  } catch (error) {
    res.status(500).json({ message: 'خطا در بروزرسانی پروفایل' });
  }
};

// ============ Custom Tours ============

// @desc    Create custom tour
// @route   POST /api/user/custom-tours
const createCustomTour = async (req, res) => {
  try {
    const { origin, destination, startDate, endDate, hotelId, transportId, insuranceId } = req.body;
    
    const customTour = await CustomTour.create({
      userId: req.user.id,
      origin,
      destination,
      startDate,
      endDate,
      hotelId: hotelId || null,
      transportId: transportId || null,
      insuranceId: insuranceId || null,
      status: 'pending'
    });
    
    res.status(201).json(customTour);
  } catch (error) {
    res.status(500).json({ message: 'خطا در ثبت تور دلخواه' });
  }
};

// @desc    Get user custom tours
// @route   GET /api/user/custom-tours
const getCustomTours = async (req, res) => {
  try {
    const tours = await CustomTour.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(tours);
  } catch (error) {
    res.status(500).json({ message: 'خطا در دریافت تورهای دلخواه' });
  }
};

// ============ Leader Tours ============

// @desc    Create leader group tour
// @route   POST /api/user/leader-tours
const createLeaderTour = async (req, res) => {
  try {
    // بررسی تایید تورلیدر
    const leader = await TourLeader.findOne({
      where: { userId: req.user.id, isApproved: true }
    });
    
    if (!leader) {
      return res.status(403).json({ message: 'تورلیدر تایید نشده است' });
    }
    
    const { origin, destination, category, price, minCapacity, maxCapacity, startDate, endDate, description } = req.body;
    
    const tour = await Tour.create({
      title: `تور ${category} - ${origin} - ${destination}`,
      slug: `leader-${Date.now()}`,
      origin,
      destination,
      category,
      price,
      minCapacity: minCapacity || 5,
      maxCapacity: maxCapacity || 20,
      availableSeats: maxCapacity || 20,
      startDate,
      endDate,
      description: description || '',
      tourType: 'leader-group',
      status: 'draft',
      leaders: [leader.id],
      image: req.file && req.body.image ? req.body.image : 'default-tour.jpg'
    });
    
    res.status(201).json(tour);
  } catch (error) {
    res.status(500).json({ message: 'خطا در ایجاد تور گروهی' });
  }
};

// @desc    Get leader tours
// @route   GET /api/user/leader-tours
const getLeaderTours = async (req, res) => {
  try {
    const leader = await TourLeader.findOne({ where: { userId: req.user.id } });
    if (!leader) return res.json([]);
    
    const tours = await Tour.findAll({
      where: { tourType: 'leader-group' },
      order: [['createdAt', 'DESC']]
    });
    
    // فیلتر تورهایی که این لیدر در آن‌هاست
    const filtered = tours.filter(t => 
      t.leaders && t.leaders.includes(leader.id)
    );
    
    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: 'خطا در دریافت تورهای گروهی' });
  }
};

// ============ Driver Services ============

// @desc    Create driver service request
// @route   POST /api/user/driver-services
const createDriverService = async (req, res) => {
  try {
    const { name, carModel, year, plate, serviceType, rentType, base, notes } = req.body;
    
    const existing = await Driver.findOne({ where: { userId: req.user.id } });
    if (existing) {
      return res.status(400).json({ message: 'قبلاً درخواست داده‌اید' });
    }
    
    const driver = await Driver.create({
      userId: req.user.id,
      fullName: name || req.user.fullName,
      email: req.user.email,
      phone: req.user.phone,
      carModel,
      carYear: year,
      plateNumber: plate,
      serviceType,
      rentType,
      baseCity: base,
      notes,
      status: 'pending',
      isApproved: false
    });
    
    res.status(201).json(driver);
  } catch (error) {
    res.status(500).json({ message: 'خطا در ثبت درخواست' });
  }
};

// @desc    Get driver services
// @route   GET /api/user/driver-services
const getDriverServices = async (req, res) => {
  try {
    const services = await Driver.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'خطا در دریافت درخواست‌ها' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  createCustomTour,
  getCustomTours,
  createLeaderTour,
  getLeaderTours,
  createDriverService,
  getDriverServices
};