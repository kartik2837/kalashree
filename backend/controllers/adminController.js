

// import Product from '../models/Product.js';
// import Category from '../models/Category.js';
// import Banner from '../models/Banner.js';
// import Order from '../models/Order.js';
// import User from '../models/User.js';
// import Certificate from '../models/Certificate.js';
// import slugify from 'slugify';
// import fs from 'fs';
// import Razorpay from 'razorpay';
// import crypto from 'crypto';
// import cloudinary from '../config/cloudinary.js';
// import streamifier from 'streamifier';

// // ============ RAZORPAY SETUP ============
// let razorpayInstance = null;

// const getRazorpayInstance = () => {
//   if (!razorpayInstance) {
//     if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
//       console.error('❌ Razorpay keys missing!');
//       return null;
//     }
//     console.log('✅ Initializing Razorpay');
//     razorpayInstance = new Razorpay({
//       key_id: process.env.RAZORPAY_KEY_ID,
//       key_secret: process.env.RAZORPAY_KEY_SECRET,
//     });
//   }
//   return razorpayInstance;
// };

// // ============================================================
// //  HELPER: Upload to Cloudinary (Auto-detects image/video)
// // ============================================================
// const uploadToCloudinary = (fileBuffer, originalname, mimetype) => {
//   return new Promise((resolve, reject) => {
//     const isVideo = mimetype.startsWith('video/');
//     const resourceType = isVideo ? 'video' : 'image';
//     const folder = isVideo ? 'ftprocess/products/videos' : 'ftprocess/products/images';

//     const transformation = isVideo
//       ? [{ width: 1920, height: 1080, crop: 'limit', quality: 'auto' }]
//       : [{ width: 1920, height: 1080, crop: 'limit', quality: 'auto' }];

//     const uploadStream = cloudinary.uploader.upload_stream(
//       {
//         folder: folder,
//         resource_type: resourceType,
//         transformation: transformation,
//         timeout: 120000,
//         chunk_size: 6000000,
//       },
//       (error, result) => {
//         if (error) {
//           console.error('❌ Cloudinary upload error:', error);
//           reject(error);
//         } else {
//           resolve(result);
//         }
//       }
//     );
//     streamifier.createReadStream(fileBuffer).pipe(uploadStream);
//   });
// };

// // ============================================================
// //  PRODUCT MANAGEMENT
// // ============================================================

// export const getAllProducts = async (req, res) => {
//   try {
//     const products = await Product.find()
//       .populate('category', 'name')
//       .sort({ createdAt: -1 });
//     res.json({ success: true, data: products });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createProduct = async (req, res) => {
//   try {
//     const { name, sellingPrice, mrp, description, category, subcategory, stock } = req.body;

//     // ✅ Validations
//     if (!name?.trim()) {
//       return res.status(400).json({ success: false, message: 'Product name is required' });
//     }
//     if (!sellingPrice || isNaN(sellingPrice) || Number(sellingPrice) <= 0) {
//       return res.status(400).json({ success: false, message: 'Valid selling price is required' });
//     }
//     if (!mrp || isNaN(mrp) || Number(mrp) <= 0) {
//       return res.status(400).json({ success: false, message: 'Valid MRP is required' });
//     }
//     if (Number(sellingPrice) > Number(mrp)) {
//       return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
//     }
//     if (!category) {
//       return res.status(400).json({ success: false, message: 'Category is required' });
//     }

//     const categoryExists = await Category.findById(category);
//     if (!categoryExists) {
//       return res.status(400).json({ success: false, message: 'Category does not exist' });
//     }

//     // ✅ Validate subcategory belongs to selected category
//     if (subcategory) {
//       const subExists = categoryExists.subcategories.some(
//         (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
//       );
//       if (!subExists) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
//       }
//     }

//     const existingProduct = await Product.findOne({
//       name: { $regex: new RegExp(`^${name}$`, 'i') }
//     });
//     if (existingProduct) {
//       return res.status(400).json({ success: false, message: 'Product already exists' });
//     }

//     const slug = slugify(name, { lower: true, strict: true, trim: true });

//     // ✅ Media upload
//     const media = [];
//     const imageUrls = [];

//     if (req.files && req.files.length > 0) {
//       for (const file of req.files) {
//         try {
//           const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
//           const isVideo = file.mimetype.startsWith('video/');

//           const mediaItem = {
//             type: isVideo ? 'video' : 'image',
//             url: result.secure_url,
//             publicId: result.public_id,
//           };
//           if (isVideo && result.public_id) {
//             mediaItem.thumbnail = cloudinary.url(result.public_id, {
//               resource_type: 'video',
//               format: 'jpg',
//               transformation: [{ width: 300, height: 200, crop: 'fill' }],
//             });
//           }
//           media.push(mediaItem);
//           imageUrls.push(result.secure_url);
//         } catch (uploadError) {
//           console.error('Upload error for file:', file.originalname, uploadError);
//           return res.status(500).json({
//             success: false,
//             message: `Failed to upload file: ${file.originalname}`,
//           });
//         }
//       }
//     }

//     if (media.length === 0) {
//       return res.status(400).json({ success: false, message: 'At least one image or video required' });
//     }

//     // ✅ Create product with new fields
//     const product = await Product.create({
//       name: name.trim(),
//       slug,
//       sellingPrice: Number(sellingPrice),
//       mrp: Number(mrp),
//       description: description || '',
//       media,
//       images: imageUrls,
//       category,
//       subcategory: subcategory?.trim() || '',
//       stock: Number(stock) || 0,
//       isActive: true,
//     });

//     await product.populate('category', 'name');

//     res.status(201).json({
//       success: true,
//       data: product,
//       message: 'Product created successfully',
//     });
//   } catch (error) {
//     console.error('❌ Create product error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create product' });
//   }
// };

// export const updateProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }

//     const { name, sellingPrice, mrp, description, category, subcategory, stock, isActive } = req.body;

//     // ✅ Update fields
//     if (name?.trim()) {
//       product.name = name.trim();
//       product.slug = slugify(name, { lower: true, strict: true, trim: true });
//     }
//     if (sellingPrice !== undefined) {
//       if (isNaN(sellingPrice) || Number(sellingPrice) < 0) {
//         return res.status(400).json({ success: false, message: 'Invalid selling price' });
//       }
//       product.sellingPrice = Number(sellingPrice);
//     }
//     if (mrp !== undefined) {
//       if (isNaN(mrp) || Number(mrp) < 0) {
//         return res.status(400).json({ success: false, message: 'Invalid MRP' });
//       }
//       product.mrp = Number(mrp);
//     }
//     // ✅ Validate sellingPrice <= mrp after update
//     if (product.sellingPrice > product.mrp) {
//       return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
//     }

//     if (description !== undefined) product.description = description;

//     if (category) {
//       const categoryExists = await Category.findById(category);
//       if (!categoryExists) {
//         return res.status(400).json({ success: false, message: 'Category does not exist' });
//       }
//       product.category = category;
//     }

//     // ✅ Handle subcategory update
//     if (subcategory !== undefined) {
//       if (subcategory) {
//         const targetCategoryId = category || product.category;
//         const categoryDoc = await Category.findById(targetCategoryId);
//         if (!categoryDoc) {
//           return res.status(400).json({ success: false, message: 'Category not found' });
//         }
//         const subExists = categoryDoc.subcategories.some(
//           (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
//         );
//         if (!subExists) {
//           return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
//         }
//         product.subcategory = subcategory.trim();
//       } else {
//         product.subcategory = '';
//       }
//     }

//     if (stock !== undefined) {
//       if (isNaN(stock) || Number(stock) < 0) {
//         return res.status(400).json({ success: false, message: 'Stock must be a non-negative number' });
//       }
//       product.stock = Number(stock);
//     }
//     if (isActive !== undefined) {
//       product.isActive = isActive === 'true' || isActive === true;
//     }

//     // ✅ Media upload (append new files)
//     if (req.files && req.files.length > 0) {
//       const newMedia = [];
//       const newImageUrls = [];

//       for (const file of req.files) {
//         try {
//           const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
//           const isVideo = file.mimetype.startsWith('video/');

//           const mediaItem = {
//             type: isVideo ? 'video' : 'image',
//             url: result.secure_url,
//             publicId: result.public_id,
//           };
//           if (isVideo && result.public_id) {
//             mediaItem.thumbnail = cloudinary.url(result.public_id, {
//               resource_type: 'video',
//               format: 'jpg',
//               transformation: [{ width: 300, height: 200, crop: 'fill' }],
//             });
//           }
//           newMedia.push(mediaItem);
//           newImageUrls.push(result.secure_url);
//         } catch (uploadError) {
//           console.error('Upload error for file:', file.originalname, uploadError);
//           return res.status(500).json({
//             success: false,
//             message: `Failed to upload file: ${file.originalname}`,
//           });
//         }
//       }

//       product.media = [...(product.media || []), ...newMedia];
//       product.images = [...(product.images || []), ...newImageUrls];
//     }

//     await product.save();
//     await product.populate('category', 'name');

//     res.json({
//       success: true,
//       data: product,
//       message: 'Product updated successfully',
//     });
//   } catch (error) {
//     console.error('❌ Update product error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update product' });
//   }
// };

// export const deleteProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }
//     await product.deleteOne();
//     res.json({ success: true, message: 'Product deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete product' });
//   }
// };

// // ============================================================
// //  CATEGORY MANAGEMENT
// // ============================================================

// export const getAllCategories = async (req, res) => {
//   try {
//     const categories = await Category.find().sort({ createdAt: -1 });
//     res.json({ success: true, data: categories });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createCategory = async (req, res) => {
//   try {
//     const { name, subcategories } = req.body;

//     if (!name?.trim()) {
//       return res.status(400).json({ success: false, message: 'Category name is required' });
//     }

//     const existingCategory = await Category.findOne({
//       name: { $regex: new RegExp(`^${name}$`, 'i') }
//     });
//     if (existingCategory) {
//       return res.status(400).json({ success: false, message: 'Category already exists' });
//     }

//     const slug = slugify(name, { lower: true, strict: true, trim: true });

//     let subcategoriesArray = [];
//     if (subcategories) {
//       try {
//         const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
//         if (Array.isArray(parsed)) {
//           subcategoriesArray = parsed.map((sub) => ({
//             name: sub.name?.trim(),
//             slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
//             isActive: sub.isActive !== undefined ? sub.isActive : true,
//           })).filter(sub => sub.name);
//         }
//       } catch (err) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
//       }
//     }

//     const category = await Category.create({
//       name: name.trim(),
//       slug,
//       subcategories: subcategoriesArray,
//       isActive: true,
//     });

//     res.status(201).json({
//       success: true,
//       data: category,
//       message: 'Category created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create category error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create category' });
//   }
// };

// export const updateCategory = async (req, res) => {
//   try {
//     const category = await Category.findById(req.params.id);
//     if (!category) {
//       return res.status(404).json({ success: false, message: 'Category not found' });
//     }

//     const { name, subcategories, isActive } = req.body;

//     if (name?.trim()) {
//       category.name = name.trim();
//       category.slug = slugify(name, { lower: true, strict: true, trim: true });
//     }

//     if (isActive !== undefined) {
//       category.isActive = isActive === 'true' || isActive === true;
//     }

//     if (subcategories !== undefined) {
//       try {
//         const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
//         if (Array.isArray(parsed)) {
//           category.subcategories = parsed.map((sub) => ({
//             name: sub.name?.trim(),
//             slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
//             isActive: sub.isActive !== undefined ? sub.isActive : true,
//           })).filter(sub => sub.name);
//         } else {
//           return res.status(400).json({ success: false, message: 'subcategories must be an array' });
//         }
//       } catch (err) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
//       }
//     }

//     await category.save();

//     res.json({
//       success: true,
//       data: category,
//       message: 'Category updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update category error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update category' });
//   }
// };

// export const deleteCategory = async (req, res) => {
//   try {
//     const category = await Category.findById(req.params.id);
//     if (!category) {
//       return res.status(404).json({ success: false, message: 'Category not found' });
//     }

