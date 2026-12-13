import express from 'express';
import { getCategories, getCategoryBySlug } from '../controllers/categoryController.js';

const router = express.Router();

// Public routes - sab dekh sakte hain categories
router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

export default router;