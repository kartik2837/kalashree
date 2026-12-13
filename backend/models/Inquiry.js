// backend/models/Inquiry.js
import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    default: null
  },
  productName: {
    type: String,
    trim: true,
    default: null
  },
  inquiryType: {
    type: String,
    enum: ['general', 'product', 'pricing', 'bulk-order', 'custom', 'other'],
    default: 'general'
  },
  companyName: {
    type: String,
    trim: true,
    default: null
  },
  country: {
    type: String,
    trim: true,
    default: null
  },
  preferredContact: {
    type: String,
    enum: ['email', 'phone', 'both'],
    default: 'email'
  },
  bestTimeToCall: {
    type: String,
    trim: true,
    default: null
  },
  attachments: [{
    type: String,
    default: []
  }],
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'resolved', 'rejected'],
    default: 'pending'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    trim: true,
    default: null
  },
  assignedTo: {
    type: String,
    trim: true,
    default: null
  },
  respondedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for faster queries
inquirySchema.index({ email: 1 });
inquirySchema.index({ status: 1 });
inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ isRead: 1 });

const Inquiry = mongoose.model('Inquiry', inquirySchema);

export default Inquiry;