//     const productsCount = await Product.countDocuments({ category: req.params.id });
//     if (productsCount > 0) {
//       return res.status(400).json({
//         success: false,
//         message: `Cannot delete category. ${productsCount} product(s) exist in this category.`
//       });
//     }

//     await category.deleteOne();
//     res.json({ success: true, message: 'Category deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete category' });
//   }
// };

// // ============================================================
// //  BANNER MANAGEMENT
// // ============================================================

// export const getAllBanners = async (req, res) => {
//   try {
//     const banners = await Banner.find()
//       .populate('category', 'name')
//       .sort({ order: 1, createdAt: -1 });
//     res.json({ success: true, data: banners });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createBanner = async (req, res) => {
//   try {
//     console.log('📁 req.file:', req.file);
//     console.log('📁 req.body:', req.body);

//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'Banner media (image or video) is required'
//       });
//     }

//     const result = await uploadToCloudinary(
//       req.file.buffer,
//       req.file.originalname,
//       req.file.mimetype
//     );

//     const isVideo = req.file.mimetype.startsWith('video/');
//     const media = {
//       type: isVideo ? 'video' : 'image',
//       url: result.secure_url,
//       publicId: result.public_id,
//     };
//     if (isVideo) {
//       media.thumbnail = cloudinary.url(result.public_id, {
//         resource_type: 'video',
//         format: 'jpg',
//         transformation: [{ width: 600, height: 400, crop: 'fill' }],
//       });
//     }

//     const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

//     const bannerData = {
//       media,
//       image: result.secure_url,
//       isActive: isActive === 'true' || isActive === true || true,
//       order: parseInt(order) || 0,
//     };

//     if (title) bannerData.title = title;
//     if (subtitle) bannerData.subtitle = subtitle;
//     if (buttonText) bannerData.buttonText = buttonText;
//     if (buttonLink) bannerData.buttonLink = buttonLink;
//     if (category && category !== '' && category !== 'undefined') {
//       bannerData.category = category;
//     }

//     const banner = await Banner.create(bannerData);

//     if (banner.category) {
//       await banner.populate('category', 'name');
//     }

//     res.status(201).json({
//       success: true,
//       data: banner,
//       message: 'Banner created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create banner error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create banner' });
//   }
// };

// export const updateBanner = async (req, res) => {
//   try {
//     const banner = await Banner.findById(req.params.id);
//     if (!banner) {
//       return res.status(404).json({ success: false, message: 'Banner not found' });
//     }

//     const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

//     if (category !== undefined) banner.category = category;
//     if (title !== undefined) banner.title = title;
//     if (subtitle !== undefined) banner.subtitle = subtitle;
//     if (buttonText !== undefined) banner.buttonText = buttonText;
//     if (buttonLink !== undefined) banner.buttonLink = buttonLink;
//     if (order !== undefined) banner.order = parseInt(order);
//     if (isActive !== undefined) {
//       banner.isActive = isActive === 'true' || isActive === true;
//     }

//     if (req.file) {
//       const result = await uploadToCloudinary(
//         req.file.buffer,
//         req.file.originalname,
//         req.file.mimetype
//       );
//       const isVideo = req.file.mimetype.startsWith('video/');
//       const media = {
//         type: isVideo ? 'video' : 'image',
//         url: result.secure_url,
//         publicId: result.public_id,
//       };
//       if (isVideo) {
//         media.thumbnail = cloudinary.url(result.public_id, {
//           resource_type: 'video',
//           format: 'jpg',
//           transformation: [{ width: 600, height: 400, crop: 'fill' }],
//         });
//       }
//       banner.media = media;
//       banner.image = result.secure_url;
//     }

//     await banner.save();

//     if (banner.category) {
//       await banner.populate('category', 'name');
//     }

//     res.json({
//       success: true,
//       data: banner,
//       message: 'Banner updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update banner error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update banner' });
//   }
// };

// export const deleteBanner = async (req, res) => {
//   try {
//     const banner = await Banner.findById(req.params.id);
//     if (!banner) {
//       return res.status(404).json({ success: false, message: 'Banner not found' });
//     }
//     await banner.deleteOne();
//     res.json({ success: true, message: 'Banner deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete banner' });
//   }
// };

// // ============================================================
// //  ORDER MANAGEMENT
// // ============================================================

// export const getAllOrders = async (req, res) => {
//   try {
//     const orders = await Order.find()
//       .populate('user', 'name email')
//       .populate('items.product', 'name images')
//       .sort('-createdAt');
//     res.json({ success: true, data: orders });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const updateOrderStatus = async (req, res) => {
//   try {
//     const { orderStatus } = req.body;
//     const order = await Order.findById(req.params.id);
//     if (!order) {
//       return res.status(404).json({ success: false, message: 'Order not found' });
//     }
//     order.orderStatus = orderStatus;
//     await order.save();
//     res.json({
//       success: true,
//       data: order,
//       message: 'Order status updated successfully'
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to update order status' });
//   }
// };

// // ============================================================
// //  USER MANAGEMENT
// // ============================================================

// export const getAllUsers = async (req, res) => {
//   try {
//     const users = await User.find({}).select('-password');
//     res.json({ success: true, data: users });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const updateUserStatus = async (req, res) => {
//   try {
//     const { isActive } = req.body;
//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({ success: false, message: 'User not found' });
//     }
//     user.isActive = isActive === 'true' || isActive === true;
//     await user.save();
//     res.json({
//       success: true,
//       message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to update user status' });
//   }
// };

// export const deleteUser = async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({ success: false, message: 'User not found' });
//     }
//     await user.deleteOne();
//     res.json({ success: true, message: 'User deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete user' });
//   }
// };

// // ============================================================
// //  DASHBOARD STATS
// // ============================================================

// export const getDashboardStats = async (req, res) => {
//   try {
//     const totalProducts = await Product.countDocuments();
//     const totalOrders = await Order.countDocuments();
//     const totalUsers = await User.countDocuments({ role: 'customer' });
//     const totalAdmins = await User.countDocuments({ role: 'admin' });

//     const revenueData = await Order.aggregate([
//       { $match: { paymentStatus: 'Paid' } },
//       { $group: { _id: null, total: { $sum: '$totalAmount' } } }
//     ]);

//     const recentOrders = await Order.find()
//       .populate('user', 'name')
//       .sort('-createdAt')
//       .limit(5);

//     const recentUsers = await User.find({ role: 'customer' })
//       .sort('-createdAt')
//       .limit(5)
//       .select('-password');

//     const paymentMethodStats = await Order.aggregate([
//       { $group: { _id: '$paymentMethod', count: { $sum: 1 }, total: { $sum: '$totalAmount' } } }
//     ]);

//     const orderStatusStats = await Order.aggregate([
//       { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
//     ]);

//     res.json({
//       success: true,
//       data: {
//         totalProducts,
//         totalOrders,
//         totalUsers,
//         totalAdmins,
//         totalRevenue: revenueData[0]?.total || 0,
//         recentOrders,
//         recentUsers,
//         paymentMethodStats,
//         orderStatusStats,
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to get dashboard stats' });
//   }
// };

// // ============================================================
// //  CERTIFICATE MANAGEMENT
// // ============================================================

// export const getAllCertificates = async (req, res) => {
//   try {
//     const certificates = await Certificate.find().sort({ createdAt: -1 });
//     res.json({ success: true, data: certificates });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const getCertificateById = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }
//     res.json({ success: true, data: certificate });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createCertificate = async (req, res) => {
//   try {
//     const { certificateId, studentName, courseName, issueDate } = req.body;

//     if (!studentName?.trim()) {
//       return res.status(400).json({ success: false, message: 'Student name is required' });
//     }
//     if (!courseName?.trim()) {
//       return res.status(400).json({ success: false, message: 'Course name is required' });
//     }
//     if (!issueDate) {
//       return res.status(400).json({ success: false, message: 'Issue date is required' });
//     }
//     if (!req.file) {
//       return res.status(400).json({ success: false, message: 'Certificate image is required' });
//     }

//     let certificateIdValue = certificateId || `CERT-${Date.now()}`;

//     const existing = await Certificate.findOne({ certificateId: certificateIdValue });
//     if (existing) {
//       return res.status(400).json({ success: false, message: 'Certificate ID already exists' });
//     }

//     const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
//     const imageUrl = result.secure_url;

//     const certificate = await Certificate.create({
//       certificateId: certificateIdValue,
//       studentName: studentName.trim(),
//       courseName: courseName.trim(),
//       issueDate,
//       certificateImage: imageUrl,
//     });

//     res.status(201).json({
//       success: true,
//       data: certificate,
//       message: 'Certificate created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create certificate error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create certificate' });
//   }
// };

// export const updateCertificate = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }

//     if (req.body.studentName?.trim()) {
//       certificate.studentName = req.body.studentName.trim();
//     }
//     if (req.body.courseName?.trim()) {
//       certificate.courseName = req.body.courseName.trim();
//     }
//     if (req.body.issueDate) {
//       certificate.issueDate = req.body.issueDate;
//     }

//     if (req.file) {
//       const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
//       certificate.certificateImage = result.secure_url;
//     }

//     await certificate.save();

//     res.json({
//       success: true,
//       data: certificate,
//       message: 'Certificate updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update certificate error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update certificate' });
//   }
// };

// export const deleteCertificate = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }
//     await certificate.deleteOne();
//     res.json({ success: true, message: 'Certificate deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete certificate' });
//   }
// };

// // ============================================================
// //  RAZORPAY PAYMENT CONTROLLERS
// // ============================================================

// export const getRazorpayKey = async (req, res) => {
//   try {
//     if (!process.env.RAZORPAY_KEY_ID) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay key not configured'
//       });
//     }
//     res.json({
//       success: true,
//       keyId: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: 'Failed to get Razorpay key' });
//   }
// };

// export const createRazorpayOrder = async (req, res) => {
//   try {
//     const { amount, currency = 'INR' } = req.body;

//     const razorpay = getRazorpayInstance();
//     if (!razorpay) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay not configured'
//       });
//     }

//     const options = {
//       amount: Math.round(amount * 100),
//       currency: currency,
//       receipt: `receipt_${Date.now()}`,
//       payment_capture: 1,
//     };

//     const order = await razorpay.orders.create(options);

//     res.json({
//       success: true,
//       orderId: order.id,
//       amount: order.amount,
//       currency: order.currency,
//       keyId: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     console.error('Razorpay order creation error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create payment order'
//     });
//   }
// };

// export const verifyRazorpayPayment = async (req, res) => {
//   try {
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       orderData
//     } = req.body;

//     const body = razorpay_order_id + '|' + razorpay_payment_id;
//     const expectedSignature = crypto
//       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest('hex');

//     if (expectedSignature !== razorpay_signature) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid payment signature'
//       });
//     }

//     const newOrder = new Order({
//       ...orderData,
//       razorpayOrderId: razorpay_order_id,
//       razorpayPaymentId: razorpay_payment_id,
//       razorpaySignature: razorpay_signature,
//       paymentStatus: 'Paid',
//       paymentMethod: 'razorpay',
//     });

//     const savedOrder = await newOrder.save();

//     res.json({
//       success: true,
//       message: 'Payment verified and order created successfully',
//       order: savedOrder,
//     });
//   } catch (error) {
//     console.error('Payment verification error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to verify payment'
//     });
//   }
// };

// export const getPaymentDetails = async (req, res) => {
//   try {
//     const { paymentId } = req.params;

//     const razorpay = getRazorpayInstance();
//     if (!razorpay) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay not configured'
//       });
//     }

//     const payment = await razorpay.payments.fetch(paymentId);

//     res.json({
//       success: true,
//       payment,
//     });
//   } catch (error) {
//     console.error('Get payment details error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch payment details'
//     });
//   }
// };








// import Product from '../models/Product.js';
// import Category from '../models/Category.js';
// import Banner from '../models/Banner.js';
// import Order from '../models/Order.js';
// import User from '../models/User.js';
// import Certificate from '../models/Certificate.js';
// import slugify from 'slugify';
// import fs from 'fs';
// import Razorpay from 'razorpay';
// import crypto from 'crypto';
// import cloudinary from '../config/cloudinary.js';
// import streamifier from 'streamifier';

