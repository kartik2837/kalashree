// // import Product from '../models/Product.js';

// // // @desc    Get all products
// // // @route   GET /api/products
// // // @access  Public
// // export const getProducts = async (req, res) => {
// //   try {
// //     const { category, search, minPrice, maxPrice } = req.query;
// //     let query = { isActive: true };

// //     // Filter by category
// //     if (category) {
// //       query.category = category;
// //     }

// //     // Filter by search
// //     if (search) {
// //       query.name = { $regex: search, $options: 'i' };
// //     }

// //     // Filter by price range
// //     if (minPrice || maxPrice) {
// //       query.price = {};
// //       if (minPrice) query.price.$gte = Number(minPrice);
// //       if (maxPrice) query.price.$lte = Number(maxPrice);
// //     }

// //     const products = await Product.find(query)
// //       .populate('category', 'name slug')
// //       .sort({ createdAt: -1 });

// //     res.json(products);
// //   } catch (error) {
// //     res.status(500).json({ message: error.message });
// //   }
// // };

// // // @desc    Get single product by ID
// // // @route   GET /api/products/:id
// // // @access  Public
// // export const getProductById = async (req, res) => {
// //   try {
// //     const product = await Product.findById(req.params.id)
// //       .populate('category', 'name slug');

// //     if (!product) {
// //       return res.status(404).json({ message: 'Product not found' });
// //     }

// //     res.json(product);
// //   } catch (error) {
// //     res.status(500).json({ message: error.message });
// //   }
// // };

// // // @desc    Get products by category
// // // @route   GET /api/products/category/:categoryId
// // // @access  Public
// // export const getProductsByCategory = async (req, res) => {
// //   try {
// //     const products = await Product.find({
// //       category: req.params.categoryId,
// //       isActive: true,
// //     }).populate('category', 'name slug');

// //     res.json(products);
// //   } catch (error) {
// //     res.status(500).json({ message: error.message });
// //   }
// // };









// import Product from '../models/Product.js';
// import Category from '../models/Category.js';
// import Banner from '../models/Banner.js';

// const listCache = new Map();
// const CACHE_TTL_MS = 60 * 1000;

// export const clearProductCache = () => {
//   listCache.clear();
// };

// // @desc    Single super-fast bootstrap endpoint for Home page (Banners + Categories + Products in 1 call)
// // @route   GET /api/products/home-data
// // @access  Public
// export const getHomePageData = async (req, res) => {
//   try {
//     const cacheKey = 'HOME_PAGE_BOOTSTRAP';
//     const cached = listCache.get(cacheKey);
//     if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
//       res.set('Cache-Control', 'public, max-age=30');
//       return res.json(cached.data);
//     }

//     const [banners, categories, products] = await Promise.all([
//       Banner.find({ isActive: true })
//         .select('title subtitle buttonText buttonLink image media category order isActive')
//         .populate('category', 'name slug')
//         .sort({ order: 1, createdAt: -1 })
//         .lean(),
//       Category.find({ isActive: true })
//         .select('name slug image subcategories isActive')
//         .sort({ createdAt: 1 })
//         .lean(),
//       Product.find({ isActive: true })
//         .select(
//           'name slug brand sellingPrice mrp images media category subcategory stock rating numReviews isActive isFeatured createdAt'
//         )
//         .populate('category', 'name slug')
//         .sort({ createdAt: -1 })
//         .limit(36)
//         .lean(),
//     ]);

//     const payload = {
//       success: true,
//       banners,
//       categories,
//       products,
//     };

//     listCache.set(cacheKey, { ts: Date.now(), data: payload });
//     res.set('Cache-Control', 'public, max-age=30');
//     res.json(payload);
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// // @desc    Get all products (Fast lean query)
// // @route   GET /api/products
// // @access  Public
// export const getProducts = async (req, res) => {
//   try {
//     const { category, search, minPrice, maxPrice, limit } = req.query;
//     const cacheKey = JSON.stringify({ category, search, minPrice, maxPrice, limit });

//     const cached = listCache.get(cacheKey);
//     if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
//       res.set('Cache-Control', 'public, max-age=20');
//       return res.json(cached.data);
//     }

//     const query = { isActive: true };

//     if (category) {
//       query.category = category;
//     }

//     if (search) {
//       query.name = { $regex: search, $options: 'i' };
//     }

//     if (minPrice || maxPrice) {
//       query.sellingPrice = {};
//       if (minPrice) query.sellingPrice.$gte = Number(minPrice);
//       if (maxPrice) query.sellingPrice.$lte = Number(maxPrice);
//     }

