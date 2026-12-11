const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createDriverRequest,
  checkDriverStatus
} = require('../controllers/adminController');

const router = express.Router();
router.use(protect);

router.post('/request', createDriverRequest);
router.get('/status', checkDriverStatus);

module.exports = router;