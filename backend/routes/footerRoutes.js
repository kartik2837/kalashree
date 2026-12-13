import express from 'express';
import FooterConfig from '../models/FooterConfig.js';

const router = express.Router();

// PUBLIC: GET /api/footer
router.get('/', async (req, res) => {
  try {
    let footer = await FooterConfig.findOne({ key: 'main_footer' }).lean();
    if (!footer) {
      footer = (await FooterConfig.create({ key: 'main_footer' })).toObject();
    }
    return res.status(200).json({ success: true, footer });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/footer & POST /api/footer
const saveFooter = async (req, res) => {
  try {
    const body = req.body || {};
    const updateData = { key: 'main_footer' };

    const allowedFields = [
      'brandName',
      'logoUrl',
      'description',
      'socialLinks',
      'quickLinksTitle',
      'quickLinks',
      'collectionsTitle',
      'collections',
      'contactTitle',
      'address',
      'phone',
      'email',
      'hours',
      'newsletterTitle',
      'newsletterSubtitle',
      'newsletterPlaceholder',
      'newsletterButtonText',
      'copyrightText',
      'bottomLinks',
    ];

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updateData[key] = body[key];
      }
    }

    const footer = await FooterConfig.findOneAndUpdate(
      { key: 'main_footer' },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({ success: true, footer });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

router.put('/', saveFooter);
router.post('/', saveFooter);

export default router;