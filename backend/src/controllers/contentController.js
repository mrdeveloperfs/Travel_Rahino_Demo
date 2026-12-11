const SiteContent = require('../models/SiteContent');
const Review = require('../models/Review');

const safeTypes = new Set(['slide', 'destination']);

function normalizeContentBody(body, type) {
  return {
    type,
    title: String(body.title || '').trim(),
    subtitle: body.subtitle ? String(body.subtitle).trim() : null,
    image: String(body.image || '').trim(),
    buttonText: body.buttonText ? String(body.buttonText).trim() : null,
    buttonLink: body.buttonLink ? String(body.buttonLink).trim() : null,
    itemCountLabel: body.itemCountLabel ? String(body.itemCountLabel).trim() : null,
    size: body.size === 'large' ? 'large' : 'normal',
    displayOrder: Math.max(0, Number.parseInt(body.displayOrder, 10) || 0),
    isActive: body.isActive === undefined ? true : String(body.isActive) !== 'false'
  };
}

exports.getPublicContent = async (req, res) => {
  try {
    const type = req.params.type;
    if (!safeTypes.has(type)) return res.status(400).json({ message: 'نوع محتوا معتبر نیست.' });
    const items = await SiteContent.findAll({ where: { type, isActive: true }, order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']] });
    res.json(items);
  } catch (error) {
    console.error('getPublicContent:', error);
    res.status(500).json({ message: 'خطا در دریافت محتوای صفحه اصلی.' });
  }
};

exports.getPublicReviews = async (_req, res) => {
  try {
    const reviews = await Review.findAll({ where: { status: 'approved' }, order: [['createdAt', 'DESC']], limit: 20 });
    res.json(reviews);
  } catch (error) {
    console.error('getPublicReviews:', error);
    res.status(500).json({ message: 'خطا در دریافت نظرات.' });
  }
};

exports.getAdminContent = async (req, res) => {
  try {
    const type = req.params.type;
    if (!safeTypes.has(type)) return res.status(400).json({ message: 'نوع محتوا معتبر نیست.' });
    res.json(await SiteContent.findAll({ where: { type }, order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']] }));
  } catch (error) {
    console.error('getAdminContent:', error);
    res.status(500).json({ message: 'خطا در دریافت محتوا.' });
  }
};

exports.createContent = async (req, res) => {
  try {
    const type = req.params.type;
    if (!safeTypes.has(type)) return res.status(400).json({ message: 'نوع محتوا معتبر نیست.' });
    const data = normalizeContentBody(req.body, type);
    if (!data.title || !data.image) return res.status(400).json({ message: 'عنوان و تصویر الزامی است.' });
    const item = await SiteContent.create(data);
    res.status(201).json(item);
  } catch (error) {
    console.error('createContent:', error);
    res.status(500).json({ message: 'ذخیره محتوا انجام نشد.' });
  }
};

exports.updateContent = async (req, res) => {
  try {
    const type = req.params.type;
    if (!safeTypes.has(type)) return res.status(400).json({ message: 'نوع محتوا معتبر نیست.' });
    const item = await SiteContent.findOne({ where: { id: req.params.id, type } });
    if (!item) return res.status(404).json({ message: 'محتوا پیدا نشد.' });
    const data = normalizeContentBody({ ...item.toJSON(), ...req.body }, type);
    if (!data.title || !data.image) return res.status(400).json({ message: 'عنوان و تصویر الزامی است.' });
    await item.update(data);
    res.json(item);
  } catch (error) {
    console.error('updateContent:', error);
    res.status(500).json({ message: 'ویرایش محتوا انجام نشد.' });
  }
};

exports.deleteContent = async (req, res) => {
  try {
    const item = await SiteContent.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'محتوا پیدا نشد.' });
    await item.destroy();
    res.json({ message: 'محتوا حذف شد.' });
  } catch (error) {
    console.error('deleteContent:', error);
    res.status(500).json({ message: 'حذف محتوا انجام نشد.' });
  }
};

exports.createReview = async (req, res) => {
  try {
    if (req.user.role !== 'user' || req.user.status !== 'approved') return res.status(403).json({ message: 'ثبت نظر فقط برای مسافران تأییدشده فعال است.' });
    const text = String(req.body.text || '').trim();
    const rating = Number.parseInt(req.body.rating, 10);
    if (text.length < 8 || text.length > 2000) return res.status(400).json({ message: 'متن نظر باید بین ۸ تا ۲۰۰۰ نویسه باشد.' });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: 'امتیاز باید بین ۱ تا ۵ باشد.' });
    const existingPending = await Review.findOne({ where: { userId: req.user.id, status: 'pending' } });
    if (existingPending) return res.status(409).json({ message: 'یک نظر شما در انتظار تأیید است؛ پس از بررسی مدیر می‌توانید نظر دیگری ثبت کنید.' });
    const review = await Review.create({
      userId: req.user.id,
      name: req.user.fullName,
      city: String(req.body.city || '').trim() || null,
      avatar: req.user.avatar || null,
      rating,
      text,
      status: 'pending'
    });
    res.status(201).json({ message: 'نظر شما ثبت شد و پس از تأیید مدیر در صفحه اصلی نمایش داده می‌شود.', review });
  } catch (error) {
    console.error('createReview:', error);
    res.status(500).json({ message: 'ثبت نظر انجام نشد.' });
  }
};

exports.getMyReviews = async (req, res) => {
  try {
    res.json(await Review.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']] }));
  } catch (error) {
    console.error('getMyReviews:', error);
    res.status(500).json({ message: 'خطا در دریافت نظرات شما.' });
  }
};

exports.getAdminReviews = async (_req, res) => {
  try { res.json(await Review.findAll({ order: [['createdAt', 'DESC']] })); }
  catch (error) { console.error('getAdminReviews:', error); res.status(500).json({ message: 'خطا در دریافت نظرات.' }); }
};

exports.updateReviewStatus = async (req, res) => {
  try {
    const status = String(req.body.status || '');
    if (!['pending', 'approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'وضعیت نامعتبر است.' });
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ message: 'نظر پیدا نشد.' });
    await review.update({ status });
    res.json(review);
  } catch (error) { console.error('updateReviewStatus:', error); res.status(500).json({ message: 'تغییر وضعیت نظر انجام نشد.' }); }
};

exports.createAdminReview = async (req, res) => {
  try {
    const rating = Number.parseInt(req.body.rating, 10);
    const text = String(req.body.text || '').trim();
    const name = String(req.body.name || '').trim();
    if (!name || text.length < 8 || !Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: 'نام، متن معتبر و امتیاز ۱ تا ۵ الزامی است.' });
    const review = await Review.create({ userId: req.user.id, name, city: String(req.body.city || '').trim() || null, avatar: req.body.avatar || null, rating, text, status: 'approved' });
    res.status(201).json(review);
  } catch (error) { console.error('createAdminReview:', error); res.status(500).json({ message: 'ثبت نظر انجام نشد.' }); }
};

exports.updateAdminReview = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ message: 'نظر پیدا نشد.' });
    const rating = Number.parseInt(req.body.rating, 10);
    const text = String(req.body.text || '').trim();
    const name = String(req.body.name || '').trim();
    if (!name || text.length < 8 || !Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: 'نام، متن معتبر و امتیاز ۱ تا ۵ الزامی است.' });
    await review.update({ name, city: String(req.body.city || '').trim() || null, avatar: req.body.avatar || null, rating, text });
    res.json(review);
  } catch (error) { console.error('updateAdminReview:', error); res.status(500).json({ message: 'ویرایش نظر انجام نشد.' }); }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ message: 'نظر پیدا نشد.' });
    await review.destroy();
    res.json({ message: 'نظر حذف شد.' });
  } catch (error) { console.error('deleteReview:', error); res.status(500).json({ message: 'حذف نظر انجام نشد.' }); }
};
