// import mongoose from 'mongoose';

// const orderSchema = new mongoose.Schema(
//   {
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User',
//       required: true,
//     },
//     items: [
//       {
//         product: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: 'Product',
//           required: true,
//         },
//         name: String,
//         price: Number,
//         quantity: Number,
//         image: String,
//       },
//     ],
//     totalAmount: {
//       type: Number,
//       required: true,
//     },
//     shippingAddress: {
//       fullName: { type: String, required: true },
//       address: { type: String, required: true },
//       city: { type: String, required: true },
//       postalCode: { type: String, required: true },
//       country: { type: String, required: true },
//       phone: { type: String, required: true },
//     },
//     paymentMethod: {
//       type: String,
//       required: true,
//       enum: ['COD', 'Card', 'UPI'],
//       default: 'COD',
//     },
//     paymentStatus: {
//       type: String,
//       enum: ['Pending', 'Paid', 'Failed'],
//       default: 'Pending',
//     },
//     orderStatus: {
//       type: String,
//       enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'],
//       default: 'Processing',
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// const Order = mongoose.model('Order', orderSchema);
// export default Order;









// import mongoose from 'mongoose';

// const orderSchema = new mongoose.Schema(
//   {
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User',
//       required: false,
//     },
//     items: [
//       {
//         product: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: 'Product',
//           required: false,
//         },
//         productId: { type: String },
//         name: String,
//         price: Number,
//         quantity: Number,
//         image: String,
//       },
//     ],
//     totalAmount: { type: Number, required: true },
//     subtotal: { type: Number, default: 0 },
//     gst: { type: Number, default: 0 },
//     shipping: { type: Number, default: 0 },
    
//     // Customer Details
//     fullName: { type: String, required: true },
//     email: { type: String, required: true },
//     phone: { type: String, required: true },
//     address: { type: String, required: true },
//     city: { type: String, required: true },
//     state: { type: String, required: true },
//     pincode: { type: String, required: true },
    
//     shippingAddress: {
//       fullName: { type: String },
//       address: { type: String },
//       city: { type: String },
//       postalCode: { type: String },
//       country: { type: String, default: 'India' },
//       phone: { type: String },
//     },
    
//     paymentMethod: {
//       type: String,
//       required: true,
//       enum: ['cod', 'razorpay'],
//       default: 'cod',
//     },
//     paymentStatus: {
//       type: String,
//       enum: ['Pending', 'Paid', 'Failed'],
//       default: 'Pending',
//     },



//     couponCode: { type: String, default: null },
// couponDiscount: { type: Number, default: 0 },
// couponApplied: { type: Boolean, default: false },
    
//     razorpayOrderId: { type: String },
//     razorpayPaymentId: { type: String },
//     razorpaySignature: { type: String },
    
//     orderStatus: {
//       type: String,
//       enum: ['confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
//       default: 'confirmed',
//     },
//     orderId: { type: String, unique: true, default: () => `ORD${Date.now()}` },
//   },
//   { timestamps: true }
// );

// const Order = mongoose.model('Order', orderSchema);
// export default Order;








// import mongoose from 'mongoose';

// const orderSchema = new mongoose.Schema(
//   {
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User',
//       required: false,
//     },
//     items: [
//       {
//         product: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: 'Product',
//           required: false,
//         },
//         productId: { type: String },
//         name: String,
//         price: Number,
//         quantity: Number,
//         image: String,
//       },
//     ],
//     totalAmount: { type: Number, required: true },
//     subtotal: { type: Number, default: 0 },
//     gst: { type: Number, default: 0 },
//     shipping: { type: Number, default: 0 }, // Delivery Fee
//     deliveryFee: { type: Number, default: 0 }, // Alias for clarity (optional)
    
//     // Customer Details
//     fullName: { type: String, required: true },
//     email: { type: String, required: true },
//     phone: { type: String, required: true },
//     address: { type: String, required: true },
//     city: { type: String, required: true },
//     state: { type: String, required: true },
//     pincode: { type: String, required: true },
    
//     shippingAddress: {
//       fullName: { type: String },
//       address: { type: String },
//       city: { type: String },
//       postalCode: { type: String },
//       country: { type: String, default: 'India' },
//       phone: { type: String },
//     },
    
