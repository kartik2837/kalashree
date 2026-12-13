

// // // backend/routes/adminRoutes.js
// // import express from 'express';
// // import multer from 'multer';
// // import { protect, admin } from '../middleware/authMiddleware.js';
// // import {
// //   createProduct,
// //   updateProduct,
// //   deleteProduct,
// //   getAllProducts,
// //   createCategory,
// //   updateCategory,
// //   deleteCategory,
// //   getAllCategories,
// //   createBanner,
// //   updateBanner,
// //   deleteBanner,
// //   getAllBanners,
// //   getAllOrders,
// //   updateOrderStatus,
// //   getAllUsers,
// //   deleteUser,
// //   updateUserStatus,
// //   getDashboardStats,
// //   getAllCertificates,
// //   getCertificateById,
// //   createCertificate,
// //   updateCertificate,
// //   deleteCertificate,
// //   createRazorpayOrder,
// //   verifyRazorpayPayment,
// //   getRazorpayKey,
// //   getPaymentDetails,
// // } from '../controllers/adminController.js';

// // const router = express.Router();

// // // ============================================================
// // // 🔥 MULTER: MEMORY STORAGE (Buffer ke liye – Cloudinary upload)
// // // ============================================================
// // const storage = multer.memoryStorage();

// // const fileFilter = (req, file, cb) => {
// //   const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
// //   const allowedVideoTypes = /mp4|mov|avi|webm|mkv/;
// //   const mimetype = file.mimetype || '';
// //   const extname = file.originalname?.toLowerCase() || '';

// //   if (allowedImageTypes.test(mimetype) || allowedImageTypes.test(extname)) {
// //     return cb(null, true);
// //   }
// //   if (allowedVideoTypes.test(mimetype) || allowedVideoTypes.test(extname)) {
// //     return cb(null, true);
// //   }
// //   cb(new Error('Only images (jpg, png, webp, gif) and videos (mp4, mov, webm) are allowed'));
// // };

// // const upload = multer({
// //   storage: storage,
// //   limits: {
// //     fileSize: 50 * 1024 * 1024, // 50MB for videos
// //     files: 10,
// //   },
// //   fileFilter: fileFilter,
// // });

// // const handleMulterError = (err, req, res, next) => {
// //   if (err instanceof multer.MulterError) {
// //     if (err.code === 'FILE_TOO_LARGE') {
// //       return res.status(400).json({
// //         success: false,
// //         message: 'File too large. Maximum size is 50MB.',
// //       });
// //     }
// //     if (err.code === 'LIMIT_FILE_COUNT') {
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Too many files. Maximum 10 files allowed.',
// //       });
// //     }
// //     return res.status(400).json({
// //       success: false,
// //       message: err.message,
// //     });
// //   }
// //   if (err) {
// //     return res.status(400).json({
// //       success: false,
// //       message: err.message,
// //     });
// //   }
// //   next();
// // };

// // // ============ LOGGING ============
// // router.use((req, res, next) => {
// //   console.log(`📝 ${req.method} ${req.path}`);
// //   next();
// // });

// // // ============================================================
// // // 🔓 PUBLIC ROUTES - No authentication required
// // // ============================================================
// // router.get('/products', getAllProducts);
// // router.get('/categories', getAllCategories);
// // router.get('/banners', getAllBanners);
// // router.get('/certificates', getAllCertificates);
// // router.get('/certificates/:id', getCertificateById);

// // // Razorpay - Public
// // router.post('/razorpay/create-order', createRazorpayOrder);
// // router.post('/razorpay/verify-payment', verifyRazorpayPayment);
// // router.get('/razorpay/key', getRazorpayKey);
// // router.get('/razorpay/payment/:paymentId', getPaymentDetails);

// // // ============================================================
// // // 🔒 ADMIN AUTH - All routes after this require admin
// // // ============================================================
// // router.use(protect, admin);
// // console.log('🔒 Admin routes protected');

// // // ============================================================
// // // 🔒 ADMIN ROUTES
// // // ============================================================
// // router.get('/stats', getDashboardStats);

// // // ✅ Products - accept 'media' field (images + videos)
// // router.post('/products', upload.array('media', 10), handleMulterError, createProduct);
// // router.put('/products/:id', upload.array('media', 10), handleMulterError, updateProduct);
// // router.delete('/products/:id', deleteProduct);

// // // Categories (unchanged)
// // router.post('/categories', upload.single('image'), handleMulterError, createCategory);
// // router.put('/categories/:id', upload.single('image'), handleMulterError, updateCategory);
// // router.delete('/categories/:id', deleteCategory);

// // // ✅ Banners - NOW accepts 'media' (image or video)
// // // 🔥 Field name is 'media' – matches frontend FormData
// // router.post('/banners', upload.single('media'), handleMulterError, createBanner);
// // router.put('/banners/:id', upload.single('media'), handleMulterError, updateBanner);
// // router.delete('/banners/:id', deleteBanner);

