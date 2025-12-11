// middleware/upload.js
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = crypto.randomBytes(16).toString('hex');
    cb(null, `${name}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  console.log('📄 Имя файла:', file.originalname);
  console.log('📦 MIME-type (от клиента):', file.mimetype);
  console.log('🔍 Расширение:', path.extname(file.originalname));

  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Только PDF разрешены'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10 МБ максимум
});

module.exports = upload;