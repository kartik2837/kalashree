// import mongoose from 'mongoose';

// const bannerSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//     },
//     image: {
//       type: String,
//       required: true,
//     },
//     category: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Category',
//       required: true,
//     },
//     link: {
//       type: String,
//       required: true,
//     },
//     order: {
//       type: Number,
//       default: 0,
//     },
//     isActive: {
//       type: Boolean,
//       default: true,
//     },
//     startDate: {
//       type: Date,
//       required: true,
//     },
//     endDate: {
//       type: Date,
//       required: true,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// const Banner = mongoose.model('Banner', bannerSchema);
// export default Banner;





// import mongoose from 'mongoose';

// const bannerSchema = new mongoose.Schema(
//   {
//     category: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Category',
//       required: false,
//     },
//     image: {
//       type: String,
//       required: true,
//     },
//     isActive: {
//       type: Boolean,
//       default: true,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// const Banner = mongoose.model('Banner', bannerSchema);
// export default Banner;









import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: false,
    },
    // ✅ Legacy image – keep for backward compatibility
    image: {
      type: String,
    },
    // ✅ New media object – supports image and video
    media: {
      type: {
        type: String,
        enum: ['image', 'video'],
        default: 'image',
      },
      url: {
        type: String,
        required: true,
      },
      publicId: String,
      thumbnail: String, // video poster
    },
    // ✅ Additional fields (already in your frontend)
    title: String,
    subtitle: String,
    buttonText: String,
    buttonLink: String,
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Banner = mongoose.model('Banner', bannerSchema);
export default Banner;