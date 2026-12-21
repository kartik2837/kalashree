// import express from 'express';
// import { createOrder, getMyOrders, getOrderById } from '../controllers/orderController.js';
// import { protect } from '../middleware/authMiddleware.js';

// const router = express.Router();

// // All order routes require login
// router.use(protect);

// router.post('/', createOrder);
// router.get('/myorders', getMyOrders);
// router.get('/:id', getOrderById);

// export default router;









// import express from 'express';
// import Order from '../models/Order.js';

// const router = express.Router();

// // ============ CREATE ORDER - PUBLIC (No login required for guest checkout) ============
// router.post('/', async (req, res) => {
//   try {
//     console.log("========================================");
//     console.log("📦 ORDER CREATION API CALLED");
//     console.log("========================================");
//     console.log("Request body:", JSON.stringify(req.body, null, 2));
    
//     const orderData = req.body;
    
//     // Generate order ID if not present
//     if (!orderData.orderId) {
//       const count = await Order.countDocuments();
//       orderData.orderId = `ORD${String(count + 1).padStart(6, '0')}`;
//     }
    
//     // Set default status for COD
//     if (orderData.paymentMethod === 'cod') {
//       orderData.orderStatus = 'confirmed';
//       orderData.paymentStatus = 'Pending';
//     }
    
//     // Create order
//     const order = new Order(orderData);
//     const savedOrder = await order.save();
    
//     console.log("✅ ORDER SAVED SUCCESSFULLY!");
//     console.log("Order ID:", savedOrder._id);
//     console.log("Order Number:", savedOrder.orderId);
//     console.log("========================================");
    
//     res.status(201).json({
//       success: true,
//       order: savedOrder,
//       message: "Order created successfully"
//     });
    
//   } catch (error) {
//     console.error("❌ ORDER CREATION ERROR:", error);
//     res.status(500).json({
//       success: false,
//       message: error.message,
//       stack: error.stack
//     });
//   }
// });

// // ============ GET MY ORDERS - Login Required ============
// router.get('/myorders', async (req, res) => {
//   try {
//     // For now, return all orders (since guest checkout)
//     // You can modify this later for user-specific orders
//     const orders = await Order.find().sort('-createdAt');
//     res.json(orders);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // ============ GET ORDER BY ID - PUBLIC ============
// router.get('/:id', async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id);
//     if (!order) {
//       return res.status(404).json({ message: 'Order not found' });
//     }
//     res.json(order);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // ============ TEST ROUTE - Check all orders ============
// router.get('/test/all', async (req, res) => {
//   try {
//     const orders = await Order.find().sort('-createdAt');
//     console.log(`📊 Total orders in database: ${orders.length}`);
//     res.json({
//       success: true,
//       count: orders.length,
//       orders: orders
//     });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// export default router;







// // routes/orderRoutes.js
// import express from 'express';
// import {
//   createOrder,
//   getMyOrders,
//   getOrderById,
// } from '../controllers/orderController.js';

// const router = express.Router();

// // ✅ Public – Guest checkout with shipment
// router.post('/', createOrder);

// // ✅ Get user orders (for logged-in users) – public fallback for guest
// router.get('/myorders', getMyOrders);

// // ✅ Get single order by ID
// router.get('/:id', getOrderById);

// // ✅ Test – all orders
// router.get('/test/all', async (req, res) => {
//   try {
//     const Order = (await import('../models/Order.js')).default;
//     const orders = await Order.find().sort('-createdAt');
//     res.json({ success: true, count: orders.length, orders });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// export default router;







// // routes/orderRoutes.js
// import express from 'express';
// import {
//   createOrder,
//   getMyOrders,
//   getOrderById,
//   acceptOrder,
//   rejectOrder,
//   updateShipmentStatus,
// } from '../controllers/orderController.js';

// const router = express.Router();

// router.post('/', createOrder);
// router.get('/myorders', getMyOrders);
// router.get('/:id', getOrderById);
// router.patch('/:id/accept', acceptOrder);
// router.patch('/:id/reject', rejectOrder);
// router.patch('/:id/shipment-status', updateShipmentStatus);

// export default router;







// // routes/orderRoutes.js
// import express from 'express';
// import {
//   createOrder,
//   getMyOrders,
//   getOrderById,
//   acceptOrder,
//   rejectOrder,
//   updateShipmentStatus,
//   cancelOrderByCustomer,  // 👈 NEW Import
// } from '../controllers/orderController.js';

// const router = express.Router();

// router.post('/', createOrder);
// router.get('/myorders', getMyOrders);
// router.get('/:id', getOrderById);
// router.patch('/:id/accept', acceptOrder);
// router.patch('/:id/reject', rejectOrder);
// router.patch('/:id/shipment-status', updateShipmentStatus);

// // ✅ NEW: Customer Cancel Route
// router.delete('/:id/cancel', cancelOrderByCustomer);

// export default router;










// routes/orderRoutes.js
import express from 'express';
import { protect } from '../middleware/authMiddleware.js'; // check exact filename in your backend/middleware folder
import {
  createOrder,
  getMyOrders,
  getOrderById,
  acceptOrder,
  rejectOrder,
  updateShipmentStatus,
  cancelOrderByCustomer,
} from '../controllers/orderController.js';

const router = express.Router();

// Optional protect on createOrder if logged-in checkout is required; keep as-is if guest checkout is allowed
router.post('/', createOrder);

// Protected routes — keep BEFORE /:id
router.get('/my-orders', protect, getMyOrders);
router.get('/myorders', protect, getMyOrders);

router.get('/:id', protect, getOrderById);
router.patch('/:id/accept', protect, acceptOrder);
router.patch('/:id/reject', protect, rejectOrder);
router.patch('/:id/shipment-status', protect, updateShipmentStatus);
router.delete('/:id/cancel', protect, cancelOrderByCustomer);

export default router;