// // ============ RAZORPAY SETUP ============
// let razorpayInstance = null;

// const getRazorpayInstance = () => {
//   if (!razorpayInstance) {
//     if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
//       console.error('❌ Razorpay keys missing!');
//       return null;
//     }
//     console.log('✅ Initializing Razorpay');
//     razorpayInstance = new Razorpay({
//       key_id: process.env.RAZORPAY_KEY_ID,
//       key_secret: process.env.RAZORPAY_KEY_SECRET,
//     });
//   }
//   return razorpayInstance;
// };

// // ============================================================
// //  HELPER: Upload to Cloudinary (Auto-detects image/video)
// // ============================================================
// const uploadToCloudinary = (fileBuffer, originalname, mimetype) => {
//   return new Promise((resolve, reject) => {
//     const isVideo = mimetype.startsWith('video/');
//     const resourceType = isVideo ? 'video' : 'image';
//     const folder = isVideo ? 'ftprocess/products/videos' : 'ftprocess/products/images';

//     const transformation = isVideo
//       ? [{ width: 1920, height: 1080, crop: 'limit', quality: 'auto' }]
//       : [{ width: 1920, height: 1080, crop: 'limit', quality: 'auto' }];

//     const uploadStream = cloudinary.uploader.upload_stream(
//       {
//         folder: folder,
//         resource_type: resourceType,
//         transformation: transformation,
//         timeout: 120000,
//         chunk_size: 6000000,
//       },
//       (error, result) => {
//         if (error) {
//           console.error('❌ Cloudinary upload error:', error);
//           reject(error);
//         } else {
//           resolve(result);
//         }
//       }
//     );
//     streamifier.createReadStream(fileBuffer).pipe(uploadStream);
//   });
// };

// // ============================================================
// //  PRODUCT MANAGEMENT
// // ============================================================

// export const getAllProducts = async (req, res) => {
//   try {
//     const products = await Product.find()
//       .populate('category', 'name')
//       .sort({ createdAt: -1 });
//     res.json({ success: true, data: products });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createProduct = async (req, res) => {
//   try {
//     const { name, sellingPrice, mrp, description, category, subcategory, stock, sizes } = req.body;

//     // ✅ Validations
//     if (!name?.trim()) {
//       return res.status(400).json({ success: false, message: 'Product name is required' });
//     }
//     if (!sellingPrice || isNaN(sellingPrice) || Number(sellingPrice) <= 0) {
//       return res.status(400).json({ success: false, message: 'Valid selling price is required' });
//     }
//     if (!mrp || isNaN(mrp) || Number(mrp) <= 0) {
//       return res.status(400).json({ success: false, message: 'Valid MRP is required' });
//     }
//     if (Number(sellingPrice) > Number(mrp)) {
//       return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
//     }
//     if (!category) {
//       return res.status(400).json({ success: false, message: 'Category is required' });
//     }

//     const categoryExists = await Category.findById(category);
//     if (!categoryExists) {
//       return res.status(400).json({ success: false, message: 'Category does not exist' });
//     }

//     if (subcategory) {
//       const subExists = categoryExists.subcategories.some(
//         (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
//       );
//       if (!subExists) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
//       }
//     }

//     const existingProduct = await Product.findOne({
//       name: { $regex: new RegExp(`^${name}$`, 'i') }
//     });
//     if (existingProduct) {
//       return res.status(400).json({ success: false, message: 'Product already exists' });
//     }

//     const slug = slugify(name, { lower: true, strict: true, trim: true });

//     // ✅ sizes को array में बदलें
//     let sizesArray = [];
//     if (sizes) {
//       try {
//         sizesArray = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
//       } catch {
//         sizesArray = sizes.split(',').map(s => s.trim()).filter(Boolean);
//       }
//     }

//     // ✅ Media upload
//     const media = [];
//     const imageUrls = [];

//     if (req.files && req.files.length > 0) {
//       for (const file of req.files) {
//         try {
//           const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
//           const isVideo = file.mimetype.startsWith('video/');

//           const mediaItem = {
//             type: isVideo ? 'video' : 'image',
//             url: result.secure_url,
//             publicId: result.public_id,
//           };
//           if (isVideo && result.public_id) {
//             mediaItem.thumbnail = cloudinary.url(result.public_id, {
//               resource_type: 'video',
//               format: 'jpg',
//               transformation: [{ width: 300, height: 200, crop: 'fill' }],
//             });
//           }
//           media.push(mediaItem);
//           imageUrls.push(result.secure_url);
//         } catch (uploadError) {
//           console.error('Upload error for file:', file.originalname, uploadError);
//           return res.status(500).json({
//             success: false,
//             message: `Failed to upload file: ${file.originalname}`,
//           });
//         }
//       }
//     }

//     if (media.length === 0) {
//       return res.status(400).json({ success: false, message: 'At least one image or video required' });
//     }

//     // ✅ Create product with sizes
//     const product = await Product.create({
//       name: name.trim(),
//       slug,
//       sellingPrice: Number(sellingPrice),
//       mrp: Number(mrp),
//       description: description || '',
//       media,
//       images: imageUrls,
//       category,
//       subcategory: subcategory?.trim() || '',
//       stock: Number(stock) || 0,
//       isActive: true,
//       sizes: sizesArray, // ✅ sizes
//     });

//     await product.populate('category', 'name');

//     res.status(201).json({
//       success: true,
//       data: product,
//       message: 'Product created successfully',
//     });
//   } catch (error) {
//     console.error('❌ Create product error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create product' });
//   }
// };

// export const updateProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }

//     const { name, sellingPrice, mrp, description, category, subcategory, stock, isActive, sizes } = req.body;

//     // ✅ Update fields
//     if (name?.trim()) {
//       product.name = name.trim();
//       product.slug = slugify(name, { lower: true, strict: true, trim: true });
//     }
//     if (sellingPrice !== undefined) {
//       if (isNaN(sellingPrice) || Number(sellingPrice) < 0) {
//         return res.status(400).json({ success: false, message: 'Invalid selling price' });
//       }
//       product.sellingPrice = Number(sellingPrice);
//     }
//     if (mrp !== undefined) {
//       if (isNaN(mrp) || Number(mrp) < 0) {
//         return res.status(400).json({ success: false, message: 'Invalid MRP' });
//       }
//       product.mrp = Number(mrp);
//     }
//     if (product.sellingPrice > product.mrp) {
//       return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
//     }

//     if (description !== undefined) product.description = description;

//     if (category) {
//       const categoryExists = await Category.findById(category);
//       if (!categoryExists) {
//         return res.status(400).json({ success: false, message: 'Category does not exist' });
//       }
//       product.category = category;
//     }

//     if (subcategory !== undefined) {
//       if (subcategory) {
//         const targetCategoryId = category || product.category;
//         const categoryDoc = await Category.findById(targetCategoryId);
//         if (!categoryDoc) {
//           return res.status(400).json({ success: false, message: 'Category not found' });
//         }
//         const subExists = categoryDoc.subcategories.some(
//           (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
//         );
//         if (!subExists) {
//           return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
//         }
//         product.subcategory = subcategory.trim();
//       } else {
//         product.subcategory = '';
//       }
//     }

//     if (stock !== undefined) {
//       if (isNaN(stock) || Number(stock) < 0) {
//         return res.status(400).json({ success: false, message: 'Stock must be a non-negative number' });
//       }
//       product.stock = Number(stock);
//     }
//     if (isActive !== undefined) {
//       product.isActive = isActive === 'true' || isActive === true;
//     }

//     // ✅ Update sizes
//     if (sizes !== undefined) {
//       let sizesArray = [];
//       try {
//         sizesArray = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
//       } catch {
//         sizesArray = sizes.split(',').map(s => s.trim()).filter(Boolean);
//       }
//       product.sizes = sizesArray;
//     }

//     // ✅ Media upload (append new files)
//     if (req.files && req.files.length > 0) {
//       const newMedia = [];
//       const newImageUrls = [];

//       for (const file of req.files) {
//         try {
//           const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
//           const isVideo = file.mimetype.startsWith('video/');

//           const mediaItem = {
//             type: isVideo ? 'video' : 'image',
//             url: result.secure_url,
//             publicId: result.public_id,
//           };
//           if (isVideo && result.public_id) {
//             mediaItem.thumbnail = cloudinary.url(result.public_id, {
//               resource_type: 'video',
//               format: 'jpg',
//               transformation: [{ width: 300, height: 200, crop: 'fill' }],
//             });
//           }
//           newMedia.push(mediaItem);
//           newImageUrls.push(result.secure_url);
//         } catch (uploadError) {
//           console.error('Upload error for file:', file.originalname, uploadError);
//           return res.status(500).json({
//             success: false,
//             message: `Failed to upload file: ${file.originalname}`,
//           });
//         }
//       }

//       product.media = [...(product.media || []), ...newMedia];
//       product.images = [...(product.images || []), ...newImageUrls];
//     }

//     await product.save();
//     await product.populate('category', 'name');

//     res.json({
//       success: true,
//       data: product,
//       message: 'Product updated successfully',
//     });
//   } catch (error) {
//     console.error('❌ Update product error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update product' });
//   }
// };

// export const deleteProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }
//     await product.deleteOne();
//     res.json({ success: true, message: 'Product deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete product' });
//   }
// };

// // ============================================================
// //  CATEGORY MANAGEMENT
// // ============================================================

// export const getAllCategories = async (req, res) => {
//   try {
//     const categories = await Category.find().sort({ createdAt: -1 });
//     res.json({ success: true, data: categories });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createCategory = async (req, res) => {
//   try {
//     const { name, subcategories } = req.body;

//     if (!name?.trim()) {
//       return res.status(400).json({ success: false, message: 'Category name is required' });
//     }

//     const existingCategory = await Category.findOne({
//       name: { $regex: new RegExp(`^${name}$`, 'i') }
//     });
//     if (existingCategory) {
//       return res.status(400).json({ success: false, message: 'Category already exists' });
//     }

//     const slug = slugify(name, { lower: true, strict: true, trim: true });

//     let subcategoriesArray = [];
//     if (subcategories) {
//       try {
//         const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
//         if (Array.isArray(parsed)) {
//           subcategoriesArray = parsed.map((sub) => ({
//             name: sub.name?.trim(),
//             slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
//             isActive: sub.isActive !== undefined ? sub.isActive : true,
//           })).filter(sub => sub.name);
//         }
//       } catch (err) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
//       }
//     }

//     const category = await Category.create({
//       name: name.trim(),
//       slug,
//       subcategories: subcategoriesArray,
//       isActive: true,
//     });

//     res.status(201).json({
//       success: true,
//       data: category,
//       message: 'Category created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create category error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create category' });
//   }
// };

// export const updateCategory = async (req, res) => {
//   try {
//     const category = await Category.findById(req.params.id);
//     if (!category) {
//       return res.status(404).json({ success: false, message: 'Category not found' });
//     }

//     const { name, subcategories, isActive } = req.body;

//     if (name?.trim()) {
//       category.name = name.trim();
//       category.slug = slugify(name, { lower: true, strict: true, trim: true });
//     }

//     if (isActive !== undefined) {
//       category.isActive = isActive === 'true' || isActive === true;
//     }

//     if (subcategories !== undefined) {
//       try {
//         const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
//         if (Array.isArray(parsed)) {
//           category.subcategories = parsed.map((sub) => ({
//             name: sub.name?.trim(),
//             slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
//             isActive: sub.isActive !== undefined ? sub.isActive : true,
//           })).filter(sub => sub.name);
//         } else {
//           return res.status(400).json({ success: false, message: 'subcategories must be an array' });
//         }
//       } catch (err) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
//       }
//     }

//     await category.save();

//     res.json({
//       success: true,
//       data: category,
//       message: 'Category updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update category error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update category' });
//   }
// };