// // // Orders
// // router.get('/orders', getAllOrders);
// // router.put('/orders/:id/status', updateOrderStatus);

// // // Users
// // router.get('/users', getAllUsers);
// // router.put('/users/:id/status', updateUserStatus);
// // router.delete('/users/:id', deleteUser);

// // // Certificates
// // router.post('/certificates', upload.single('certificateImage'), handleMulterError, createCertificate);
// // router.put('/certificates/:id', upload.single('certificateImage'), handleMulterError, updateCertificate);
// // router.delete('/certificates/:id', deleteCertificate);

// // // ============ ERROR HANDLING ============
// // router.use((err, req, res, next) => {
// //   console.error('❌ Route error:', err);
// //   res.status(500).json({
// //     success: false,
// //     message: err.message || 'Internal server error',
// //     stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
// //   });
// // });

// // export default router;







// import express from 'express';
// import multer from 'multer';
// import { protect, admin } from '../middleware/authMiddleware.js';
// import {
//   createProduct,
//   updateProduct,
//   deleteProduct,
//   getAllProducts,
//   createCategory,
//   updateCategory,
//   deleteCategory,
//   getAllCategories,
//   createBanner,
//   updateBanner,
//   deleteBanner,
//   getAllBanners,
//   getAllOrders,
//   updateOrderStatus,
//   getAllUsers,
//   deleteUser,
//   updateUserStatus,
//   getDashboardStats,
//   getAllCertificates,
//   getCertificateById,
//   createCertificate,
//   updateCertificate,
//   deleteCertificate,
//   createRazorpayOrder,
//   verifyRazorpayPayment,
//   getRazorpayKey,
//   getPaymentDetails,
// } from '../controllers/adminController.js';

// const router = express.Router();

// // ============================================================
// // 🔥 MULTER: MEMORY STORAGE (Buffer ke liye – Cloudinary upload)
// // ============================================================
// const storage = multer.memoryStorage();

// const fileFilter = (req, file, cb) => {
//   const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
//   const allowedVideoTypes = /mp4|mov|avi|webm|mkv/;
//   const mimetype = file.mimetype || '';
//   const extname = file.originalname?.toLowerCase() || '';

//   if (allowedImageTypes.test(mimetype) || allowedImageTypes.test(extname)) {
//     return cb(null, true);
//   }
//   if (allowedVideoTypes.test(mimetype) || allowedVideoTypes.test(extname)) {
//     return cb(null, true);
//   }
//   cb(new Error('Only images (jpg, png, webp, gif) and videos (mp4, mov, webm) are allowed'));
// };

// const upload = multer({
//   storage: storage,
//   limits: {
//     fileSize: 500 * 1024 * 1024, // 50MB for videos
//     files: 20,
//   },
//   fileFilter: fileFilter,
// });

// const handleMulterError = (err, req, res, next) => {
//   if (err instanceof multer.MulterError) {
//     if (err.code === 'FILE_TOO_LARGE') {
//       return res.status(400).json({
//         success: false,
//         message: 'File too large. Maximum size is 50MB.',
//       });
//     }
//     if (err.code === 'LIMIT_FILE_COUNT') {
//       return res.status(400).json({
//         success: false,
//         message: 'Too many files. Maximum 20 files allowed.',
//       });
//     }
//     return res.status(400).json({
//       success: false,
//       message: err.message,
//     });
//   }
//   if (err) {
//     return res.status(400).json({
//       success: false,
//       message: err.message,
//     });
//   }
//   next();
// };

// // ============ LOGGING ============
// router.use((req, res, next) => {
//   console.log(`📝 ${req.method} ${req.path}`);
//   next();
// });

// // ============================================================
// // 🔓 PUBLIC ROUTES - No authentication required
// // ============================================================
// router.get('/products', getAllProducts);
// router.get('/categories', getAllCategories);
// router.get('/banners', getAllBanners);
// router.get('/certificates', getAllCertificates);
// router.get('/certificates/:id', getCertificateById);

// // Razorpay - Public
// router.post('/razorpay/create-order', createRazorpayOrder);
// router.post('/razorpay/verify-payment', verifyRazorpayPayment);
// router.get('/razorpay/key', getRazorpayKey);
// router.get('/razorpay/payment/:paymentId', getPaymentDetails);

// // ============================================================
// // 🔒 ADMIN AUTH - All routes after this require admin
// // ============================================================
// router.use(protect, admin);
// console.log('🔒 Admin routes protected');

// // ============================================================
// // 🔒 ADMIN ROUTES
// // ============================================================
// router.get('/stats', getDashboardStats);

// // ✅ Products - accept 'media' field (images + videos)
// router.post('/products', upload.array('media', 20), handleMulterError, createProduct);
// router.put('/products/:id', upload.array('media', 20), handleMulterError, updateProduct);
// router.delete('/products/:id', deleteProduct);

