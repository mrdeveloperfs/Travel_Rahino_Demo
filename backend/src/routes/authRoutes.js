const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
//const { register, login, getMe, updateProfile } = require('../controllers/authController.js');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  login
);

router.post('/check-duplicate', async (req, res) => {
  const { email, phone } = req.body;
  try {
    const User = require('../models/User');
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ field: 'email', message: 'ایمیل تکراری است' });
    }
    const existingPhone = await User.findOne({ where: { phone } });
    if (existingPhone) {
      return res.status(400).json({ field: 'phone', message: 'شماره تماس تکراری است' });
    }
    res.json({ message: 'تکراری نیست' });
  } catch (error) {
    res.status(500).json({ message: 'خطا در بررسی تکراری' });
  }
});

router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;