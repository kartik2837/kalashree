import mongoose from 'mongoose';

const linkItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    external: { type: Boolean, default: false },
  },
  { _id: false }
);

const footerConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main_footer', unique: true },
    brandName: { type: String, default: 'Kalashree Homz' },
    logoUrl: { type: String, default: '' },
    description: {
      type: String,
      default:
        'Kalashree Homz – your trusted destination for premium towels, luxury bedsheets, and home linens with the best designs. We bring you comfort, style, and quality for every room.',
    },
    quickLinks: { type: [linkItemSchema], default: [] },
    collections: { type: [linkItemSchema], default: [] },
    address: {
      type: String,
      default:
        'Lower Ground Floor, E-6/2, Shop No. 4, Ratiya Marg,\nSangam Vihar, South Delhi, Delhi – 110062',
    },
    phone: { type: String, default: '+91 9818916932' },
    email: { type: String, default: 'kalashree.shrikrishnasales@gmail.com' },
    hours: { type: String, default: 'Wed-Mon: 10:00 AM – 8:00 PM' },
    copyrightText: { type: String, default: 'Kalashree Homz. All rights reserved.' },
    bottomLinks: {
      type: [linkItemSchema],
      default: [
        { label: 'Privacy Policy', url: '/policy/privacy-policy' },
        { label: 'Terms & Conditions', url: '/policy/terms-and-conditions' },
        { label: 'Return & Refund Policies', url: '/policy/return-refund-policies' },
        { label: 'Shipping & Delivery', url: '/policy/shipping-delivery' },
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model('FooterConfig', footerConfigSchema);