//     paymentMethod: {
//       type: String,
//       required: true,
//       enum: ['cod', 'razorpay'],
//       default: 'cod',
//     },
//     paymentStatus: {
//       type: String,
//       enum: ['Pending', 'Paid', 'Failed'],
//       default: 'Pending',
//     },

//     // Coupon Fields
//     couponCode: { type: String, default: null },
//     couponDiscount: { type: Number, default: 0 },
//     couponApplied: { type: Boolean, default: false },
    
//     // Razorpay Fields
//     razorpayOrderId: { type: String },
//     razorpayPaymentId: { type: String },
//     razorpaySignature: { type: String },
    
//     // Order Status
//     orderStatus: {
//       type: String,
//       enum: ['confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
//       default: 'confirmed',
//     },
//     orderId: { type: String, unique: true, default: () => `ORD${Date.now()}` },

//     // ========== 🚚 DELHIVERY SHIPPING FIELDS ==========
//     awbNumber: {
//       type: String,
//       default: null,
//       index: true, // for faster lookup
//     },
//     courierPartner: {
//       type: String,
//       default: 'Delhivery',
//     },
//     trackingUrl: {
//       type: String,
//       default: null,
//     },
//     shipmentId: {
//       type: String,
//       default: null,
//     },
//     shippingLabel: {
//       type: String, // Base64 or URL of the PDF label
//       default: null,
//     },
//     shipmentStatus: {
//       type: String,
//       enum: ['pending', 'picked', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled'],
//       default: 'pending',
//     },
//     estimatedDelivery: {
//       type: Date,
//       default: null,
//     },
//     deliveryWebhookData: {
//       type: mongoose.Schema.Types.Mixed,
//       default: null,
//     },
//     // Optional: store webhook history
//     webhookHistory: [
//       {
//         status: String,
//         status_date: Date,
//         details: mongoose.Schema.Types.Mixed,
//         receivedAt: { type: Date, default: Date.now },
//       },
//     ],
//   },
//   { timestamps: true }
// );

// // Index for AWB lookups
// orderSchema.index({ awbNumber: 1 });

// const Order = mongoose.model('Order', orderSchema);
// export default Order;






// models/Order.js
import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: false,
        },
        productId: { type: String },
        name: String,
        price: Number,
        quantity: Number,
        image: String,
      },
    ],
    totalAmount: { type: Number, required: true },
    subtotal: { type: Number, default: 0 },
    gst: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },

    // Customer Details
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },

    shippingAddress: {
      fullName: { type: String },
      address: { type: String },
      city: { type: String },
      postalCode: { type: String },
      country: { type: String, default: 'India' },
      phone: { type: String },
    },

    paymentMethod: {
      type: String,
      required: true,
      enum: ['cod', 'razorpay'],
      default: 'cod',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed'],
      default: 'Pending',
    },

    // Coupon
    couponCode: { type: String, default: null },
    couponDiscount: { type: Number, default: 0 },
    couponApplied: { type: Boolean, default: false },

    // Razorpay
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },

    // ========== ORDER STATUS (UPDATED) ==========
    orderStatus: {
      type: String,
      enum: [
        'confirmed',   // New order placed
        'accepted',    // Admin accepted – NEW
        'rejected',    // Admin rejected – NEW
        'processing',
        'shipped',
        'delivered',
        'cancelled',
      ],
      default: 'confirmed',
    },

    orderId: { type: String, unique: true, default: () => `ORD${Date.now()}` },

    // ========== DELHIVERY SHIPPING FIELDS (UPDATED) ==========
    awbNumber: { type: String, default: null, index: true },
    courierPartner: { type: String, default: 'Delhivery' },
    trackingUrl: { type: String, default: null },
    shipmentId: { type: String, default: null },
    shippingLabel: { type: String, default: null },

    // ✅ NEW shipmentStatus enum with 'packed'
    shipmentStatus: {
      type: String,
      enum: [
        'pending',
        'packed',           // NEW – after acceptance
        'picked',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
    },

    estimatedDelivery: { type: Date, default: null },
    deliveryWebhookData: { type: mongoose.Schema.Types.Mixed, default: null },
    webhookHistory: [
      {
        status: String,
        status_date: Date,
        details: mongoose.Schema.Types.Mixed,
        receivedAt: { type: Date, default: Date.now },
      },
    ],

    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

// Index for faster lookups
orderSchema.index({ awbNumber: 1 });
orderSchema.index({ orderId: 1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;