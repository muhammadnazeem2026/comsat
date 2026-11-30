const multer = require('multer');
const path = require('path');
const fs = require('fs');

function createUpload(folder, allowedExtensions, maxBytes = 10 * 1024 * 1024) {
  const destination = path.join(process.cwd(), 'uploads', folder);
  fs.mkdirSync(destination, { recursive: true });
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destination),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
  });
  return multer({
    storage,
    limits: { fileSize: maxBytes },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!allowedExtensions.includes(ext)) return cb(new Error(`Unsupported file type. Allowed: ${allowedExtensions.join(', ')}`));
      cb(null, true);
    }
  });
}
module.exports = createUpload;
