// import express from 'express';
// import { getBanners, getBannersByCategory } from '../controllers/bannerController.js';

// const router = express.Router();

// // Public routes - sab dekh sakte hain banners
// router.get('/', getBanners);
// router.get('/category/:categoryId', getBannersByCategory);

// export default router;










import express from 'express';
import Banner from '../models/Banner.js';

const router = express.Router();

// Public routes - sab dekh sakte hain banners
router.get('/', async (req, res) => {
  try {
    const banners = await Banner.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 });
    
    console.log(`📸 Found ${banners.length} active banners`);
    
    res.json({
      success: true,
      data: banners
    });
  } catch (error) {
    console.error('Error fetching banners:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

router.get('/category/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    
    const banners = await Banner.find({ 
      isActive: true,
      category: categoryId 
    }).sort({ order: 1, createdAt: -1 });
    
    res.json({
      success: true,
      data: banners
    });
  } catch (error) {
    console.error('Error fetching banners by category:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

export default router;