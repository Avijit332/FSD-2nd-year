const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { ApiError } = require('../utils/apiHelpers');

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// Ensure upload directory exists at startup
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const safeUserId = req.user?._id ? String(req.user._id) : 'anon';
    const randomSuffix = crypto.randomBytes(6).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase() === '.pdf' ? '.pdf' : '.pdf';
    cb(null, `resume-${safeUserId}-${Date.now()}-${randomSuffix}${ext}`);
  },
});

function pdfFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isPdfMime = file.mimetype === 'application/pdf';
  const isPdfExt = ext === '.pdf';

  if (!isPdfMime || !isPdfExt) {
    return cb(new ApiError(400, 'Only PDF files (.pdf) are allowed for resume uploads.'));
  }
  cb(null, true);
}

const uploadResume = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: {
    fileSize: MAX_RESUME_SIZE_BYTES,
  },
});

module.exports = {
  uploadResume,
  uploadsDir,
  MAX_RESUME_SIZE_BYTES,
};
