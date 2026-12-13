import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import AboutConfig from '../models/AboutConfig.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.png');
    cb(null, `about-${Date.now()}${ext}`);
  },
});

const upload = multer({ storage });

// PUBLIC: GET /api/about
router.get('/', async (_req, res) => {
  try {
    let about = await AboutConfig.findOne({ key: 'main_about' }).lean();
    if (!about) {
      about = (await AboutConfig.create({ key: 'main_about' })).toObject();
    }
    return res.status(200).json({ success: true, about });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// UPLOAD IMAGE: POST /api/about/upload
router.post('/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    return res.status(200).json({ success: true, imageUrl });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// SAVE ABOUT CONTENT: PUT /api/about & POST /api/about
const saveAbout = async (req, res) => {
  try {
    const body = req.body || {};
    const updateData = { key: 'main_about' };

    const allowedFields = [
      'badgeText',
      'brandTitle',
      'brandHighlight',
      'brandTagline',
      'heroImage',
      'heroBadgeNumber',
      'heroBadgeLabel',
      'descriptionPrimary',
      'descriptionSecondary',
      'missionTitle',
      'missionText',
      'visionTitle',
      'visionText',
      'ctaTitle',
      'ctaSubtitle',
      'features',
      'stats',
      'pillars',
      'testimonials',
    ];

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updateData[key] = body[key];
      }
    }

    const about = await AboutConfig.findOneAndUpdate(
      { key: 'main_about' },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({ success: true, about });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

router.put('/', saveAbout);
router.post('/', saveAbout);

export default router;