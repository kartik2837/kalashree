import express from 'express';
import Policy from '../models/Policy.js';

const router = express.Router();

const normalizeSlug = (val = '') =>
  String(val)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

// PUBLIC: GET /api/policies
router.get('/', async (req, res) => {
  try {
    const policies = await Policy.find({}).sort({ createdAt: 1 }).lean();
    return res.status(200).json({ success: true, policies });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUBLIC: GET /api/policies/:slug
router.get('/:slug', async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);
    let policy = await Policy.findOne({ slug }).lean();

    if (!policy && slug === 'return-refund-policy') {
      policy = await Policy.findOne({ slug: 'return-refund-policies' }).lean();
    } else if (!policy && slug === 'return-refund-policies') {
      policy = await Policy.findOne({ slug: 'return-refund-policy' }).lean();
    }

    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found' });
    }

    return res.status(200).json({ success: true, policy });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

const upsertPolicy = async (req, res) => {
  try {
    const slug = normalizeSlug(req.body.slug || req.params.slug);
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content ?? '').trim();
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : true;

    if (!slug || !title) {
      return res.status(400).json({ success: false, message: 'Slug and title are required' });
    }

    const policy = await Policy.findOneAndUpdate(
      { slug },
      { $set: { slug, title, content, isActive } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({ success: true, policy });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

router.post('/', upsertPolicy);
router.put('/:slug', upsertPolicy);

router.delete('/:slug', async (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);
    await Policy.deleteOne({ slug });
    return res.status(200).json({ success: true, message: 'Policy deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;