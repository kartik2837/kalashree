// import Banner from '../models/Banner.js';

// // @desc    Get all active banners
// // @route   GET /api/banners
// // @access  Public
// export const getBanners = async (req, res) => {
//   try {
//     const currentDate = new Date();
//     const banners = await Banner.find({
//       isActive: true,
//       startDate: { $lte: currentDate },
//       endDate: { $gte: currentDate },
//     })
//       .populate('category', 'name slug')
//       .sort({ order: 1 });
    
//     res.json(banners);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Get banners by category
// // @route   GET /api/banners/category/:categoryId
// // @access  Public
// export const getBannersByCategory = async (req, res) => {
//   try {
//     const currentDate = new Date();
//     const banners = await Banner.find({
//       category: req.params.categoryId,
//       isActive: true,
//       startDate: { $lte: currentDate },
//       endDate: { $gte: currentDate },
//     }).sort({ order: 1 });
    
//     res.json(banners);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };



















import Banner from '../models/Banner.js';

const CACHE_TTL_MS = 60 * 1000; // 60 seconds in-memory cache
let bannersCache = { data: null, expiresAt: 0 };
const categoryBannersCache = new Map();

export const clearBannerCache = () => {
  bannersCache = { data: null, expiresAt: 0 };
  categoryBannersCache.clear();
};

// @desc    Get all active banners
// @route   GET /api/banners
// @access  Public
export const getBanners = async (req, res) => {
  try {
    const now = Date.now();
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');

    if (bannersCache.data && bannersCache.expiresAt > now) {
      return res.json(bannersCache.data);
    }

    const currentDate = new Date();
    const banners = await Banner.find({
      isActive: true,
      startDate: { $lte: currentDate },
      endDate: { $gte: currentDate },
    })
      .populate('category', 'name slug')
      .sort({ order: 1 })
      .lean();

    bannersCache = { data: banners, expiresAt: now + CACHE_TTL_MS };
    return res.json(banners);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get banners by category
// @route   GET /api/banners/category/:categoryId
// @access  Public
export const getBannersByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const now = Date.now();
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');

    const cached = categoryBannersCache.get(categoryId);
    if (cached && cached.expiresAt > now) {
      return res.json(cached.data);
    }

    const currentDate = new Date();
    const banners = await Banner.find({
      category: categoryId,
      isActive: true,
      startDate: { $lte: currentDate },
      endDate: { $gte: currentDate },
    })
      .sort({ order: 1 })
      .lean();

    categoryBannersCache.set(categoryId, { data: banners, expiresAt: now + CACHE_TTL_MS });
    return res.json(banners);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};







