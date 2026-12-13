

// // src/api/adminApi.ts
// import apiClient from './apiClient';
// import type { Product, Category, Banner, Order, User, DashboardStats, Certificate } from '../types';

// export const adminApi = {
//   // ============ DASHBOARD ============
//   getStats: async (): Promise<DashboardStats> => {
//     const response = await apiClient.get('/stats');
//     return response.data;
//   },

//   // ============ PRODUCTS ============
//   getProducts: async (): Promise<Product[]> => {
//     const response = await apiClient.get('/products');
//     const data = response.data;
//     if (Array.isArray(data)) {
//       return data;
//     }
//     if (data?.data && Array.isArray(data.data)) {
//       return data.data;
//     }
//     if (data?.products && Array.isArray(data.products)) {
//       return data.products;
//     }
//     return [];
//   },

//   createProduct: async (formData: FormData): Promise<Product> => {
//     const response = await apiClient.post('/products', formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });
//     return response.data;
//   },

//   updateProduct: async (id: string, formData: FormData): Promise<Product> => {
//     const response = await apiClient.put(`/products/${id}`, formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });
//     return response.data;
//   },

//   deleteProduct: async (id: string): Promise<void> => {
//     await apiClient.delete(`/products/${id}`);
//   },

//   // ============ CATEGORIES ============
//   getCategories: async (): Promise<Category[]> => {
//     const response = await apiClient.get('/categories');
//     const data = response.data;
//     if (Array.isArray(data)) {
//       return data;
//     }
//     if (data?.data && Array.isArray(data.data)) {
//       return data.data;
//     }
//     if (data?.categories && Array.isArray(data.categories)) {
//       return data.categories;
//     }
//     return [];
//   },

//   createCategory: async (data: { name: string; subcategories?: Array<{ name: string }> }): Promise<Category> => {
//     const response = await apiClient.post('/categories', data);
//     return response.data;
//   },

//   updateCategory: async (id: string, data: { name?: string; subcategories?: Array<{ name: string }>; isActive?: boolean }): Promise<Category> => {
//     const response = await apiClient.put(`/categories/${id}`, data);
//     return response.data;
//   },

//   deleteCategory: async (id: string): Promise<void> => {
//     await apiClient.delete(`/categories/${id}`);
//   },

//   // ============ BANNERS ============
//   getBanners: async (): Promise<Banner[]> => {
//     const response = await apiClient.get('/banners');
//     const data = response.data;
//     if (Array.isArray(data)) {
//       return data;
//     }
//     if (data?.data && Array.isArray(data.data)) {
//       return data.data;
//     }
//     if (data?.banners && Array.isArray(data.banners)) {
//       return data.banners;
//     }
//     return [];
//   },

//   createBanner: async (formData: FormData): Promise<Banner> => {
//     const response = await apiClient.post('/banners', formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });
//     return response.data;
//   },

//   updateBanner: async (id: string, formData: FormData): Promise<Banner> => {
//     const response = await apiClient.put(`/banners/${id}`, formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });
//     return response.data;
//   },

//   deleteBanner: async (id: string): Promise<void> => {
//     await apiClient.delete(`/banners/${id}`);
//   },

//   // ============ ORDERS ============
//   getOrders: async (): Promise<Order[]> => {
//     const response = await apiClient.get('/orders');
//     const data = response.data;
//     if (Array.isArray(data)) {
//       return data;
//     }
//     if (data?.data && Array.isArray(data.data)) {
//       return data.data;
//     }
//     if (data?.orders && Array.isArray(data.orders)) {
//       return data.orders;
//     }
//     return [];
//   },

//   updateOrderStatus: async (id: string, orderStatus: string): Promise<Order> => {
//     const response = await apiClient.put(`/orders/${id}/status`, { orderStatus });
//     return response.data;
//   },

//   createOrder: async (orderData: any): Promise<any> => {
//     const response = await apiClient.post('/orders', orderData);
//     return response.data;
//   },

//   // ✅ Accept / Reject & Shipment Status (NEW)
//   acceptOrder: async (id: string): Promise<any> => {
//     const response = await apiClient.patch(`/orders/${id}/accept`);
//     return response.data;
//   },

//   rejectOrder: async (id: string): Promise<any> => {
//     const response = await apiClient.patch(`/orders/${id}/reject`);
//     return response.data;
//   },

//   updateShipmentStatus: async (id: string, status: string): Promise<any> => {
//     const response = await apiClient.patch(`/orders/${id}/shipment-status`, { status });
//     return response.data;
//   },

//   // ============ RAZORPAY PAYMENT ============
//   createRazorpayOrder: async (amount: number): Promise<any> => {
//     const response = await apiClient.post('/razorpay/create-order', { amount });
//     return response.data;
//   },

