import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

const contactConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main_contact', unique: true },
    brandName: { type: String, default: 'Kalashree Homz' },
    heroTitle: { type: String, default: 'Contact Us' },
    heroSubtitle: {
      type: String,
      default:
        'Have questions about bedsheets, bath linens, bulk orders, or custom home setups? We are here to help.',
    },
    address: {
      type: String,
      default:
        'Plot No. 47, Knowledge Park 5, Near Ecotech III, Greater Noida, 201306, Uttar Pradesh',
    },
    phone: { type: String, default: '+91 9312315676' },
    phoneHours: { type: String, default: 'Mon - Sat, 9:00 AM - 7:00 PM' },
    emailPrimary: { type: String, default: 'care@kalashreehomz.co' },
    emailSupport: { type: String, default: 'support@kalashreehomz.co' },
    businessHours: {
      type: [String],
      default: [
        'Monday - Friday: 9:00 AM - 8:00 PM',
        'Saturday: 10:00 AM - 6:00 PM',
        'Sunday: Closed',
      ],
    },
    mapEmbedUrl: {
      type: String,
      default:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3503.9818!2d77.5215!3d28.5747!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ceaf2c1b0a1c7%3A0x5d8424b4b65c5d87!2sKnowledge%20Park%20V%2C%20Greater%20Noida%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',
    },
    socialLinks: {
      facebook: { type: String, default: 'https://facebook.com' },
      twitter: { type: String, default: 'https://twitter.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
      instagram: { type: String, default: 'https://instagram.com' },
    },
    faqs: {
      type: Array,
      default: [
        {
          id: 'faq-1',
          question: 'What is your response time?',
          answer: 'We typically respond to all inquiries within 24 hours on business days.',
        },
        {
          id: 'faq-2',
          question: 'How can I track or check my order?',
          answer:
            'You can check your order status anytime in the My Orders section or reach out with your order ID.',
        },
        {
          id: 'faq-3',
          question: 'Do you offer bulk or festive gifting pricing?',
          answer:
            'Yes, special pricing is available for bulk and festive gifting orders. Select Bulk / Wholesale Inquiry in the form.',
        },
        {
          id: 'faq-4',
          question: 'Where do you deliver?',
          answer:
            'We deliver across major cities and pin codes throughout India with safe packaging.',
        },
      ],
    },
    ctaTitle: { type: String, default: 'Need Quick Assistance?' },
    ctaSubtitle: {
      type: String,
      default:
        'Reach out directly by phone or email for order help, fabric guidance, or wholesale queries.',
    },
  },
  { timestamps: true }
);

const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: '', trim: true },
    subject: { type: String, default: 'General Inquiry', trim: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const ContactConfig =
  mongoose.models.ContactConfig || mongoose.model('ContactConfig', contactConfigSchema);
const ContactInquiry =
  mongoose.models.ContactInquiry || mongoose.model('ContactInquiry', contactInquirySchema);

// PUBLIC: Get Contact Page Config
router.get('/config', async (_req, res) => {
  try {
    let config = await ContactConfig.findOne({ key: 'main_contact' }).lean();
    if (!config) {
      config = (await ContactConfig.create({ key: 'main_contact' })).toObject();
    }
    return res.status(200).json({ success: true, config });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ADMIN: Update Contact Page Config
router.put('/config', async (req, res) => {
  try {
    const config = await ContactConfig.findOneAndUpdate(
      { key: 'main_contact' },
      { $set: { ...req.body, key: 'main_contact' } },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return res.status(200).json({ success: true, config });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// PUBLIC: Submit Customer Inquiry
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required' });
    }
    const inquiry = await ContactInquiry.create({ name, email, phone, subject, message });
    return res.status(201).json({ success: true, message: 'Message received', inquiry });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ADMIN: List Customer Inquiries
router.get('/inquiries', async (_req, res) => {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, inquiries });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ADMIN: Delete Customer Inquiry
router.delete('/inquiries/:id', async (req, res) => {
  try {
    await ContactInquiry.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;