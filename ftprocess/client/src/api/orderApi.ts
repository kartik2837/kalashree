

// api/orderApi.ts
import apiClient from './apiClient';

export interface OrderItem {
  product: string;
  id?: string; // For compatibility
  name: string;
  price: number;
  quantity: number;
  image: string;
  variant?: string; // For product variants
  discount?: number; // Item level discount
  totalPrice?: number; // Calculated price * quantity
}

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email?: string;
  landmark?: string;
  state?: string;
}

export interface PaymentDetails {
  method: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId?: string;
  paymentDate?: string;
}

export interface Order {
  _id: string;
  id?: string; // For compatibility
  user: string;
  userEmail?: string;
  userName?: string;
  items: OrderItem[];
  itemsCount?: number;
  totalAmount: number;
  subtotal?: number;
  tax?: number;
  shippingCost?: number;
  discount?: number;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentDetails?: PaymentDetails;
  trackingNumber?: string;
  trackingUrl?: string;
  notes?: string;
  couponCode?: string;
  couponDiscount?: number;
  createdAt: string;
  updatedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'createdAt' | 'totalAmount' | 'orderStatus';
  sortOrder?: 'asc' | 'desc';
}

export interface OrderResponse {
  orders: Order[];
  total: number;
  page: number;
  pages: number;
}

// Helper function to transform order data for consistency
const transformOrderData = (order: any): Order => {
  const transformed = {
    ...order,
    id: order.id || order._id,
    itemsCount: order.itemsCount || order.items?.length || 0,
    subtotal: order.subtotal || order.totalAmount,
  };
  
  // Transform each order item
  if (transformed.items && Array.isArray(transformed.items)) {
    transformed.items = transformed.items.map((item: any) => ({
      ...item,
      id: item.id || item._id,
      totalPrice: item.totalPrice || (item.price * item.quantity),
    }));
  }
  
  return transformed;
};

// Helper to transform array of orders
const transformOrdersArray = (orders: any[]): Order[] => {
  return orders.map(transformOrderData);
};

export const orderApi = {
  // Create new order
  createOrder: async (orderData: {
    items: OrderItem[];
    totalAmount: number;
    shippingAddress: ShippingAddress;
    paymentMethod: string;
    couponCode?: string;
    notes?: string;
  }): Promise<Order> => {
    const response = await apiClient.post('/orders', orderData);
    return transformOrderData(response.data);
  },

  // Get my orders (paginated)
  getMyOrders: async (params?: OrderFilters): Promise<OrderResponse | Order[]> => {
    const response = await apiClient.get('/orders/myorders', { params });
    
    // If response has pagination structure
    if (response.data.orders && Array.isArray(response.data.orders)) {
      return {
        ...response.data,
        orders: transformOrdersArray(response.data.orders),
      };
    }
    
    // If response is just an array
    return transformOrdersArray(response.data);
  },

  // Get order by ID
  getOrderById: async (id: string): Promise<Order> => {
    const response = await apiClient.get(`/orders/${id}`);
    return transformOrderData(response.data);
  },

  // Cancel order
  cancelOrder: async (id: string, reason?: string): Promise<Order> => {
    const response = await apiClient.put(`/orders/${id}/cancel`, { reason });
    return transformOrderData(response.data);
  },

  // Get order status
  getOrderStatus: async (id: string): Promise<{ status: string; trackingNumber?: string }> => {
    const response = await apiClient.get(`/orders/${id}/status`);
    return response.data;
  },

  // Track order
  trackOrder: async (id: string): Promise<{
    status: string;
    trackingNumber?: string;
    trackingUrl?: string;
    estimatedDelivery?: string;
  }> => {
    const response = await apiClient.get(`/orders/${id}/track`);
    return response.data;
  },

  // Get order summary (for invoice)
  getOrderSummary: async (id: string): Promise<{
    order: Order;
    invoiceNumber: string;
    invoiceUrl: string;
  }> => {
    const response = await apiClient.get(`/orders/${id}/summary`);
    return {
      ...response.data,
      order: transformOrderData(response.data.order),
    };
  },

  // Request order return
  requestReturn: async (id: string, reason: string, description?: string): Promise<{ message: string; returnId: string }> => {
    const response = await apiClient.post(`/orders/${id}/return`, { reason, description });
    return response.data;
  },

  // Get order history (all user orders with timeline)
  getOrderHistory: async (params?: OrderFilters): Promise<OrderResponse> => {
    const response = await apiClient.get('/orders/history', { params });
    return {
      ...response.data,
      orders: transformOrdersArray(response.data.orders),
    };
  },

  // Reorder (create new order from previous order)
  reorder: async (orderId: string, modifications?: {
    updateQuantities?: Record<string, number>;
    removeItems?: string[];
  }): Promise<Order> => {
    const response = await apiClient.post(`/orders/${orderId}/reorder`, modifications);
    return transformOrderData(response.data);
  },

  // Verify payment
  verifyPayment: async (orderId: string, paymentData: any): Promise<{ success: boolean; order: Order }> => {
    const response = await apiClient.post(`/orders/${orderId}/verify-payment`, paymentData);
    return {
      ...response.data,
      order: transformOrderData(response.data.order),
    };
  },
};

export default orderApi;