// export const deleteCategory = async (req, res) => {
//   try {
//     const category = await Category.findById(req.params.id);
//     if (!category) {
//       return res.status(404).json({ success: false, message: 'Category not found' });
//     }

//     const productsCount = await Product.countDocuments({ category: req.params.id });
//     if (productsCount > 0) {
//       return res.status(400).json({
//         success: false,
//         message: `Cannot delete category. ${productsCount} product(s) exist in this category.`
//       });
//     }

//     await category.deleteOne();
//     res.json({ success: true, message: 'Category deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete category' });
//   }
// };

// // ============================================================
// //  BANNER MANAGEMENT
// // ============================================================

// export const getAllBanners = async (req, res) => {
//   try {
//     const banners = await Banner.find()
//       .populate('category', 'name')
//       .sort({ order: 1, createdAt: -1 });
//     res.json({ success: true, data: banners });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createBanner = async (req, res) => {
//   try {
//     console.log('📁 req.file:', req.file);
//     console.log('📁 req.body:', req.body);

//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'Banner media (image or video) is required'
//       });
//     }

//     const result = await uploadToCloudinary(
//       req.file.buffer,
//       req.file.originalname,
//       req.file.mimetype
//     );

//     const isVideo = req.file.mimetype.startsWith('video/');
//     const media = {
//       type: isVideo ? 'video' : 'image',
//       url: result.secure_url,
//       publicId: result.public_id,
//     };
//     if (isVideo) {
//       media.thumbnail = cloudinary.url(result.public_id, {
//         resource_type: 'video',
//         format: 'jpg',
//         transformation: [{ width: 600, height: 400, crop: 'fill' }],
//       });
//     }

//     const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

//     const bannerData = {
//       media,
//       image: result.secure_url,
//       isActive: isActive === 'true' || isActive === true || true,
//       order: parseInt(order) || 0,
//     };

//     if (title) bannerData.title = title;
//     if (subtitle) bannerData.subtitle = subtitle;
//     if (buttonText) bannerData.buttonText = buttonText;
//     if (buttonLink) bannerData.buttonLink = buttonLink;
//     if (category && category !== '' && category !== 'undefined') {
//       bannerData.category = category;
//     }

//     const banner = await Banner.create(bannerData);

//     if (banner.category) {
//       await banner.populate('category', 'name');
//     }

//     res.status(201).json({
//       success: true,
//       data: banner,
//       message: 'Banner created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create banner error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create banner' });
//   }
// };

// export const updateBanner = async (req, res) => {
//   try {
//     const banner = await Banner.findById(req.params.id);
//     if (!banner) {
//       return res.status(404).json({ success: false, message: 'Banner not found' });
//     }

//     const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

//     if (category !== undefined) banner.category = category;
//     if (title !== undefined) banner.title = title;
//     if (subtitle !== undefined) banner.subtitle = subtitle;
//     if (buttonText !== undefined) banner.buttonText = buttonText;
//     if (buttonLink !== undefined) banner.buttonLink = buttonLink;
//     if (order !== undefined) banner.order = parseInt(order);
//     if (isActive !== undefined) {
//       banner.isActive = isActive === 'true' || isActive === true;
//     }

//     if (req.file) {
//       const result = await uploadToCloudinary(
//         req.file.buffer,
//         req.file.originalname,
//         req.file.mimetype
//       );
//       const isVideo = req.file.mimetype.startsWith('video/');
//       const media = {
//         type: isVideo ? 'video' : 'image',
//         url: result.secure_url,
//         publicId: result.public_id,
//       };
//       if (isVideo) {
//         media.thumbnail = cloudinary.url(result.public_id, {
//           resource_type: 'video',
//           format: 'jpg',
//           transformation: [{ width: 600, height: 400, crop: 'fill' }],
//         });
//       }
//       banner.media = media;
//       banner.image = result.secure_url;
//     }

//     await banner.save();

//     if (banner.category) {
//       await banner.populate('category', 'name');
//     }

//     res.json({
//       success: true,
//       data: banner,
//       message: 'Banner updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update banner error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update banner' });
//   }
// };

// export const deleteBanner = async (req, res) => {
//   try {
//     const banner = await Banner.findById(req.params.id);
//     if (!banner) {
//       return res.status(404).json({ success: false, message: 'Banner not found' });
//     }
//     await banner.deleteOne();
//     res.json({ success: true, message: 'Banner deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete banner' });
//   }
// };

// // ============================================================
// //  ORDER MANAGEMENT
// // ============================================================

// export const getAllOrders = async (req, res) => {
//   try {
//     const orders = await Order.find()
//       .populate('user', 'name email')
//       .populate('items.product', 'name images')
//       .sort('-createdAt');
//     res.json({ success: true, data: orders });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const updateOrderStatus = async (req, res) => {
//   try {
//     const { orderStatus } = req.body;
//     const order = await Order.findById(req.params.id);
//     if (!order) {
//       return res.status(404).json({ success: false, message: 'Order not found' });
//     }
//     order.orderStatus = orderStatus;
//     await order.save();
//     res.json({
//       success: true,
//       data: order,
//       message: 'Order status updated successfully'
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to update order status' });
//   }
// };

// // ============================================================
// //  USER MANAGEMENT
// // ============================================================

// export const getAllUsers = async (req, res) => {
//   try {
//     const users = await User.find({}).select('-password');
//     res.json({ success: true, data: users });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const updateUserStatus = async (req, res) => {
//   try {
//     const { isActive } = req.body;
//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({ success: false, message: 'User not found' });
//     }
//     user.isActive = isActive === 'true' || isActive === true;
//     await user.save();
//     res.json({
//       success: true,
//       message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to update user status' });
//   }
// };

// export const deleteUser = async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({ success: false, message: 'User not found' });
//     }
//     await user.deleteOne();
//     res.json({ success: true, message: 'User deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete user' });
//   }
// };

// // ============================================================
// //  DASHBOARD STATS
// // ============================================================

// export const getDashboardStats = async (req, res) => {
//   try {
//     const totalProducts = await Product.countDocuments();
//     const totalOrders = await Order.countDocuments();
//     const totalUsers = await User.countDocuments({ role: 'customer' });
//     const totalAdmins = await User.countDocuments({ role: 'admin' });

//     const revenueData = await Order.aggregate([
//       { $match: { paymentStatus: 'Paid' } },
//       { $group: { _id: null, total: { $sum: '$totalAmount' } } }
//     ]);

//     const recentOrders = await Order.find()
//       .populate('user', 'name')
//       .sort('-createdAt')
//       .limit(5);

//     const recentUsers = await User.find({ role: 'customer' })
//       .sort('-createdAt')
//       .limit(5)
//       .select('-password');

//     const paymentMethodStats = await Order.aggregate([
//       { $group: { _id: '$paymentMethod', count: { $sum: 1 }, total: { $sum: '$totalAmount' } } }
//     ]);

//     const orderStatusStats = await Order.aggregate([
//       { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
//     ]);

//     res.json({
//       success: true,
//       data: {
//         totalProducts,
//         totalOrders,
//         totalUsers,
//         totalAdmins,
//         totalRevenue: revenueData[0]?.total || 0,
//         recentOrders,
//         recentUsers,
//         paymentMethodStats,
//         orderStatusStats,
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to get dashboard stats' });
//   }
// };

// // ============================================================
// //  CERTIFICATE MANAGEMENT
// // ============================================================

// export const getAllCertificates = async (req, res) => {
//   try {
//     const certificates = await Certificate.find().sort({ createdAt: -1 });
//     res.json({ success: true, data: certificates });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const getCertificateById = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }
//     res.json({ success: true, data: certificate });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createCertificate = async (req, res) => {
//   try {
//     const { certificateId, studentName, courseName, issueDate } = req.body;

//     if (!studentName?.trim()) {
//       return res.status(400).json({ success: false, message: 'Student name is required' });
//     }
//     if (!courseName?.trim()) {
//       return res.status(400).json({ success: false, message: 'Course name is required' });
//     }
//     if (!issueDate) {
//       return res.status(400).json({ success: false, message: 'Issue date is required' });
//     }
//     if (!req.file) {
//       return res.status(400).json({ success: false, message: 'Certificate image is required' });
//     }

//     let certificateIdValue = certificateId || `CERT-${Date.now()}`;

//     const existing = await Certificate.findOne({ certificateId: certificateIdValue });
//     if (existing) {
//       return res.status(400).json({ success: false, message: 'Certificate ID already exists' });
//     }

//     const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
//     const imageUrl = result.secure_url;

//     const certificate = await Certificate.create({
//       certificateId: certificateIdValue,
//       studentName: studentName.trim(),
//       courseName: courseName.trim(),
//       issueDate,
//       certificateImage: imageUrl,
//     });

//     res.status(201).json({
//       success: true,
//       data: certificate,
//       message: 'Certificate created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create certificate error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create certificate' });
//   }
// };

// export const updateCertificate = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }

//     if (req.body.studentName?.trim()) {
//       certificate.studentName = req.body.studentName.trim();
//     }
//     if (req.body.courseName?.trim()) {
//       certificate.courseName = req.body.courseName.trim();
//     }
//     if (req.body.issueDate) {
//       certificate.issueDate = req.body.issueDate;
//     }

//     if (req.file) {
//       const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
//       certificate.certificateImage = result.secure_url;
//     }

//     await certificate.save();

//     res.json({
//       success: true,
//       data: certificate,
//       message: 'Certificate updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update certificate error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update certificate' });
//   }
// };

// export const deleteCertificate = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }
//     await certificate.deleteOne();
//     res.json({ success: true, message: 'Certificate deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete certificate' });
//   }
// };

// // ============================================================
// //  RAZORPAY PAYMENT CONTROLLERS
// // ============================================================

// export const getRazorpayKey = async (req, res) => {
//   try {
//     if (!process.env.RAZORPAY_KEY_ID) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay key not configured'
//       });
//     }
//     res.json({
//       success: true,
//       keyId: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: 'Failed to get Razorpay key' });
//   }
// };

// export const createRazorpayOrder = async (req, res) => {
//   try {
//     const { amount, currency = 'INR' } = req.body;

//     const razorpay = getRazorpayInstance();
//     if (!razorpay) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay not configured'
//       });
//     }

//     const options = {
//       amount: Math.round(amount * 100),
//       currency: currency,
//       receipt: `receipt_${Date.now()}`,
//       payment_capture: 1,
//     };

//     const order = await razorpay.orders.create(options);

//     res.json({
//       success: true,
//       orderId: order.id,
//       amount: order.amount,
//       currency: order.currency,
//       keyId: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     console.error('Razorpay order creation error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create payment order'
//     });
//   }
// };

// export const verifyRazorpayPayment = async (req, res) => {
//   try {
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       orderData
//     } = req.body;

//     const body = razorpay_order_id + '|' + razorpay_payment_id;
//     const expectedSignature = crypto
//       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest('hex');

//     if (expectedSignature !== razorpay_signature) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid payment signature'
//       });
//     }

//     const newOrder = new Order({
//       ...orderData,
//       razorpayOrderId: razorpay_order_id,
//       razorpayPaymentId: razorpay_payment_id,
//       razorpaySignature: razorpay_signature,
//       paymentStatus: 'Paid',
//       paymentMethod: 'razorpay',
//     });

//     const savedOrder = await newOrder.save();

//     res.json({
//       success: true,
//       message: 'Payment verified and order created successfully',
//       order: savedOrder,
//     });
//   } catch (error) {
//     console.error('Payment verification error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to verify payment'
//     });
//   }
// };

// export const getPaymentDetails = async (req, res) => {
//   try {
//     const { paymentId } = req.params;

//     const razorpay = getRazorpayInstance();
//     if (!razorpay) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay not configured'
//       });
//     }

//     const payment = await razorpay.payments.fetch(paymentId);

//     res.json({
//       success: true,
//       payment,
//     });
//   } catch (error) {
//     console.error('Get payment details error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch payment details'
//     });
//   }
// };






