import FooterConfig from '../models/FooterConfig.js';

export const getFooterConfig = async (req, res) => {
  try {
    let config = await FooterConfig.findOne({ key: 'main_footer' }).lean();
    if (!config) {
      config = await FooterConfig.create({ key: 'main_footer' });
    }
    return res.json({ success: true, footer: config });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateFooterConfig = async (req, res) => {
  try {
    const payload = { ...req.body, key: 'main_footer' };
    delete payload._id;

    const updated = await FooterConfig.findOneAndUpdate(
      { key: 'main_footer' },
      { $set: payload },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.json({ success: true, footer: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};