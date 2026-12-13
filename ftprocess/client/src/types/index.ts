// src/types.ts

export interface Product {
  _id: string;
  name: string;
  slug: string;
  price?: number;
  sellingPrice?: number;
  mrp?: number;
  description: string;
  category: string | { _id: string; name: string; slug: string };
  subcategory?: string;
  stock: number;
  images: string[];
  media?: {
    type: 'image' | 'video';
    url: string;
    publicId?: string;
    thumbnail?: string;
  }[];
  sizes?: string[];
  isActive: boolean;
  isFeatured?: boolean;
  specifications?: {
    material?: string;
    dimensions?: string;
    warranty?: string;
    assembly?: string;
    brand?: string;
    model?: string;
    weight?: string;
    capacity?: string;
    power?: string;
  };
  createdAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  isActive: boolean;
  subcategories?: { name: string; slug: string; isActive: boolean }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Banner {
  _id: string;
  image?: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  isActive: boolean;
  order: number;
  media?: {
    type: 'image' | 'video';
    url: string;
    publicId?: string;
    thumbnail?: string;
  };
  category?: string | { _id: string; name: string }; // ✅ EditBanner के लिए
  createdAt?: string;
  updatedAt?: string;
}

export interface Order {
  _id: string;
  orderId?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  totalAmount: number;
  subtotal?: number;
  gst?: number;
  deliveryFee?: number;
  couponCode?: string | null;
  couponDiscount?: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  items: {
    productId?: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    size?: string;
  }[];
  createdAt: string;
  user?: { name?: string; email?: string };
  awbNumber?: string | null;
  shipmentStatus?: string;
  trackingUrl?: string | null;
  shipmentId?: string | null;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: 'user' | 'admin';
  isActive: boolean;
  phone?: string;
  fullName?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalAdmins: number;
  totalRevenue: number;
  totalCategories: number;
  activeProducts: number;
  activeUsers: number;
  averageOrderValue: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  recentOrders: any[];
  recentUsers: any[];
}

export interface Certificate {
  _id: string;
  title: string;
  image: string;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
  // ✅ EditCertificate के लिए
  certificateId?: string;
  studentName?: string;
  courseName?: string;
  issueDate?: string;
  certificateImage?: string;
}