// import Product from '../models/Product.js';
// import Category from '../models/Category.js';
// import Banner from '../models/Banner.js';
// import Order from '../models/Order.js';
// import User from '../models/User.js';
// import Certificate from '../models/Certificate.js';
// import slugify from 'slugify';
// import fs from 'fs';
// import Razorpay from 'razorpay';
// import crypto from 'crypto';
// import cloudinary from '../config/cloudinary.js';
// import streamifier from 'streamifier';

// // ============ RAZORPAY SETUP ============
// let razorpayInstance = null;

// const getRazorpayInstance = () => {
//   if (!razorpayInstance) {
//     if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
//       console.error('❌ Razorpay keys missing!');
//       return null;
//     }
//     console.log('✅ Initializing Razorpay');
//     razorpayInstance = new Razorpay({
//       key_id: process.env.RAZORPAY_KEY_ID,
//       key_secret: process.env.RAZORPAY_KEY_SECRET,
//     });
//   }
//   return razorpayInstance;
// };

// // ============================================================
// //  HELPER: Upload to Cloudinary (Auto-detects image/video)
// // ============================================================
// const uploadToCloudinary = (fileBuffer, originalname, mimetype) => {
//   return new Promise((resolve, reject) => {
//     const isVideo = mimetype.startsWith('video/');
//     const resourceType = isVideo ? 'video' : 'image';
//     const folder = isVideo ? 'ftprocess/products/videos' : 'ftprocess/products/images';

//     const transformation = isVideo
//       ? [{ width: 1920, height: 1080, crop: 'limit', quality: 'auto' }]
//       : [{ width: 1920, height: 1080, crop: 'limit', quality: 'auto' }];

//     const uploadStream = cloudinary.uploader.upload_stream(
//       {
//         folder: folder,
//         resource_type: resourceType,
//         transformation: transformation,
//         timeout: 120000,
//         chunk_size: 6000000,
//       },
//       (error, result) => {
//         if (error) {
//           console.error('❌ Cloudinary upload error:', error);
//           reject(error);
//         } else {
//           resolve(result);
//         }
//       }
//     );
//     streamifier.createReadStream(fileBuffer).pipe(uploadStream);
//   });
// };

// // ============================================================
// //  PRODUCT MANAGEMENT
// // ============================================================

// export const getAllProducts = async (req, res) => {
//   try {
//     const products = await Product.find()
//       .populate('category', 'name')
//       .sort({ createdAt: -1 });
//     res.json({ success: true, data: products });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createProduct = async (req, res) => {
//   try {
//     const { name, sellingPrice, mrp, description, category, subcategory, stock, sizes } = req.body;

//     // ✅ Validations
//     if (!name?.trim()) {
//       return res.status(400).json({ success: false, message: 'Product name is required' });
//     }
//     if (!sellingPrice || isNaN(sellingPrice) || Number(sellingPrice) <= 0) {
//       return res.status(400).json({ success: false, message: 'Valid selling price is required' });
//     }
//     if (!mrp || isNaN(mrp) || Number(mrp) <= 0) {
//       return res.status(400).json({ success: false, message: 'Valid MRP is required' });
//     }
//     if (Number(sellingPrice) > Number(mrp)) {
//       return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
//     }
//     if (!category) {
//       return res.status(400).json({ success: false, message: 'Category is required' });
//     }

//     const categoryExists = await Category.findById(category);
//     if (!categoryExists) {
//       return res.status(400).json({ success: false, message: 'Category does not exist' });
//     }

//     if (subcategory) {
//       const subExists = categoryExists.subcategories.some(
//         (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
//       );
//       if (!subExists) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
//       }
//     }

//     const existingProduct = await Product.findOne({
//       name: { $regex: new RegExp(`^${name}$`, 'i') }
//     });
//     if (existingProduct) {
//       return res.status(400).json({ success: false, message: 'Product already exists' });
//     }

//     const slug = slugify(name, { lower: true, strict: true, trim: true });

//     // ✅ sizes को array में बदलें
//     let sizesArray = [];
//     if (sizes) {
//       try {
//         sizesArray = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
//       } catch {
//         sizesArray = sizes.split(',').map(s => s.trim()).filter(Boolean);
//       }
//     }

//     // ✅ Media upload
//     const media = [];
//     const imageUrls = [];

//     if (req.files && req.files.length > 0) {
//       for (const file of req.files) {
//         try {
//           const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
//           const isVideo = file.mimetype.startsWith('video/');

//           const mediaItem = {
//             type: isVideo ? 'video' : 'image',
//             url: result.secure_url,
//             publicId: result.public_id,
//           };
//           if (isVideo && result.public_id) {
//             mediaItem.thumbnail = cloudinary.url(result.public_id, {
//               resource_type: 'video',
//               format: 'jpg',
//               transformation: [{ width: 300, height: 200, crop: 'fill' }],
//             });
//           }
//           media.push(mediaItem);
//           imageUrls.push(result.secure_url);
//         } catch (uploadError) {
//           console.error('Upload error for file:', file.originalname, uploadError);
//           return res.status(500).json({
//             success: false,
//             message: `Failed to upload file: ${file.originalname}`,
//           });
//         }
//       }
//     }

//     if (media.length === 0) {
//       return res.status(400).json({ success: false, message: 'At least one image or video required' });
//     }

//     // ✅ Create product with sizes
//     const product = await Product.create({
//       name: name.trim(),
//       slug,
//       sellingPrice: Number(sellingPrice),
//       mrp: Number(mrp),
//       description: description || '',
//       media,
//       images: imageUrls,
//       category,
//       subcategory: subcategory?.trim() || '',
//       stock: Number(stock) || 0,
//       isActive: true,
//       sizes: sizesArray,
//     });

//     await product.populate('category', 'name');

//     res.status(201).json({
//       success: true,
//       data: product,
//       message: 'Product created successfully',
//     });
//   } catch (error) {
//     console.error('❌ Create product error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create product' });
//   }
// };

// // ============================================================
// //  🔥 FIXED updateProduct – handles media removal via mediaToKeep
// // ============================================================
// export const updateProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }

//     const { 
//       name, sellingPrice, mrp, description, category, subcategory, 
//       stock, isActive, sizes, mediaToKeep 
//     } = req.body;

//     // ---------- Basic Fields ----------
//     if (name?.trim()) {
//       product.name = name.trim();
//       product.slug = slugify(name, { lower: true, strict: true, trim: true });
//     }
//     if (sellingPrice !== undefined) {
//       if (isNaN(sellingPrice) || Number(sellingPrice) < 0) {
//         return res.status(400).json({ success: false, message: 'Invalid selling price' });
//       }
//       product.sellingPrice = Number(sellingPrice);
//     }
//     if (mrp !== undefined) {
//       if (isNaN(mrp) || Number(mrp) < 0) {
//         return res.status(400).json({ success: false, message: 'Invalid MRP' });
//       }
//       product.mrp = Number(mrp);
//     }
//     if (product.sellingPrice > product.mrp) {
//       return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
//     }
//     if (description !== undefined) product.description = description;

//     if (category) {
//       const categoryExists = await Category.findById(category);
//       if (!categoryExists) {
//         return res.status(400).json({ success: false, message: 'Category does not exist' });
//       }
//       product.category = category;
//     }

//     if (subcategory !== undefined) {
//       if (subcategory) {
//         const targetCategoryId = category || product.category;
//         const categoryDoc = await Category.findById(targetCategoryId);
//         if (!categoryDoc) {
//           return res.status(400).json({ success: false, message: 'Category not found' });
//         }
//         const subExists = categoryDoc.subcategories.some(
//           (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
//         );
//         if (!subExists) {
//           return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
//         }
//         product.subcategory = subcategory.trim();
//       } else {
//         product.subcategory = '';
//       }
//     }

//     if (stock !== undefined) {
//       if (isNaN(stock) || Number(stock) < 0) {
//         return res.status(400).json({ success: false, message: 'Stock must be a non-negative number' });
//       }
//       product.stock = Number(stock);
//     }
//     if (isActive !== undefined) {
//       product.isActive = isActive === 'true' || isActive === true;
//     }

//     // ---------- Update sizes ----------
//     if (sizes !== undefined) {
//       let sizesArray = [];
//       try {
//         sizesArray = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
//       } catch {
//         sizesArray = sizes.split(',').map(s => s.trim()).filter(Boolean);
//       }
//       product.sizes = sizesArray;
//     }

//     // ============================================================
//     // ✅ 🔥 CRITICAL FIX: Handle media removal using mediaToKeep
//     // ============================================================
//     let keepList = [];
//     if (mediaToKeep) {
//       try {
//         keepList = typeof mediaToKeep === 'string' ? JSON.parse(mediaToKeep) : mediaToKeep;
//       } catch {
//         keepList = [];
//       }
//     }

//     // Remove media that are NOT in keepList
//     if (product.media && product.media.length > 0) {
//       const toDelete = product.media.filter(item => {
//         const identifier = item.publicId || item.url;
//         return !keepList.includes(identifier);
//       });

//       // Delete from Cloudinary
//       for (const item of toDelete) {
//         if (item.publicId) {
//           try {
//             await cloudinary.uploader.destroy(item.publicId, {
//               resource_type: item.type === 'video' ? 'video' : 'image',
//             });
//           } catch (err) {
//             console.error('Failed to delete from Cloudinary:', err);
//           }
//         }
//       }

//       product.media = product.media.filter(item => {
//         const identifier = item.publicId || item.url;
//         return keepList.includes(identifier);
//       });
//     }

//     // Update legacy images array
//     if (product.media && product.media.length > 0) {
//       product.images = product.media.map(item => item.url);
//     } else {
//       product.images = [];
//     }

//     // ---------- Upload new media (append) ----------
//     if (req.files && req.files.length > 0) {
//       const newMedia = [];
//       const newImageUrls = [];

//       for (const file of req.files) {
//         try {
//           const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
//           const isVideo = file.mimetype.startsWith('video/');

//           const mediaItem = {
//             type: isVideo ? 'video' : 'image',
//             url: result.secure_url,
//             publicId: result.public_id,
//           };
//           if (isVideo && result.public_id) {
//             mediaItem.thumbnail = cloudinary.url(result.public_id, {
//               resource_type: 'video',
//               format: 'jpg',
//               transformation: [{ width: 300, height: 200, crop: 'fill' }],
//             });
//           }
//           newMedia.push(mediaItem);
//           newImageUrls.push(result.secure_url);
//         } catch (uploadError) {
//           console.error('Upload error for file:', file.originalname, uploadError);
//           return res.status(500).json({
//             success: false,
//             message: `Failed to upload file: ${file.originalname}`,
//           });
//         }
//       }

//       product.media = [...(product.media || []), ...newMedia];
//       product.images = [...(product.images || []), ...newImageUrls];
//     }

//     // Final validation – at least one media item
//     if (!product.media || product.media.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'Product must have at least one image or video'
//       });
//     }

//     await product.save();
//     await product.populate('category', 'name');

//     res.json({
//       success: true,
//       data: product,
//       message: 'Product updated successfully',
//     });
//   } catch (error) {
//     console.error('❌ Update product error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update product' });
//   }
// };

// export const deleteProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }
//     await product.deleteOne();
//     res.json({ success: true, message: 'Product deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete product' });
//   }
// };

// // ============================================================
// //  CATEGORY MANAGEMENT
// // ============================================================

// export const getAllCategories = async (req, res) => {
//   try {
//     const categories = await Category.find().sort({ createdAt: -1 });
//     res.json({ success: true, data: categories });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createCategory = async (req, res) => {
//   try {
//     const { name, subcategories } = req.body;

//     if (!name?.trim()) {
//       return res.status(400).json({ success: false, message: 'Category name is required' });
//     }

//     const existingCategory = await Category.findOne({
//       name: { $regex: new RegExp(`^${name}$`, 'i') }
//     });
//     if (existingCategory) {
//       return res.status(400).json({ success: false, message: 'Category already exists' });
//     }

//     const slug = slugify(name, { lower: true, strict: true, trim: true });