//     let dbQuery = Product.find(query)
//       .select('-reviews -aboutThisItem -offers')
//       .populate('category', 'name slug')
//       .sort({ createdAt: -1 })
//       .lean();

//     if (limit && !isNaN(Number(limit))) {
//       dbQuery = dbQuery.limit(Number(limit));
//     }

//     const products = await dbQuery;

//     listCache.set(cacheKey, { ts: Date.now(), data: products });
//     res.set('Cache-Control', 'public, max-age=20');
//     res.json(products);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Get single product by ID or Slug
// // @route   GET /api/products/:id
// // @access  Public
// export const getProductById = async (req, res) => {
//   try {
//     const param = req.params.id;
//     let product = null;

//     if (param.match(/^[0-9a-fA-F]{24}$/)) {
//       product = await Product.findById(param).populate('category', 'name slug').lean();
//     }
//     if (!product) {
//       product = await Product.findOne({ slug: param }).populate('category', 'name slug').lean();
//     }

//     if (!product) {
//       return res.status(404).json({ message: 'Product not found' });
//     }

//     res.json(product);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Get products by category
// // @route   GET /api/products/category/:categoryId
// // @access  Public
// export const getProductsByCategory = async (req, res) => {
//   try {
//     const products = await Product.find({
//       category: req.params.categoryId,
//       isActive: true,
//     })
//       .select('-reviews -aboutThisItem -offers')
//       .populate('category', 'name slug')
//       .sort({ createdAt: -1 })
//       .lean();

//     res.set('Cache-Control', 'public, max-age=20');
//     res.json(products);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Add a dynamic customer review to a product
// // @route   POST /api/products/:id/reviews
// // @access  Public
// export const createProductReview = async (req, res) => {
//   try {
//     const { userName, rating, title, comment, verified } = req.body;

//     if (!userName || !userName.trim()) {
//       return res.status(400).json({ success: false, message: 'Please enter your name' });
//     }
//     if (!rating || Number(rating) < 1 || Number(rating) > 5) {
//       return res.status(400).json({ success: false, message: 'Please select a rating between 1 and 5' });
//     }
//     if (!comment || !comment.trim()) {
//       return res.status(400).json({ success: false, message: 'Please write a review comment' });
//     }

//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }

//     const newReview = {
//       user: req.user?._id || null,
//       userName: userName.trim(),
//       rating: Number(rating),
//       title: title?.trim() || '',
//       comment: comment.trim(),
//       verified: Boolean(verified || req.user),
//     };

//     product.reviews.unshift(newReview);
//     product.numReviews = product.reviews.length;
//     product.rating = Number(
//       (
//         product.reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
//         product.reviews.length
//       ).toFixed(1)
//     );

//     await product.save();
//     clearProductCache();

//     res.status(201).json({
//       success: true,
//       message: 'Review added successfully',
//       reviews: product.reviews,
//       rating: product.rating,
//       numReviews: product.numReviews,
//     });
//   } catch (error) {
//     console.error('Create product review error:', error);
//     res.status(500).json({ success: false, message: error.message || 'Failed to add review' });
//   }
// };

// // @desc    Get all reviews for a product
// // @route   GET /api/products/:id/reviews
// // @access  Public
// export const getProductReviews = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id)
//       .select('reviews rating numReviews')
//       .lean();
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }

//     res.json({
//       success: true,
//       reviews: product.reviews || [],
//       rating: product.rating || 0,
//       numReviews: product.numReviews || 0,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };






















import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Banner from '../models/Banner.js';

const listCache = new Map();
const CACHE_TTL_MS = 60 * 1000;
const MAX_CACHE_ENTRIES = 200;

function setBoundedCache(key, data) {
  if (listCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = listCache.keys().next().value;
    if (oldestKey !== undefined) listCache.delete(oldestKey);
  }
  listCache.set(key, { ts: Date.now(), data });
}

export const clearProductCache = () => {
  listCache.clear();
};

