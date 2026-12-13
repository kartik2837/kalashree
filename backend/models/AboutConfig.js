import mongoose from 'mongoose';

const aboutConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main_about', unique: true },
    badgeText: { type: String, default: 'About Kalashree Homz' },
    brandTitle: { type: String, default: 'Kalashree Homz' },
    brandHighlight: { type: String, default: 'Comfort' },
    brandTagline: { type: String, default: 'Crafted for Every Home' },
    heroImage: { type: String, default: '' },
    heroBadgeNumber: { type: String, default: '10+' },
    heroBadgeLabel: { type: String, default: 'Home Textile Collections' },
    descriptionPrimary: {
      type: String,
      default:
        'Kalashree Homz brings together soft, breathable fabrics, refined craftsmanship, and everyday practicality for modern Indian homes.',
    },
    descriptionSecondary: {
      type: String,
      default:
        'With a focus on durable weaves, rich color palettes, and honest pricing, Kalashree Homz helps families turn ordinary rooms into warm, inviting spaces.',
    },
    missionTitle: { type: String, default: 'Our Mission' },
    missionText: {
      type: String,
      default:
        'To craft reliable, comfortable, and stylish home linens and essentials that bring hotel-grade softness and everyday convenience to homes across India.',
    },
    visionTitle: { type: String, default: 'Our Vision' },
    visionText: {
      type: String,
      default:
        'To be a trusted household name for home textiles and living essentials, recognized for consistent fabric quality, thoughtful design, and responsive customer care.',
    },
    ctaTitle: { type: String, default: 'Ready to Refresh Your Home?' },
    ctaSubtitle: {
      type: String,
      default:
        'Explore our latest bedsheets, towels, and home decor essentials or reach out to our team for assistance.',
    },
    features: {
      type: Array,
      default: [
        { id: 'f1', title: 'Quality Assured', subtitle: 'Carefully Checked Fabrics', iconKey: 'quality' },
        { id: 'f2', title: 'Pan-India Delivery', subtitle: 'Safe & Timely Dispatch', iconKey: 'shipping' },
        { id: 'f3', title: 'Genuine Value', subtitle: 'Direct & Fair Pricing', iconKey: 'warranty' },
        { id: 'f4', title: 'Customer Support', subtitle: 'Quick Order Assistance', iconKey: 'support' },
      ],
    },
    stats: {
      type: Array,
      default: [
        { id: 's1', value: '5,000+', label: 'Happy Homes' },
        { id: 's2', value: '1,200+', label: 'Orders Delivered' },
        { id: 's3', value: '25+', label: 'Fabric & Design Variants' },
        { id: 's4', value: '100%', label: 'Quality Focus' },
      ],
    },
    pillars: {
      type: Array,
      default: [
        {
          id: 'p1',
          title: 'Soft & Durable Weaves',
          description:
            'Thoughtfully selected cotton, microfiber, and textured blends designed for comfort and regular washing.',
          iconKey: 'award',
        },
        {
          id: 'p2',
          title: 'Curated Home Aesthetics',
          description:
            'Coordinated colors and patterns that pair effortlessly with bedroom, living room, and bath spaces.',
          iconKey: 'users',
        },
        {
          id: 'p3',
          title: 'Reliable Dispatch',
          description:
            'Packed with care and shipped promptly so your orders arrive clean, intact, and ready to use.',
          iconKey: 'clock',
        },
      ],
    },
    testimonials: {
      type: Array,
      default: [
        {
          id: 't1',
          name: 'Priya Sharma',
          role: 'Homeowner',
          comment:
            'The bedsheets feel wonderfully soft and keep the bedroom looking neat and welcoming every day.',
          rating: 5,
        },
        {
          id: 't2',
          name: 'Rahul Verma',
          role: 'Verified Buyer',
          comment:
            'Good fabric weight, clean stitching, and timely delivery. Very happy with the overall quality.',
          rating: 5,
        },
        {
          id: 't3',
          name: 'Neha Gupta',
          role: 'Repeat Customer',
          comment:
            'Comfortable towels and cushion covers at a sensible price. Ordering again for festive gifting.',
          rating: 5,
        },
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model('AboutConfig', aboutConfigSchema);