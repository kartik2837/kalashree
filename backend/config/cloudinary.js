// import { v2 as cloudinary } from 'cloudinary';

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// export default cloudinary;





import { v2 as cloudinary } from 'cloudinary';

// Direct hardcoded config (temporary fix)
cloudinary.config({
  cloud_name: 'doqm76bi2',
  api_key: '859118516543528',
  api_secret: '8X4eIqv8aaUIA5LRE9JYgTa3Qk0',
});

console.log('Cloudinary configured with hardcoded values');

export default cloudinary;