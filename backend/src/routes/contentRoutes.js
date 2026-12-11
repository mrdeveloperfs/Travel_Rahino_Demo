const express = require('express');
const { protect, admin } = require('../middleware/authMiddleware');
const { uploadContentImage } = require('../middleware/uploadMiddleware');
const content = require('../controllers/contentController');

const router = express.Router();
router.get('/:type(slides|destinations)', (req, res, next) => {
  req.params.type = req.params.type === 'slides' ? 'slide' : 'destination';
  next();
}, content.getPublicContent);
router.get('/reviews', content.getPublicReviews);
router.post('/reviews', protect, content.createReview);
router.get('/my/reviews', protect, content.getMyReviews);

const adminRouter = express.Router();
adminRouter.use(protect, admin);
adminRouter.get('/:type(slides|destinations)', (req, res, next) => {
  req.params.type = req.params.type === 'slides' ? 'slide' : 'destination';
  next();
}, content.getAdminContent);
adminRouter.post('/:type(slides|destinations)', uploadContentImage, (req, res, next) => {
  req.params.type = req.params.type === 'slides' ? 'slide' : 'destination';
  next();
}, content.createContent);
adminRouter.put('/:type(slides|destinations)/:id', uploadContentImage, (req, res, next) => {
  req.params.type = req.params.type === 'slides' ? 'slide' : 'destination';
  next();
}, content.updateContent);
adminRouter.delete('/:type(slides|destinations)/:id', content.deleteContent);
adminRouter.get('/reviews', content.getAdminReviews);
adminRouter.post('/reviews', content.createAdminReview);
adminRouter.put('/reviews/:id', content.updateAdminReview);
adminRouter.patch('/reviews/:id/status', content.updateReviewStatus);
adminRouter.delete('/reviews/:id', content.deleteReview);

module.exports = { publicRouter: router, adminRouter };
