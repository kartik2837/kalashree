import Banner from '../models/Banner.js';

// @desc    Get all active banners
// @route   GET /api/banners
// @access  Public
export const getBanners = async (req, res) => {
  try {
    const currentDate = new Date();
    const banners = await Banner.find({
      isActive: true,
      startDate: { $lte: currentDate },
      endDate: { $gte: currentDate },
    })
      .populate('category', 'name slug')
      .sort({ order: 1 });
    
    res.json(banners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get banners by category
// @route   GET /api/banners/category/:categoryId
// @access  Public
export const getBannersByCategory = async (req, res) => {
  try {
    const currentDate = new Date();
    const banners = await Banner.find({
      category: req.params.categoryId,
      isActive: true,
      startDate: { $lte: currentDate },
      endDate: { $gte: currentDate },
    }).sort({ order: 1 });
    
    res.json(banners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};