// // 🔥 Categories – no file upload (pure JSON)
// router.post('/categories', createCategory);
// router.put('/categories/:id', updateCategory);
// router.delete('/categories/:id', deleteCategory);

// // ✅ Banners - NOW accepts 'media' (image or video)
// router.post('/banners', upload.single('media'), handleMulterError, createBanner);
// router.put('/banners/:id', upload.single('media'), handleMulterError, updateBanner);
// router.delete('/banners/:id', deleteBanner);

// // Orders
// router.get('/orders', getAllOrders);
// router.put('/orders/:id/status', updateOrderStatus);

// // Users
// router.get('/users', getAllUsers);
// router.put('/users/:id/status', updateUserStatus);
// router.delete('/users/:id', deleteUser);

// // Certificates
// router.post('/certificates', upload.single('certificateImage'), handleMulterError, createCertificate);
// router.put('/certificates/:id', upload.single('certificateImage'), handleMulterError, updateCertificate);
// router.delete('/certificates/:id', deleteCertificate);

// // ============ ERROR HANDLING ============
// router.use((err, req, res, next) => {
//   console.error('❌ Route error:', err);
//   res.status(500).json({
//     success: false,
//     message: err.message || 'Internal server error',
//     stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
//   });
// });

// export default router;





















import express from 'express';
import multer from 'multer';
import { protect, admin } from '../middleware/authMiddleware.js';
import { clearProductRouteCache } from './productRoutes.js';
import {
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllCategories,
  createBanner,
  updateBanner,
  deleteBanner,
  getAllBanners,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  deleteUser,
  updateUserStatus,
  getDashboardStats,
  getAllCertificates,
  getCertificateById,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getRazorpayKey,
  getPaymentDetails,
} from '../controllers/adminController.js';

const router = express.Router();

// ============================================================
// MULTER: MEMORY STORAGE (Buffer ke liye - Cloudinary upload)
// ============================================================
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
  const allowedVideoTypes = /mp4|mov|avi|webm|mkv/;
  const mimetype = file.mimetype || '';
  const extname = file.originalname?.toLowerCase() || '';

  if (allowedImageTypes.test(mimetype) || allowedImageTypes.test(extname)) {
    return cb(null, true);
  }
  if (allowedVideoTypes.test(mimetype) || allowedVideoTypes.test(extname)) {
    return cb(null, true);
  }
  cb(new Error('Only images (jpg, png, webp, gif) and videos (mp4, mov, webm) are allowed'));
};

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024,
    files: 20,
  },
  fileFilter,
});

const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'FILE_TOO_LARGE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 500MB.',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 20 files allowed.',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  next();
};

const flushCatalogCache = (_req, _res, next) => {
  clearProductRouteCache();
  next();
};

// ============ LOGGING ============
router.use((req, res, next) => {
  console.log(`📝 ${req.method} ${req.path}`);
  next();
});

// ============================================================
// PUBLIC ROUTES - No authentication required
// ============================================================
router.get('/products', getAllProducts);
router.get('/categories', getAllCategories);
router.get('/banners', getAllBanners);
router.get('/certificates', getAllCertificates);
router.get('/certificates/:id', getCertificateById);

// Razorpay - Public
router.post('/razorpay/create-order', createRazorpayOrder);
router.post('/razorpay/verify-payment', verifyRazorpayPayment);
router.get('/razorpay/key', getRazorpayKey);
router.get('/razorpay/payment/:paymentId', getPaymentDetails);

// ============================================================
// ADMIN AUTH - All routes after this require admin
// ============================================================
router.use(protect, admin);
console.log('🔒 Admin routes protected');

// ============================================================
// ADMIN ROUTES
// ============================================================
router.get('/stats', getDashboardStats);

// Products - accept 'media' field (images + videos)
router.post('/products', upload.array('media', 20), handleMulterError, flushCatalogCache, createProduct);
router.put('/products/:id', upload.array('media', 20), handleMulterError, flushCatalogCache, updateProduct);
router.delete('/products/:id', flushCatalogCache, deleteProduct);

// Categories
router.post('/categories', flushCatalogCache, createCategory);
router.put('/categories/:id', flushCatalogCache, updateCategory);
router.delete('/categories/:id', flushCatalogCache, deleteCategory);

// Banners - accepts 'media' (image or video)
router.post('/banners', upload.single('media'), handleMulterError, flushCatalogCache, createBanner);
router.put('/banners/:id', upload.single('media'), handleMulterError, flushCatalogCache, updateBanner);
router.delete('/banners/:id', flushCatalogCache, deleteBanner);

// Orders
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Users
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);

// Certificates
router.post('/certificates', upload.single('certificateImage'), handleMulterError, createCertificate);
router.put('/certificates/:id', upload.single('certificateImage'), handleMulterError, updateCertificate);
router.delete('/certificates/:id', deleteCertificate);

// ============ ERROR HANDLING ============
router.use((err, req, res, next) => {
  console.error('❌ Route error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

export default router;