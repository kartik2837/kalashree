import Policy from '../models/Policy.js';

const DEFAULT_POLICIES = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content:
      '<p>Kalashree Homz respects your privacy. We collect only necessary order, contact, and delivery details to process your requests and improve your shopping experience.</p>',
  },
  {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    content:
      '<p>By accessing Kalashree Homz, you agree to our store terms regarding product availability, pricing, order confirmation, and applicable shipping guidelines.</p>',
  },
  {
    slug: 'return-refund-policy',
    title: 'Return & Refund Policy',
    content:
      '<p>Eligible unused items in original packaging may be requested for return or replacement within the specified window subject to quality inspection.</p>',
  },
];

export const listPolicies = async (req, res) => {
  try {
    let policies = await Policy.find({}).sort({ title: 1 }).lean();
    if (policies.length === 0) {
      policies = await Policy.insertMany(DEFAULT_POLICIES);
    }
    return res.json({ success: true, policies });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getPolicyBySlug = async (req, res) => {
  try {
    const slug = String(req.params.slug || '')
      .toLowerCase()
      .trim();
    let policy = await Policy.findOne({ slug }).lean();

    if (!policy) {
      const fallback = DEFAULT_POLICIES.find((p) => p.slug === slug);
      if (!fallback) {
        return res.status(404).json({ success: false, message: 'Policy not found' });
      }
      policy = await Policy.create(fallback);
    }

    return res.json({ success: true, policy });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const upsertPolicy = async (req, res) => {
  try {
    const slug = String(req.body.slug || req.params.slug || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : true;

    if (!slug || !title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Slug, title, and content are required',
      });
    }

    const policy = await Policy.findOneAndUpdate(
      { slug },
      { $set: { slug, title, content, isActive } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.json({ success: true, policy });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};