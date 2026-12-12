import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { config } from '../config';

// Ensure upload directory exists (uses /tmp/uploads on Vercel serverless)
try {
  if (!fs.existsSync(config.storage.uploadDir)) {
    fs.mkdirSync(config.storage.uploadDir, { recursive: true });
  }
} catch {
  // Ignore read-only filesystem error during initialization if unused
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, config.storage.uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `med-${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const allowedMimes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/dicom',
  'image/tiff',
];

export const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max (for high resolution medical imaging/DICOM)
  },
  fileFilter: (_req, file, cb) => {
    if (allowedMimes.includes(file.mimetype) || file.originalname.endsWith('.dcm')) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido. Solo se admiten JPG, PNG, WEBP, PDF y DICOM (.dcm).'));
    }
  },
});