//     let subcategoriesArray = [];
//     if (subcategories) {
//       try {
//         const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
//         if (Array.isArray(parsed)) {
//           subcategoriesArray = parsed.map((sub) => ({
//             name: sub.name?.trim(),
//             slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
//             isActive: sub.isActive !== undefined ? sub.isActive : true,
//           })).filter(sub => sub.name);
//         }
//       } catch (err) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
//       }
//     }

//     const category = await Category.create({
//       name: name.trim(),
//       slug,
//       subcategories: subcategoriesArray,
//       isActive: true,
//     });

//     res.status(201).json({
//       success: true,
//       data: category,
//       message: 'Category created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create category error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create category' });
//   }
// };

// export const updateCategory = async (req, res) => {
//   try {
//     const category = await Category.findById(req.params.id);
//     if (!category) {
//       return res.status(404).json({ success: false, message: 'Category not found' });
//     }

//     const { name, subcategories, isActive } = req.body;

//     if (name?.trim()) {
//       category.name = name.trim();
//       category.slug = slugify(name, { lower: true, strict: true, trim: true });
//     }

//     if (isActive !== undefined) {
//       category.isActive = isActive === 'true' || isActive === true;
//     }

//     if (subcategories !== undefined) {
//       try {
//         const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
//         if (Array.isArray(parsed)) {
//           category.subcategories = parsed.map((sub) => ({
//             name: sub.name?.trim(),
//             slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
//             isActive: sub.isActive !== undefined ? sub.isActive : true,
//           })).filter(sub => sub.name);
//         } else {
//           return res.status(400).json({ success: false, message: 'subcategories must be an array' });
//         }
//       } catch (err) {
//         return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
//       }
//     }

//     await category.save();

//     res.json({
//       success: true,
//       data: category,
//       message: 'Category updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update category error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update category' });
//   }
// };

// export const deleteCategory = async (req, res) => {
//   try {
//     const category = await Category.findById(req.params.id);
//     if (!category) {
//       return res.status(404).json({ success: false, message: 'Category not found' });
//     }

//     const productsCount = await Product.countDocuments({ category: req.params.id });
//     if (productsCount > 0) {
//       return res.status(400).json({
//         success: false,
//         message: `Cannot delete category. ${productsCount} product(s) exist in this category.`
//       });
//     }

//     await category.deleteOne();
//     res.json({ success: true, message: 'Category deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete category' });
//   }
// };

// // ============================================================
// //  BANNER MANAGEMENT
// // ============================================================

// export const getAllBanners = async (req, res) => {
//   try {
//     const banners = await Banner.find()
//       .populate('category', 'name')
//       .sort({ order: 1, createdAt: -1 });
//     res.json({ success: true, data: banners });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createBanner = async (req, res) => {
//   try {
//     console.log('📁 req.file:', req.file);
//     console.log('📁 req.body:', req.body);

//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'Banner media (image or video) is required'
//       });
//     }

//     const result = await uploadToCloudinary(
//       req.file.buffer,
//       req.file.originalname,
//       req.file.mimetype
//     );

//     const isVideo = req.file.mimetype.startsWith('video/');
//     const media = {
//       type: isVideo ? 'video' : 'image',
//       url: result.secure_url,
//       publicId: result.public_id,
//     };
//     if (isVideo) {
//       media.thumbnail = cloudinary.url(result.public_id, {
//         resource_type: 'video',
//         format: 'jpg',
//         transformation: [{ width: 600, height: 400, crop: 'fill' }],
//       });
//     }

//     const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

//     const bannerData = {
//       media,
//       image: result.secure_url,
//       isActive: isActive === 'true' || isActive === true || true,
//       order: parseInt(order) || 0,
//     };

//     if (title) bannerData.title = title;
//     if (subtitle) bannerData.subtitle = subtitle;
//     if (buttonText) bannerData.buttonText = buttonText;
//     if (buttonLink) bannerData.buttonLink = buttonLink;
//     if (category && category !== '' && category !== 'undefined') {
//       bannerData.category = category;
//     }

//     const banner = await Banner.create(bannerData);

//     if (banner.category) {
//       await banner.populate('category', 'name');
//     }

//     res.status(201).json({
//       success: true,
//       data: banner,
//       message: 'Banner created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create banner error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create banner' });
//   }
// };

// export const updateBanner = async (req, res) => {
//   try {
//     const banner = await Banner.findById(req.params.id);
//     if (!banner) {
//       return res.status(404).json({ success: false, message: 'Banner not found' });
//     }

//     const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

//     if (category !== undefined) banner.category = category;
//     if (title !== undefined) banner.title = title;
//     if (subtitle !== undefined) banner.subtitle = subtitle;
//     if (buttonText !== undefined) banner.buttonText = buttonText;
//     if (buttonLink !== undefined) banner.buttonLink = buttonLink;
//     if (order !== undefined) banner.order = parseInt(order);
//     if (isActive !== undefined) {
//       banner.isActive = isActive === 'true' || isActive === true;
//     }

//     if (req.file) {
//       const result = await uploadToCloudinary(
//         req.file.buffer,
//         req.file.originalname,
//         req.file.mimetype
//       );
//       const isVideo = req.file.mimetype.startsWith('video/');
//       const media = {
//         type: isVideo ? 'video' : 'image',
//         url: result.secure_url,
//         publicId: result.public_id,
//       };
//       if (isVideo) {
//         media.thumbnail = cloudinary.url(result.public_id, {
//           resource_type: 'video',
//           format: 'jpg',
//           transformation: [{ width: 600, height: 400, crop: 'fill' }],
//         });
//       }
//       banner.media = media;
//       banner.image = result.secure_url;
//     }

//     await banner.save();

//     if (banner.category) {
//       await banner.populate('category', 'name');
//     }

//     res.json({
//       success: true,
//       data: banner,
//       message: 'Banner updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update banner error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update banner' });
//   }
// };

// export const deleteBanner = async (req, res) => {
//   try {
//     const banner = await Banner.findById(req.params.id);
//     if (!banner) {
//       return res.status(404).json({ success: false, message: 'Banner not found' });
//     }
//     await banner.deleteOne();
//     res.json({ success: true, message: 'Banner deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete banner' });
//   }
// };

// // ============================================================
// //  ORDER MANAGEMENT
// // ============================================================

// export const getAllOrders = async (req, res) => {
//   try {
//     const orders = await Order.find()
//       .populate('user', 'name email')
//       .populate('items.product', 'name images')
//       .sort('-createdAt');
//     res.json({ success: true, data: orders });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const updateOrderStatus = async (req, res) => {
//   try {
//     const { orderStatus } = req.body;
//     const order = await Order.findById(req.params.id);
//     if (!order) {
//       return res.status(404).json({ success: false, message: 'Order not found' });
//     }
//     order.orderStatus = orderStatus;
//     await order.save();
//     res.json({
//       success: true,
//       data: order,
//       message: 'Order status updated successfully'
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to update order status' });
//   }
// };

// // ============================================================
// //  USER MANAGEMENT
// // ============================================================

// export const getAllUsers = async (req, res) => {
//   try {
//     const users = await User.find({}).select('-password');
//     res.json({ success: true, data: users });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const updateUserStatus = async (req, res) => {
//   try {
//     const { isActive } = req.body;
//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({ success: false, message: 'User not found' });
//     }
//     user.isActive = isActive === 'true' || isActive === true;
//     await user.save();
//     res.json({
//       success: true,
//       message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to update user status' });
//   }
// };

// export const deleteUser = async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id);
//     if (!user) {
//       return res.status(404).json({ success: false, message: 'User not found' });
//     }
//     await user.deleteOne();
//     res.json({ success: true, message: 'User deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete user' });
//   }
// };

// // ============================================================
// //  DASHBOARD STATS
// // ============================================================

// export const getDashboardStats = async (req, res) => {
//   try {
//     const totalProducts = await Product.countDocuments();
//     const totalOrders = await Order.countDocuments();
//     const totalUsers = await User.countDocuments({ role: 'customer' });
//     const totalAdmins = await User.countDocuments({ role: 'admin' });

//     const revenueData = await Order.aggregate([
//       { $match: { paymentStatus: 'Paid' } },
//       { $group: { _id: null, total: { $sum: '$totalAmount' } } }
//     ]);

//     const recentOrders = await Order.find()
//       .populate('user', 'name')
//       .sort('-createdAt')
//       .limit(5);

//     const recentUsers = await User.find({ role: 'customer' })
//       .sort('-createdAt')
//       .limit(5)
//       .select('-password');

//     const paymentMethodStats = await Order.aggregate([
//       { $group: { _id: '$paymentMethod', count: { $sum: 1 }, total: { $sum: '$totalAmount' } } }
//     ]);

//     const orderStatusStats = await Order.aggregate([
//       { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
//     ]);

//     res.json({
//       success: true,
//       data: {
//         totalProducts,
//         totalOrders,
//         totalUsers,
//         totalAdmins,
//         totalRevenue: revenueData[0]?.total || 0,
//         recentOrders,
//         recentUsers,
//         paymentMethodStats,
//         orderStatusStats,
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to get dashboard stats' });
//   }
// };

// // ============================================================
// //  CERTIFICATE MANAGEMENT
// // ============================================================

// export const getAllCertificates = async (req, res) => {
//   try {
//     const certificates = await Certificate.find().sort({ createdAt: -1 });
//     res.json({ success: true, data: certificates });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const getCertificateById = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }
//     res.json({ success: true, data: certificate });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// export const createCertificate = async (req, res) => {
//   try {
//     const { certificateId, studentName, courseName, issueDate } = req.body;

//     if (!studentName?.trim()) {
//       return res.status(400).json({ success: false, message: 'Student name is required' });
//     }
//     if (!courseName?.trim()) {
//       return res.status(400).json({ success: false, message: 'Course name is required' });
//     }
//     if (!issueDate) {
//       return res.status(400).json({ success: false, message: 'Issue date is required' });
//     }
//     if (!req.file) {
//       return res.status(400).json({ success: false, message: 'Certificate image is required' });
//     }

//     let certificateIdValue = certificateId || `CERT-${Date.now()}`;

//     const existing = await Certificate.findOne({ certificateId: certificateIdValue });
//     if (existing) {
//       return res.status(400).json({ success: false, message: 'Certificate ID already exists' });
//     }

//     const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
//     const imageUrl = result.secure_url;

//     const certificate = await Certificate.create({
//       certificateId: certificateIdValue,
//       studentName: studentName.trim(),
//       courseName: courseName.trim(),
//       issueDate,
//       certificateImage: imageUrl,
//     });

//     res.status(201).json({
//       success: true,
//       data: certificate,
//       message: 'Certificate created successfully'
//     });
//   } catch (error) {
//     console.error('❌ Create certificate error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to create certificate' });
//   }
// };

// export const updateCertificate = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }

//     if (req.body.studentName?.trim()) {
//       certificate.studentName = req.body.studentName.trim();
//     }
//     if (req.body.courseName?.trim()) {
//       certificate.courseName = req.body.courseName.trim();
//     }
//     if (req.body.issueDate) {
//       certificate.issueDate = req.body.issueDate;
//     }

//     if (req.file) {
//       const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
//       certificate.certificateImage = result.secure_url;
//     }

//     await certificate.save();

//     res.json({
//       success: true,
//       data: certificate,
//       message: 'Certificate updated successfully'
//     });
//   } catch (error) {
//     console.error('❌ Update certificate error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to update certificate' });
//   }
// };

// export const deleteCertificate = async (req, res) => {
//   try {
//     const certificate = await Certificate.findById(req.params.id);
//     if (!certificate) {
//       return res.status(404).json({ success: false, message: 'Certificate not found' });
//     }
//     await certificate.deleteOne();
//     res.json({ success: true, message: 'Certificate deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message || 'Failed to delete certificate' });
//   }
// };

// // ============================================================
// //  RAZORPAY PAYMENT CONTROLLERS
// // ============================================================

// export const getRazorpayKey = async (req, res) => {
//   try {
//     if (!process.env.RAZORPAY_KEY_ID) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay key not configured'
//       });
//     }
//     res.json({
//       success: true,
//       keyId: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: 'Failed to get Razorpay key' });
//   }
// };

