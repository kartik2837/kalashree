
// import mongoose from 'mongoose';

// const sizeVariantSchema = new mongoose.Schema(
//   {
//     label: { type: String, required: true, trim: true },
//     sellingPrice: { type: Number, required: true, min: 0 },
//     mrp: { type: Number, required: true, min: 0 },
//     stock: { type: Number, default: 10, min: 0 },
//     image: { type: String, default: '' },
//     mediaIndex: { type: Number, default: -1 },
//   },
//   { _id: false }
// );

// const colorVariantSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true, trim: true },
//     colorCode: { type: String, default: '#800000' },
//     image: { type: String, default: '' },
//     mediaIndex: { type: Number, default: -1 },
//     sellingPrice: { type: Number, required: true, min: 0 },
//     mrp: { type: Number, required: true, min: 0 },
//     stock: { type: Number, default: 10, min: 0 },
//   },
//   { _id: false }
// );

// const offerSchema = new mongoose.Schema(
//   {
//     title: { type: String, required: true, trim: true },
//     description: { type: String, required: true, trim: true },
//     badge: { type: String, default: '' },
//   },
//   { _id: false }
// );

// const highlightSchema = new mongoose.Schema(
//   {
//     heading: { type: String, trim: true, default: '' },
//     detail: { type: String, required: true, trim: true },
//   },
//   { _id: false }
// );

// const reviewSchema = new mongoose.Schema(
//   {
//     user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
//     userName: { type: String, required: true, trim: true },
//     rating: { type: Number, required: true, min: 1, max: 5 },
//     title: { type: String, trim: true, default: '' },
//     comment: { type: String, required: true, trim: true },
//     verified: { type: Boolean, default: false },
//   },
//   { timestamps: true }
// );

// const productSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true, trim: true },
//     slug: { type: String, required: true, unique: true, trim: true },
//     brand: { type: String, trim: true, default: 'KALASHREE HOMZ' },
//     sellingPrice: { type: Number, required: true, min: 0, default: 0 },
//     mrp: { type: Number, required: true, min: 0, default: 0 },
//     description: { type: String, required: true },
//     media: [
//       {
//         type: { type: String, enum: ['image', 'video'], default: 'image' },
//         url: { type: String, required: true },
//         publicId: String,
//         thumbnail: String,
//       },
//     ],
//     images: [String],
//     category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
//     subcategory: { type: String, trim: true, default: '' },
//     stock: { type: Number, required: true, default: 0, min: 0 },
//     sizes: { type: [String], default: [] },
//     sizeVariants: { type: [sizeVariantSchema], default: [] },
//     colorVariants: { type: [colorVariantSchema], default: [] },
//     aboutThisItem: { type: [highlightSchema], default: [] },
//     offers: { type: [offerSchema], default: [] },
//     reviews: { type: [reviewSchema], default: [] },
//     returnPolicy: { type: String, default: '7 Days Returnable' },
//     deliveryInfo: { type: String, default: 'Free Delivery' },
//     rating: { type: Number, default: 0, min: 0, max: 5 },
//     numReviews: { type: Number, default: 0, min: 0 },
//     specifications: {
//       material: { type: String, default: '' },
//       packContents: { type: String, default: '' },
//       dimensions: { type: String, default: '' },
//       careInstructions: { type: String, default: '' },
//       weight: { type: String, default: '' },
//       warranty: { type: String, default: '' },
//     },
//     isActive: { type: Boolean, default: true },
//     isFeatured: { type: Boolean, default: false },
//   },
//   { timestamps: true }
// );

// // Fast compound indexes for instant storefront & detail queries
// productSchema.index({ isActive: 1, createdAt: -1 });
// productSchema.index({ isActive: 1, category: 1, createdAt: -1 });
// productSchema.index({ isActive: 1, isFeatured: 1 });
// productSchema.index({ slug: 1, isActive: 1 });

// const Product = mongoose.model('Product', productSchema);
// export default Product;















import mongoose from 'mongoose';

const variantColorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    colorCode: { type: String, default: '#800000' },
  },
  { _id: false }
);

const sizeVariantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    sellingPrice: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 10, min: 0 },
    image: { type: String, default: '' },
    mediaIndex: { type: Number, default: -1 },
    mediaIndices: { type: [Number], default: [] },
    colors: { type: [variantColorSchema], default: [] },
  },
  { _id: false }
);

const colorVariantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    colorCode: { type: String, default: '#800000' },
    image: { type: String, default: '' },
    mediaIndex: { type: Number, default: -1 },
    sellingPrice: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 10, min: 0 },
  },
  { _id: false }
);

const offerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    badge: { type: String, default: '' },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true, default: '' },
    detail: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    userName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: '' },
    comment: { type: String, required: true, trim: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    brand: { type: String, trim: true, default: 'KALASHREE HOMZ' },
    sellingPrice: { type: Number, required: true, min: 0, default: 0 },
    mrp: { type: Number, required: true, min: 0, default: 0 },
    description: { type: String, required: true },
    media: [
      {
        type: { type: String, enum: ['image', 'video'], default: 'image' },
        url: { type: String, required: true },
        publicId: String,
        thumbnail: String,
      },
    ],
    images: [String],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: { type: String, trim: true, default: '' },
    stock: { type: Number, required: true, default: 0, min: 0 },
    sizes: { type: [String], default: [] },
    sizeVariants: { type: [sizeVariantSchema], default: [] },
    colorVariants: { type: [colorVariantSchema], default: [] },
    aboutThisItem: { type: [highlightSchema], default: [] },
    offers: { type: [offerSchema], default: [] },
    reviews: { type: [reviewSchema], default: [] },
    returnPolicy: { type: String, default: '7 Days Returnable' },
    deliveryInfo: { type: String, default: 'Free Delivery' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    specifications: {
      material: { type: String, default: '' },
      packContents: { type: String, default: '' },
      dimensions: { type: String, default: '' },
      careInstructions: { type: String, default: '' },
      weight: { type: String, default: '' },
      warranty: { type: String, default: '' },
    },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Fast compound indexes for instant storefront & detail queries
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, category: 1, createdAt: -1 });
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ slug: 1, isActive: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;





