//   verifyRazorpayPayment: async (paymentData: any, orderData: any): Promise<any> => {
//     const response = await apiClient.post('/razorpay/verify-payment', {
//       ...paymentData,
//       orderData,
//     });
//     return response.data;
//   },

//   getRazorpayKey: async (): Promise<any> => {
//     const response = await apiClient.get('/razorpay/key');
//     return response.data;
//   },

//   getPaymentDetails: async (paymentId: string): Promise<any> => {
//     const response = await apiClient.get(`/razorpay/payment/${paymentId}`);
//     return response.data;
//   },

//   // ============ USERS ============
//   getUsers: async (): Promise<User[]> => {
//     const response = await apiClient.get('/users');
//     return response.data;
//   },

//   updateUserStatus: async (id: string, isActive: boolean): Promise<void> => {
//     await apiClient.put(`/users/${id}/status`, { isActive });
//   },

//   deleteUser: async (id: string): Promise<void> => {
//     await apiClient.delete(`/users/${id}`);
//   },

//   // ============ CERTIFICATES ============
//   getCertificates: async (): Promise<Certificate[]> => {
//     const response = await apiClient.get('/certificates');
//     const data = response.data;
//     if (Array.isArray(data)) {
//       return data;
//     }
//     if (data?.data && Array.isArray(data.data)) {
//       return data.data;
//     }
//     if (data?.certificates && Array.isArray(data.certificates)) {
//       return data.certificates;
//     }
//     return [];
//   },

//   getCertificateById: async (id: string): Promise<Certificate> => {
//     const response = await apiClient.get(`/certificates/${id}`);
//     return response.data.data || response.data;
//   },

//   createCertificate: async (formData: FormData): Promise<Certificate> => {
//     const response = await apiClient.post('/certificates', formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });
//     return response.data.data || response.data;
//   },

//   updateCertificate: async (id: string, formData: FormData): Promise<Certificate> => {
//     const response = await apiClient.put(`/certificates/${id}`, formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });
//     return response.data.data || response.data;
//   },

//   deleteCertificate: async (id: string): Promise<void> => {
//     await apiClient.delete(`/certificates/${id}`);
//   },

//   // ============ COUPONS ============
//   getCoupons: async (params?: { page?: number; limit?: number; search?: string; isActive?: boolean }): Promise<any> => {
//     const response = await apiClient.get('/coupons', { params });
//     return response.data;
//   },

//   getCouponById: async (id: string): Promise<any> => {
//     const response = await apiClient.get(`/coupons/${id}`);
//     return response.data;
//   },

//   createCoupon: async (data: any): Promise<any> => {
//     const response = await apiClient.post('/coupons', data);
//     return response.data;
//   },

//   updateCoupon: async (id: string, data: any): Promise<any> => {
//     const response = await apiClient.put(`/coupons/${id}`, data);
//     return response.data;
//   },

//   deleteCoupon: async (id: string): Promise<void> => {
//     await apiClient.delete(`/coupons/${id}`);
//   },

//   toggleCouponStatus: async (id: string): Promise<any> => {
//     const response = await apiClient.patch(`/coupons/${id}/toggle`);
//     return response.data;
//   },

//   validateCoupon: async (data: { code: string; cartTotal: number; userId?: string }): Promise<any> => {
//     const response = await apiClient.post('/coupons/validate', data);
//     return response.data;
//   },

//   applyCoupon: async (data: { code: string; orderId: string; userId: string }): Promise<any> => {
//     const response = await apiClient.post('/coupons/apply', data);
//     return response.data;
//   },
// };









// src/api/adminApi.ts
import apiClient from './apiClient';
import type { Product, Category, Banner, Order, User, DashboardStats, Certificate } from '../types';