// export const createRazorpayOrder = async (req, res) => {
//   try {
//     const { amount, currency = 'INR' } = req.body;

//     const razorpay = getRazorpayInstance();
//     if (!razorpay) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay not configured'
//       });
//     }

//     const options = {
//       amount: Math.round(amount * 100),
//       currency: currency,
//       receipt: `receipt_${Date.now()}`,
//       payment_capture: 1,
//     };

//     const order = await razorpay.orders.create(options);

//     res.json({
//       success: true,
//       orderId: order.id,
//       amount: order.amount,
//       currency: order.currency,
//       keyId: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     console.error('Razorpay order creation error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create payment order'
//     });
//   }
// };

// export const verifyRazorpayPayment = async (req, res) => {
//   try {
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       orderData
//     } = req.body;

//     const body = razorpay_order_id + '|' + razorpay_payment_id;
//     const expectedSignature = crypto
//       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest('hex');

//     if (expectedSignature !== razorpay_signature) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid payment signature'
//       });
//     }

//     const newOrder = new Order({
//       ...orderData,
//       razorpayOrderId: razorpay_order_id,
//       razorpayPaymentId: razorpay_payment_id,
//       razorpaySignature: razorpay_signature,
//       paymentStatus: 'Paid',
//       paymentMethod: 'razorpay',
//     });

//     const savedOrder = await newOrder.save();

//     res.json({
//       success: true,
//       message: 'Payment verified and order created successfully',
//       order: savedOrder,
//     });
//   } catch (error) {
//     console.error('Payment verification error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to verify payment'
//     });
//   }
// };

// export const getPaymentDetails = async (req, res) => {
//   try {
//     const { paymentId } = req.params;

//     const razorpay = getRazorpayInstance();
//     if (!razorpay) {
//       return res.status(500).json({
//         success: false,
//         message: 'Razorpay not configured'
//       });
//     }

//     const payment = await razorpay.payments.fetch(paymentId);

//     res.json({
//       success: true,
//       payment,
//     });
//   } catch (error) {
//     console.error('Get payment details error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch payment details'
//     });
//   }
// };





















import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Banner from '../models/Banner.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Certificate from '../models/Certificate.js';
import slugify from 'slugify';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';

// ============ SAFE JSON PARSE HELPER ============
const parseJsonField = (value, fallback = []) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

// ============ MAP VARIANT mediaIndex TO ACTUAL MEDIA URL ============
const attachVariantImages = (variants, mediaList) => {
  if (!Array.isArray(variants)) return [];
  return variants.map((v) => {
    const plain = v && typeof v.toObject === 'function' ? v.toObject() : { ...v };
    const idx = Number(plain.mediaIndex);
    if (!isNaN(idx) && idx >= 0 && Array.isArray(mediaList) && mediaList[idx]) {
      return {
        ...plain,
        mediaIndex: idx,
        image: mediaList[idx].thumbnail || mediaList[idx].url,
      };
    }
    return {
      ...plain,
      mediaIndex: isNaN(idx) ? -1 : idx,
      image: plain.image || '',
    };
  });
};

// ============ RAZORPAY SETUP ============
let razorpayInstance = null;

const getRazorpayInstance = () => {
  if (!razorpayInstance) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error('❌ Razorpay keys missing!');
      return null;
    }
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
};

// ============================================================
//  HELPER: Upload to Cloudinary (Auto-detects image/video)
// ============================================================
const uploadToCloudinary = (fileBuffer, originalname, mimetype) => {
  return new Promise((resolve, reject) => {
    const isVideo = mimetype.startsWith('video/');
    const resourceType = isVideo ? 'video' : 'image';
    const folder = isVideo ? 'ftprocess/products/videos' : 'ftprocess/products/images';

    const transformation = [{ width: 1920, height: 1080, crop: 'limit', quality: 'auto' }];

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        transformation,
        timeout: 120000,
        chunk_size: 6000000,
      },
      (error, result) => {
        if (error) {
          console.error('❌ Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

// ============================================================
//  PRODUCT MANAGEMENT
// ============================================================

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      sellingPrice,
      mrp,
      description,
      category,
      subcategory,
      stock,
      sizes,
      sizeVariants,
      colorVariants,
      aboutThisItem,
      offers,
      returnPolicy,
      deliveryInfo,
      rating,
      numReviews,
      specifications,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: 'Product name is required' });
    }
    if (!sellingPrice || isNaN(sellingPrice) || Number(sellingPrice) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid selling price is required' });
    }
    if (!mrp || isNaN(mrp) || Number(mrp) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid MRP is required' });
    }
    if (Number(sellingPrice) > Number(mrp)) {
      return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
    }
    if (!category) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ success: false, message: 'Category does not exist' });
    }

    if (subcategory) {
      const subExists = categoryExists.subcategories.some(
        (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
      );
      if (!subExists) {
        return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
      }
    }

    const existingProduct = await Product.findOne({
      name: { $regex: new RegExp(`^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (existingProduct) {
      return res.status(400).json({ success: false, message: 'Product already exists' });
    }

    const slug = slugify(name, { lower: true, strict: true, trim: true });

    let sizesArray = [];
    if (sizes) {
      const parsedSizes = parseJsonField(sizes, null);
      sizesArray = Array.isArray(parsedSizes)
        ? parsedSizes
        : String(sizes).split(',').map((s) => s.trim()).filter(Boolean);
    }

    const parsedSizeVariants = parseJsonField(sizeVariants, []);
    const parsedColorVariants = parseJsonField(colorVariants, []);
    const parsedAboutThisItem = parseJsonField(aboutThisItem, []);
    const parsedOffers = parseJsonField(offers, []);
    const parsedSpecifications = parseJsonField(specifications, {});

    const media = [];
    const imageUrls = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
          const isVideo = file.mimetype.startsWith('video/');

          const mediaItem = {
            type: isVideo ? 'video' : 'image',
            url: result.secure_url,
            publicId: result.public_id,
          };
          if (isVideo && result.public_id) {
            mediaItem.thumbnail = cloudinary.url(result.public_id, {
              resource_type: 'video',
              format: 'jpg',
              transformation: [{ width: 300, height: 200, crop: 'fill' }],
            });
          }
          media.push(mediaItem);
          imageUrls.push(result.secure_url);
        } catch (uploadError) {
          console.error('Upload error for file:', file.originalname, uploadError);
          return res.status(500).json({
            success: false,
            message: `Failed to upload file: ${file.originalname}`,
          });
        }
      }
    }

    if (media.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one image or video required' });
    }

    // Link each Size & Colour variant's mediaIndex to its uploaded media URL
    const finalSizeVariants = attachVariantImages(parsedSizeVariants, media);
    const finalColorVariants = attachVariantImages(parsedColorVariants, media);

    const product = await Product.create({
      name: name.trim(),
      slug,
      brand: brand?.trim() || 'KALASHREE HOMZ',
      sellingPrice: Number(sellingPrice),
      mrp: Number(mrp),
      description: description || '',
      media,
      images: imageUrls,
      category,
      subcategory: subcategory?.trim() || '',
      stock: Number(stock) || 0,
      isActive: true,
      sizes: sizesArray,
      sizeVariants: finalSizeVariants,
      colorVariants: finalColorVariants,
      aboutThisItem: Array.isArray(parsedAboutThisItem) ? parsedAboutThisItem : [],
      offers: Array.isArray(parsedOffers) ? parsedOffers : [],
      returnPolicy: returnPolicy?.trim() || '10 days Returnable',
      deliveryInfo: deliveryInfo?.trim() || 'Free Delivery',
      rating: rating !== undefined && rating !== '' ? Number(rating) : 4.5,
      numReviews: numReviews !== undefined && numReviews !== '' ? Number(numReviews) : 12,
      specifications:
        typeof parsedSpecifications === 'object' && parsedSpecifications !== null
          ? parsedSpecifications
          : {},
    });

    await product.populate('category', 'name');

    res.status(201).json({
      success: true,
      data: product,
      message: 'Product created successfully',
    });
  } catch (error) {
    console.error('❌ Create product error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create product' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const {
      name,
      brand,
      sellingPrice,
      mrp,
      description,
      category,
      subcategory,
      stock,
      isActive,
      sizes,
      sizeVariants,
      colorVariants,
      aboutThisItem,
      offers,
      returnPolicy,
      deliveryInfo,
      rating,
      numReviews,
      specifications,
      mediaToKeep,
    } = req.body;

    if (name?.trim()) {
      product.name = name.trim();
      product.slug = slugify(name, { lower: true, strict: true, trim: true });
    }
    if (brand !== undefined) {
      product.brand = brand.trim() || 'KALASHREE HOMZ';
    }
    if (sellingPrice !== undefined) {
      if (isNaN(sellingPrice) || Number(sellingPrice) < 0) {
        return res.status(400).json({ success: false, message: 'Invalid selling price' });
      }
      product.sellingPrice = Number(sellingPrice);
    }
    if (mrp !== undefined) {
      if (isNaN(mrp) || Number(mrp) < 0) {
        return res.status(400).json({ success: false, message: 'Invalid MRP' });
      }
      product.mrp = Number(mrp);
    }
    if (product.sellingPrice > product.mrp) {
      return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
    }
    if (description !== undefined) product.description = description;

    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({ success: false, message: 'Category does not exist' });
      }
      product.category = category;
    }

    if (subcategory !== undefined) {
      if (subcategory) {
        const targetCategoryId = category || product.category;
        const categoryDoc = await Category.findById(targetCategoryId);
        if (!categoryDoc) {
          return res.status(400).json({ success: false, message: 'Category not found' });
        }
        const subExists = categoryDoc.subcategories.some(
          (sub) => sub.name.toLowerCase() === subcategory.trim().toLowerCase()
        );
        if (!subExists) {
          return res.status(400).json({ success: false, message: 'Invalid subcategory for this category' });
        }
        product.subcategory = subcategory.trim();
      } else {
        product.subcategory = '';
      }
    }

    if (stock !== undefined) {
      if (isNaN(stock) || Number(stock) < 0) {
        return res.status(400).json({ success: false, message: 'Stock must be a non-negative number' });
      }
      product.stock = Number(stock);
    }
    if (isActive !== undefined) {
      product.isActive = isActive === 'true' || isActive === true;
    }

    if (sizes !== undefined) {
      const parsedSizes = parseJsonField(sizes, null);
      product.sizes = Array.isArray(parsedSizes)
        ? parsedSizes
        : String(sizes).split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (aboutThisItem !== undefined) {
      const parsed = parseJsonField(aboutThisItem, []);
      if (Array.isArray(parsed)) product.aboutThisItem = parsed;
    }
    if (offers !== undefined) {
      const parsed = parseJsonField(offers, []);
      if (Array.isArray(parsed)) product.offers = parsed;
    }
    if (returnPolicy !== undefined) {
      product.returnPolicy = returnPolicy.trim() || '10 days Returnable';
    }
    if (deliveryInfo !== undefined) {
      product.deliveryInfo = deliveryInfo.trim() || 'Free Delivery';
    }
    if (rating !== undefined && rating !== '') {
      product.rating = Number(rating);
    }
    if (numReviews !== undefined && numReviews !== '') {
      product.numReviews = Number(numReviews);
    }
    if (specifications !== undefined) {
      const parsed = parseJsonField(specifications, {});
      if (typeof parsed === 'object' && parsed !== null) {
        product.specifications = {
          ...(product.specifications?.toObject ? product.specifications.toObject() : product.specifications),
          ...parsed,
        };
      }
    }

    // Handle existing media removal via mediaToKeep
    let keepList = [];
    if (mediaToKeep) {
      const parsedKeep = parseJsonField(mediaToKeep, []);
      keepList = Array.isArray(parsedKeep) ? parsedKeep : [];
    }

    if (product.media && product.media.length > 0) {
      const toDelete = product.media.filter((item) => {
        const identifier = item.publicId || item.url;
        return !keepList.includes(identifier);
      });

      for (const item of toDelete) {
        if (item.publicId) {
          try {
            await cloudinary.uploader.destroy(item.publicId, {
              resource_type: item.type === 'video' ? 'video' : 'image',
            });
          } catch (err) {
            console.error('Failed to delete from Cloudinary:', err);
          }
        }
      }

      product.media = product.media.filter((item) => {
        const identifier = item.publicId || item.url;
        return keepList.includes(identifier);
      });
    }

    if (product.media && product.media.length > 0) {
      product.images = product.media.map((item) => item.url);
    } else {
      product.images = [];
    }

    // Upload new media (append)
    if (req.files && req.files.length > 0) {
      const newMedia = [];
      const newImageUrls = [];

      for (const file of req.files) {
        try {
          const result = await uploadToCloudinary(file.buffer, file.originalname, file.mimetype);
          const isVideo = file.mimetype.startsWith('video/');

          const mediaItem = {
            type: isVideo ? 'video' : 'image',
            url: result.secure_url,
            publicId: result.public_id,
          };
          if (isVideo && result.public_id) {
            mediaItem.thumbnail = cloudinary.url(result.public_id, {
              resource_type: 'video',
              format: 'jpg',
              transformation: [{ width: 300, height: 200, crop: 'fill' }],
            });
          }
          newMedia.push(mediaItem);
          newImageUrls.push(result.secure_url);
        } catch (uploadError) {
          console.error('Upload error for file:', file.originalname, uploadError);
          return res.status(500).json({
            success: false,
            message: `Failed to upload file: ${file.originalname}`,
          });
        }
      }

      product.media = [...(product.media || []), ...newMedia];
      product.images = [...(product.images || []), ...newImageUrls];
    }

    if (!product.media || product.media.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Product must have at least one image or video',
      });
    }

    // Update Size & Colour variants and link them to the final product.media array
    if (sizeVariants !== undefined) {
      const parsed = parseJsonField(sizeVariants, []);
      if (Array.isArray(parsed)) {
        product.sizeVariants = attachVariantImages(parsed, product.media);
      }
    } else if (product.sizeVariants && product.sizeVariants.length > 0) {
      product.sizeVariants = attachVariantImages(product.sizeVariants, product.media);
    }

    if (colorVariants !== undefined) {
      const parsed = parseJsonField(colorVariants, []);
      if (Array.isArray(parsed)) {
        product.colorVariants = attachVariantImages(parsed, product.media);
      }
    } else if (product.colorVariants && product.colorVariants.length > 0) {
      product.colorVariants = attachVariantImages(product.colorVariants, product.media);
    }

    await product.save();
    await product.populate('category', 'name');

    res.json({
      success: true,
      data: product,
      message: 'Product updated successfully',
    });
  } catch (error) {
    console.error('❌ Update product error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to update product' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to delete product' });
  }
};

// ============================================================
//  CATEGORY MANAGEMENT
// ============================================================

export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, subcategories } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const existingCategory = await Category.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
    });
    if (existingCategory) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const slug = slugify(name, { lower: true, strict: true, trim: true });

    let subcategoriesArray = [];
    if (subcategories) {
      try {
        const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
        if (Array.isArray(parsed)) {
          subcategoriesArray = parsed
            .map((sub) => ({
              name: sub.name?.trim(),
              slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
              isActive: sub.isActive !== undefined ? sub.isActive : true,
            }))
            .filter((sub) => sub.name);
        }
      } catch {
        return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
      }
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      subcategories: subcategoriesArray,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      data: category,
      message: 'Category created successfully',
    });
  } catch (error) {
    console.error('❌ Create category error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create category' });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const { name, subcategories, isActive } = req.body;

    if (name?.trim()) {
      category.name = name.trim();
      category.slug = slugify(name, { lower: true, strict: true, trim: true });
    }

    if (isActive !== undefined) {
      category.isActive = isActive === 'true' || isActive === true;
    }

    if (subcategories !== undefined) {
      try {
        const parsed = typeof subcategories === 'string' ? JSON.parse(subcategories) : subcategories;
        if (Array.isArray(parsed)) {
          category.subcategories = parsed
            .map((sub) => ({
              name: sub.name?.trim(),
              slug: slugify(sub.name?.trim() || '', { lower: true, strict: true, trim: true }),
              isActive: sub.isActive !== undefined ? sub.isActive : true,
            }))
            .filter((sub) => sub.name);
        } else {
          return res.status(400).json({ success: false, message: 'subcategories must be an array' });
        }
      } catch {
        return res.status(400).json({ success: false, message: 'Invalid subcategories format' });
      }
    }

    await category.save();

    res.json({
      success: true,
      data: category,
      message: 'Category updated successfully',
    });
  } catch (error) {
    console.error('❌ Update category error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to update category' });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const productsCount = await Product.countDocuments({ category: req.params.id });
    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. ${productsCount} product(s) exist in this category.`,
      });
    }

    await category.deleteOne();
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to delete category' });
  }
};

