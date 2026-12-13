
// routes/deliveryRoutes.js
import express from 'express';
import {
  checkServiceability,
  createShipment,
  generateLabel,
  trackShipment,
  cancelShipment,
  webhookHandler,
} from '../controllers/delhiveryController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/serviceability', checkServiceability);
router.get('/track/:awb', trackShipment);

// Webhook
router.post('/webhook', webhookHandler);

// Admin routes
router.post('/shipment', protect, admin, createShipment);
router.post('/label/:awb', protect, admin, generateLabel); // ✅ POST
router.delete('/cancel/:awb', protect, admin, cancelShipment);

// Test route
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Delivery router is working!' });
});

export default router;