// @desc    Single super-fast bootstrap endpoint for Home page (Banners + Categories + Products in 1 call)
// @route   GET /api/products/home-data
// @access  Public
export const getHomePageData = async (req, res) => {
  try {
    const cacheKey = 'HOME_PAGE_BOOTSTRAP';
    const cached = listCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      res.set('Cache-Control', 'public, max-age=30');
      return res.json(cached.data);
    }

    const [banners, categories, products] = await Promise.all([
      Banner.find({ isActive: true })
        .select('title subtitle buttonText buttonLink image media category order isActive')
        .populate('category', 'name slug')
        .sort({ order: 1, createdAt: -1 })
        .lean(),
      Category.find({ isActive: true })
        .select('name slug image subcategories isActive')
        .sort({ createdAt: 1 })
        .lean(),
      Product.find({ isActive: true })
        .select(
          'name slug brand price sellingPrice mrp images media category subcategory stock rating numReviews isActive isFeatured createdAt'
        )
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .limit(36)
        .lean(),
    ]);

    const payload = {
      success: true,
      banners,
      categories,
      products,
    };

    setBoundedCache(cacheKey, payload);
    res.set('Cache-Control', 'public, max-age=30');
    res.json(payload);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all products (Fast lean query with projection)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, limit } = req.query;
    const cacheKey = `LIST:${JSON.stringify({ category, search, minPrice, maxPrice, limit })}`;

    const cached = listCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      res.set('Cache-Control', 'public, max-age=20');
      return res.json(cached.data);
    }

    const query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: String(search).trim(), $options: 'i' };
    }

    if (minPrice || maxPrice) {
      const range = {};
      if (minPrice !== undefined && minPrice !== '' && !isNaN(Number(minPrice))) {
        range.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '' && !isNaN(Number(maxPrice))) {
        range.$lte = Number(maxPrice);
      }
      if (Object.keys(range).length > 0) {
        query.$or = [{ sellingPrice: range }, { price: range }];
      }
    }

    let dbQuery = Product.find(query)
      .select(
        'name slug brand price sellingPrice mrp originalPrice images media category subcategory stock rating numReviews isActive isFeatured description createdAt'
      )
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .lean();

    if (limit && !isNaN(Number(limit)) && Number(limit) > 0) {
      dbQuery = dbQuery.limit(Math.min(Number(limit), 1000));
    }

    const products = await dbQuery;

    setBoundedCache(cacheKey, products);
    res.set('Cache-Control', 'public, max-age=20');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single product by ID or Slug
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const param = String(req.params.id || '').trim();
    const cacheKey = `DETAIL:${param.toLowerCase()}`;

    const cached = listCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      res.set('Cache-Control', 'public, max-age=20');
      return res.json(cached.data);
    }

    let product = null;

    if (/^[0-9a-fA-F]{24}$/.test(param)) {
      product = await Product.findById(param).populate('category', 'name slug').lean();
    }
    if (!product) {
      product = await Product.findOne({ slug: param }).populate('category', 'name slug').lean();
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    setBoundedCache(cacheKey, product);
    res.set('Cache-Control', 'public, max-age=20');
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get products by category
// @route   GET /api/products/category/:categoryId
// @access  Public
export const getProductsByCategory = async (req, res) => {
  try {
    const categoryId = String(req.params.categoryId || '').trim();
    const cacheKey = `CAT:${categoryId}`;

    const cached = listCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      res.set('Cache-Control', 'public, max-age=20');
      return res.json(cached.data);
    }

    const products = await Product.find({
      category: categoryId,
      isActive: true,
    })
      .select(
        'name slug brand price sellingPrice mrp originalPrice images media category subcategory stock rating numReviews isActive description createdAt'
      )
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .lean();

    setBoundedCache(cacheKey, products);
    res.set('Cache-Control', 'public, max-age=20');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a dynamic customer review to a product
// @route   POST /api/products/:id/reviews
// @access  Public
export const createProductReview = async (req, res) => {
  try {
    const { userName, rating, title, comment, verified } = req.body;

    if (!userName || !userName.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter your name' });
    }
    if (!rating || Number(rating) < 1 || Number(rating) > 5) {
      return res
        .status(400)
        .json({ success: false, message: 'Please select a rating between 1 and 5' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ success: false, message: 'Please write a review comment' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const newReview = {
      user: req.user?._id || null,
      userName: userName.trim(),
      rating: Number(rating),
      title: title?.trim() || '',
      comment: comment.trim(),
      verified: Boolean(verified || req.user),
    };

    product.reviews.unshift(newReview);
    product.numReviews = product.reviews.length;
    product.rating = Number(
      (
        product.reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
        product.reviews.length
      ).toFixed(1)
    );

    await product.save();
    clearProductCache();

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      reviews: product.reviews,
      rating: product.rating,
      numReviews: product.numReviews,
    });
  } catch (error) {
    console.error('Create product review error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to add review' });
  }
};

// @desc    Get all reviews for a product
// @route   GET /api/products/:id/reviews
// @access  Public
export const getProductReviews = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .select(
        'reviews.userName reviews.rating reviews.title reviews.comment reviews.createdAt reviews.verified rating numReviews'
      )
      .lean();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      reviews: product.reviews || [],
      rating: product.rating || 0,
      numReviews: product.numReviews || 0,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};