// ============================================================
//  BANNER MANAGEMENT
// ============================================================

export const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find()
      .populate('category', 'name')
      .sort({ order: 1, createdAt: -1 });
    res.json({ success: true, data: banners });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBanner = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Banner media (image or video) is required',
      });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    const isVideo = req.file.mimetype.startsWith('video/');
    const media = {
      type: isVideo ? 'video' : 'image',
      url: result.secure_url,
      publicId: result.public_id,
    };
    if (isVideo) {
      media.thumbnail = cloudinary.url(result.public_id, {
        resource_type: 'video',
        format: 'jpg',
        transformation: [{ width: 600, height: 400, crop: 'fill' }],
      });
    }

    const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

    const bannerData = {
      media,
      image: result.secure_url,
      isActive: isActive === 'true' || isActive === true || true,
      order: parseInt(order) || 0,
    };

    if (title) bannerData.title = title;
    if (subtitle) bannerData.subtitle = subtitle;
    if (buttonText) bannerData.buttonText = buttonText;
    if (buttonLink) bannerData.buttonLink = buttonLink;
    if (category && category !== '' && category !== 'undefined') {
      bannerData.category = category;
    }

    const banner = await Banner.create(bannerData);

    if (banner.category) {
      await banner.populate('category', 'name');
    }

    res.status(201).json({
      success: true,
      data: banner,
      message: 'Banner created successfully',
    });
  } catch (error) {
    console.error('❌ Create banner error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create banner' });
  }
};

export const updateBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    const { category, title, subtitle, buttonText, buttonLink, order, isActive } = req.body;

    if (category !== undefined) banner.category = category;
    if (title !== undefined) banner.title = title;
    if (subtitle !== undefined) banner.subtitle = subtitle;
    if (buttonText !== undefined) banner.buttonText = buttonText;
    if (buttonLink !== undefined) banner.buttonLink = buttonLink;
    if (order !== undefined) banner.order = parseInt(order);
    if (isActive !== undefined) {
      banner.isActive = isActive === 'true' || isActive === true;
    }

    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );
      const isVideo = req.file.mimetype.startsWith('video/');
      const media = {
        type: isVideo ? 'video' : 'image',
        url: result.secure_url,
        publicId: result.public_id,
      };
      if (isVideo) {
        media.thumbnail = cloudinary.url(result.public_id, {
          resource_type: 'video',
          format: 'jpg',
          transformation: [{ width: 600, height: 400, crop: 'fill' }],
        });
      }
      banner.media = media;
      banner.image = result.secure_url;
    }

    await banner.save();

    if (banner.category) {
      await banner.populate('category', 'name');
    }

    res.json({
      success: true,
      data: banner,
      message: 'Banner updated successfully',
    });
  } catch (error) {
    console.error('❌ Update banner error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to update banner' });
  }
};

export const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }
    await banner.deleteOne();
    res.json({ success: true, message: 'Banner deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to delete banner' });
  }
};

// ============================================================
//  ORDER MANAGEMENT
// ============================================================

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name images')
      .sort('-createdAt');
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    order.orderStatus = orderStatus;
    await order.save();
    res.json({
      success: true,
      data: order,
      message: 'Order status updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update order status' });
  }
};

// ============================================================
//  USER MANAGEMENT
// ============================================================

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.isActive = isActive === 'true' || isActive === true;
    await user.save();
    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update user status' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    await user.deleteOne();
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to delete user' });
  }
};

// ============================================================
//  DASHBOARD STATS
// ============================================================

export const getDashboardStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });

    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const recentOrders = await Order.find()
      .populate('user', 'name')
      .sort('-createdAt')
      .limit(5);

    const recentUsers = await User.find({ role: 'customer' })
      .sort('-createdAt')
      .limit(5)
      .select('-password');

    const paymentMethodStats = await Order.aggregate([
      { $group: { _id: '$paymentMethod', count: { $sum: 1 }, total: { $sum: '$totalAmount' } } },
    ]);

    const orderStatusStats = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalAdmins,
        totalRevenue: revenueData[0]?.total || 0,
        recentOrders,
        recentUsers,
        paymentMethodStats,
        orderStatusStats,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to get dashboard stats' });
  }
};

// ============================================================
//  CERTIFICATE MANAGEMENT
// ============================================================

export const getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 });
    res.json({ success: true, data: certificates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }
    res.json({ success: true, data: certificate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCertificate = async (req, res) => {
  try {
    const { certificateId, studentName, courseName, issueDate } = req.body;

    if (!studentName?.trim()) {
      return res.status(400).json({ success: false, message: 'Student name is required' });
    }
    if (!courseName?.trim()) {
      return res.status(400).json({ success: false, message: 'Course name is required' });
    }
    if (!issueDate) {
      return res.status(400).json({ success: false, message: 'Issue date is required' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Certificate image is required' });
    }

    const certificateIdValue = certificateId || `CERT-${Date.now()}`;

    const existing = await Certificate.findOne({ certificateId: certificateIdValue });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Certificate ID already exists' });
    }

    const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
    const imageUrl = result.secure_url;

    const certificate = await Certificate.create({
      certificateId: certificateIdValue,
      studentName: studentName.trim(),
      courseName: courseName.trim(),
      issueDate,
      certificateImage: imageUrl,
    });

    res.status(201).json({
      success: true,
      data: certificate,
      message: 'Certificate created successfully',
    });
  } catch (error) {
    console.error('❌ Create certificate error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create certificate' });
  }
};

export const updateCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    if (req.body.studentName?.trim()) {
      certificate.studentName = req.body.studentName.trim();
    }
    if (req.body.courseName?.trim()) {
      certificate.courseName = req.body.courseName.trim();
    }
    if (req.body.issueDate) {
      certificate.issueDate = req.body.issueDate;
    }

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);
      certificate.certificateImage = result.secure_url;
    }

    await certificate.save();

    res.json({
      success: true,
      data: certificate,
      message: 'Certificate updated successfully',
    });
  } catch (error) {
    console.error('❌ Update certificate error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to update certificate' });
  }
};

export const deleteCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }
    await certificate.deleteOne();
    res.json({ success: true, message: 'Certificate deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to delete certificate' });
  }
};

// ============================================================
//  RAZORPAY PAYMENT CONTROLLERS
// ============================================================

export const getRazorpayKey = async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_ID) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay key not configured',
      });
    }
    res.json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to get Razorpay key' });
  }
};

export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR' } = req.body;

    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay not configured',
      });
    }

    const options = {
      amount: Math.round(amount * 100),
      currency,
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1,
    };

    const order = await razorpay.orders.create(options);

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment order',
    });
  }
};

export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderData,
    } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature',
      });
    }

    const newOrder = new Order({
      ...orderData,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paymentStatus: 'Paid',
      paymentMethod: 'razorpay',
    });

    const savedOrder = await newOrder.save();

    res.json({
      success: true,
      message: 'Payment verified and order created successfully',
      order: savedOrder,
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment',
    });
  }
};

export const getPaymentDetails = async (req, res) => {
  try {
    const { paymentId } = req.params;

    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay not configured',
      });
    }

    const payment = await razorpay.payments.fetch(paymentId);

    res.json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error('Get payment details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment details',
    });
  }
};