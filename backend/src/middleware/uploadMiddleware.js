const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const uploadRoot = path.join(__dirname, '../../uploads');
const profileDir = path.join(uploadRoot, 'profiles');
const tourDir = path.join(uploadRoot, 'tours');
const contentDir = path.join(uploadRoot, 'content');

for (const directory of [profileDir, tourDir, contentDir]) {
  fs.mkdirSync(directory, { recursive: true });
}

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

function createUploader(destination, publicFolder) {
  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, destination),
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname || '').toLowerCase();
      callback(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${extension}`);
    }
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => {
      const extension = path.extname(file.originalname || '').toLowerCase();
      if (!allowedMimeTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
        return callback(new Error('فرمت تصویر باید JPG، PNG، WEBP یا GIF باشد.'));
      }
      callback(null, true);
    }
  }).single(publicFolder === 'profiles' ? 'avatar' : 'image');
}

const uploadProfilePhoto = createUploader(profileDir, 'profiles');
const uploadTourImage = createUploader(tourDir, 'tours');
const uploadContentImage = createUploader(contentDir, 'content');

function handleUpload(upload, publicFolder, fieldName) {
  return (req, res, next) => {
    upload(req, res, (error) => {
      if (error) {
        if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
        const message = error.code === 'LIMIT_FILE_SIZE'
          ? 'حجم تصویر نباید بیشتر از ۵ مگابایت باشد.'
          : error.message || 'آپلود تصویر ناموفق بود.';
        return res.status(400).json({ message });
      }

      // Multer fields arrive as strings. Restore JSON arrays used by the existing Tour model.
      for (const key of ['hotelId', 'transportId', 'insuranceId', 'cancellationDeadline']) {
        if (req.body[key] === '') req.body[key] = null;
      }

      for (const key of ['leaders', 'customizableItems', 'gallery']) {
        if (typeof req.body[key] === 'string') {
          try {
            const parsed = JSON.parse(req.body[key]);
            if (Array.isArray(parsed)) req.body[key] = parsed;
          } catch (_error) {
            // Leave non-JSON values untouched; normal validation handles them downstream.
          }
        }
      }

      if (req.file) req.body[fieldName] = `/uploads/${publicFolder}/${req.file.filename}`;
      next();
    });
  };
}

module.exports = {
  uploadProfilePhoto: handleUpload(uploadProfilePhoto, 'profiles', 'avatar'),
  uploadTourImage: handleUpload(uploadTourImage, 'tours', 'image'),
  uploadContentImage: handleUpload(uploadContentImage, 'content', 'image')
};