export const adminApi = {
  // ============ DASHBOARD ============
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get('/stats');
    return response.data;
  },

  // ============ PRODUCTS ============
  getProducts: async (): Promise<Product[]> => {
    const response = await apiClient.get('/products');
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.products && Array.isArray(data.products)) {
      return data.products;
    }
    return [];
  },

  createProduct: async (formData: FormData): Promise<Product> => {
    const response = await apiClient.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  updateProduct: async (id: string, formData: FormData): Promise<Product> => {
    const response = await apiClient.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await apiClient.delete(`/products/${id}`);
  },

  // ============ CATEGORIES ============
  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get('/categories');
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.categories && Array.isArray(data.categories)) {
      return data.categories;
    }
    return [];
  },

  createCategory: async (data: { name: string; subcategories?: Array<{ name: string }> }): Promise<Category> => {
    const response = await apiClient.post('/categories', data);
    return response.data;
  },

  updateCategory: async (id: string, data: { name?: string; subcategories?: Array<{ name: string }>; isActive?: boolean }): Promise<Category> => {
    const response = await apiClient.put(`/categories/${id}`, data);
    return response.data;
  },

  deleteCategory: async (id: string): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
  },

  // ============ BANNERS ============
  getBanners: async (): Promise<Banner[]> => {
    const response = await apiClient.get('/banners');
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.banners && Array.isArray(data.banners)) {
      return data.banners;
    }
    return [];
  },

  createBanner: async (formData: FormData): Promise<Banner> => {
    const response = await apiClient.post('/banners', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  updateBanner: async (id: string, formData: FormData): Promise<Banner> => {
    const response = await apiClient.put(`/banners/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  deleteBanner: async (id: string): Promise<void> => {
    await apiClient.delete(`/banners/${id}`);
  },

  // ============ ORDERS ============
  getOrders: async (): Promise<Order[]> => {
    const response = await apiClient.get('/orders');
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.orders && Array.isArray(data.orders)) {
      return data.orders;
    }
    return [];
  },

  updateOrderStatus: async (id: string, orderStatus: string): Promise<Order> => {
    const response = await apiClient.put(`/orders/${id}/status`, { orderStatus });
    return response.data;
  },

  createOrder: async (orderData: any): Promise<any> => {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  // Accept / Reject & Shipment Status
  acceptOrder: async (id: string): Promise<any> => {
    const response = await apiClient.patch(`/orders/${id}/accept`);
    return response.data;
  },

  rejectOrder: async (id: string): Promise<any> => {
    const response = await apiClient.patch(`/orders/${id}/reject`);
    return response.data;
  },

  updateShipmentStatus: async (id: string, status: string): Promise<any> => {
    const response = await apiClient.patch(`/orders/${id}/shipment-status`, { status });
    return response.data;
  },

  // ============ RAZORPAY PAYMENT ============
  createRazorpayOrder: async (amount: number): Promise<any> => {
    const response = await apiClient.post('/razorpay/create-order', { amount });
    return response.data;
  },

  verifyRazorpayPayment: async (paymentData: any, orderData: any): Promise<any> => {
    const response = await apiClient.post('/razorpay/verify-payment', {
      ...paymentData,
      orderData,
    });
    return response.data;
  },

  getRazorpayKey: async (): Promise<any> => {
    const response = await apiClient.get('/razorpay/key');
    return response.data;
  },

  getPaymentDetails: async (paymentId: string): Promise<any> => {
    const response = await apiClient.get(`/razorpay/payment/${paymentId}`);
    return response.data;
  },

  // ============ USERS ============
  getUsers: async (): Promise<User[]> => {
    const response = await apiClient.get('/users');
    return response.data;
  },

  updateUserStatus: async (id: string, isActive: boolean): Promise<void> => {
    await apiClient.put(`/users/${id}/status`, { isActive });
  },

  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },

  // ============ CERTIFICATES ============
  getCertificates: async (): Promise<Certificate[]> => {
    const response = await apiClient.get('/certificates');
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.certificates && Array.isArray(data.certificates)) {
      return data.certificates;
    }
    return [];
  },

  getCertificateById: async (id: string): Promise<Certificate> => {
    const response = await apiClient.get(`/certificates/${id}`);
    return response.data.data || response.data;
  },

  createCertificate: async (formData: FormData): Promise<Certificate> => {
    const response = await apiClient.post('/certificates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data || response.data;
  },

  updateCertificate: async (id: string, formData: FormData): Promise<Certificate> => {
    const response = await apiClient.put(`/certificates/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data || response.data;
  },

  deleteCertificate: async (id: string): Promise<void> => {
    await apiClient.delete(`/certificates/${id}`);
  },

  // ============ COUPONS ============
  getCoupons: async (params?: { page?: number; limit?: number; search?: string; isActive?: boolean }): Promise<any> => {
    const response = await apiClient.get('/coupons', { params });
    return response.data;
  },

  getCouponById: async (id: string): Promise<any> => {
    const response = await apiClient.get(`/coupons/${id}`);
    return response.data;
  },

  createCoupon: async (data: any): Promise<any> => {
    const response = await apiClient.post('/coupons', data);
    return response.data;
  },

  updateCoupon: async (id: string, data: any): Promise<any> => {
    const response = await apiClient.put(`/coupons/${id}`, data);
    return response.data;
  },

  deleteCoupon: async (id: string): Promise<void> => {
    await apiClient.delete(`/coupons/${id}`);
  },

  toggleCouponStatus: async (id: string): Promise<any> => {
    const response = await apiClient.patch(`/coupons/${id}/toggle`);
    return response.data;
  },

  validateCoupon: async (data: { code: string; cartTotal: number; userId?: string }): Promise<any> => {
    const response = await apiClient.post('/coupons/validate', data);
    return response.data;
  },

  applyCoupon: async (data: { code: string; orderId: string; userId: string }): Promise<any> => {
    const response = await apiClient.post('/coupons/apply', data);
    return response.data;
  },
};






