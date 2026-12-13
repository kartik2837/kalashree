import express from 'express';
import {
  getHomePageData,
  getProducts,
  getProductById,
  getProductsByCategory,
  createProductReview,
  getProductReviews,
} from '../controllers/productController.js';

const router = express.Router();

// Lightweight in-memory TTL cache for fast public product reads
const productCache = new Map();

function cacheProductGet(ttlSeconds = 45) {
  return (req, res, next) => {
    if (req.method !== 'GET' || req.headers.authorization) {
      return next();
    }

    const key = req.originalUrl;
    const hit = productCache.get(key);
    if (hit && Date.now() < hit.expiresAt) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', `public, max-age=${ttlSeconds}`);
      return res.status(200).json(hit.data);
    }

    res.setHeader('X-Cache', 'MISS');
    res.setHeader('Cache-Control', `public, max-age=${ttlSeconds}`);

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300 && body) {
        productCache.set(key, {
          data: body,
          expiresAt: Date.now() + ttlSeconds * 1000,
        });
      }
      return originalJson(body);
    };

    next();
  };
}

export function clearProductRouteCache() {
  productCache.clear();
}

// Single combined fast route for Home Page
router.get('/home-data', cacheProductGet(60), getHomePageData);

// Public product routes
router.get('/', cacheProductGet(45), getProducts);
router.get('/category/:categoryId', cacheProductGet(45), getProductsByCategory);

// Dynamic Product Reviews routes
router.get('/:id/reviews', cacheProductGet(30), getProductReviews);
router.post(
  '/:id/reviews',
  (req, res, next) => {
    clearProductRouteCache();
    next();
  },
  createProductReview
);

// Single product route (always keep last)
router.get('/:id', cacheProductGet(45), getProductById);

export default router;