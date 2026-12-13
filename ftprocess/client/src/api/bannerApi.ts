

// api/bannerApi.ts
import apiClient from './apiClient';

export interface Banner {
  _id: string;
  id?: string; // For compatibility
  title: string;
  subtitle?: string;
  description?: string;
  image: string;
  mobileImage?: string; // For responsive design
  category?: {
    _id: string;
    id?: string;
    name: string;
    slug: string;
  };
  product?: {
    _id: string;
    id?: string;
    name: string;
    slug: string;
  };
  link?: string;
  buttonText?: string;
  buttonLink?: string;
  order: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  backgroundColor?: string;
  textColor?: string;
  position?: 'home' | 'category' | 'product' | 'checkout';
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerFilters {
  position?: string;
  isActive?: boolean;
  category?: string;
  limit?: number;
}

// Helper function to transform banner data for consistency
const transformBannerData = (banner: any): Banner => {
  const transformed = {
    ...banner,
    id: banner.id || banner._id,
  };
  
  // Transform category if exists
  if (transformed.category && transformed.category._id) {
    transformed.category = {
      ...transformed.category,
      id: transformed.category.id || transformed.category._id,
    };
  }
  
  // Transform product if exists
  if (transformed.product && transformed.product._id) {
    transformed.product = {
      ...transformed.product,
      id: transformed.product.id || transformed.product._id,
    };
  }
  
  return transformed;
};

// Helper to transform array of banners
const transformBannersArray = (banners: any[]): Banner[] => {
  return banners.map(transformBannerData);
};

export const bannerApi = {
  // Get all banners (active only by default)
  getAllBanners: async (params?: BannerFilters): Promise<Banner[]> => {
    const response = await apiClient.get('/banners', { params });
    return transformBannersArray(response.data);
  },

  // Get active banners (for homepage)
  getActiveBanners: async (params?: Omit<BannerFilters, 'isActive'>): Promise<Banner[]> => {
    const response = await apiClient.get('/banners/active', { params });
    return transformBannersArray(response.data);
  },

  // Get banners by category
  getBannersByCategory: async (categoryId: string, params?: Omit<BannerFilters, 'category'>): Promise<Banner[]> => {
    const response = await apiClient.get(`/banners/category/${categoryId}`, { params });
    return transformBannersArray(response.data);
  },

  // Get banner by ID
  getBannerById: async (id: string): Promise<Banner> => {
    const response = await apiClient.get(`/banners/${id}`);
    return transformBannerData(response.data);
  },

  // Get home page banners (ordered)
  getHomeBanners: async (limit?: number): Promise<Banner[]> => {
    const response = await apiClient.get('/banners/home', { params: { limit } });
    return transformBannersArray(response.data);
  },

  // Get banners by position
  getBannersByPosition: async (position: string, limit?: number): Promise<Banner[]> => {
    const response = await apiClient.get(`/banners/position/${position}`, { params: { limit } });
    return transformBannersArray(response.data);
  },

  // Get banners that are currently active (based on date range)
  getCurrentBanners: async (params?: BannerFilters): Promise<Banner[]> => {
    const response = await apiClient.get('/banners/current', { params });
    return transformBannersArray(response.data);
  },

  // Get banners for specific product
  getBannersByProduct: async (productId: string): Promise<Banner[]> => {
    const response = await apiClient.get(`/banners/product/${productId}`);
    return transformBannersArray(response.data);
  },

  // Get banners sorted by order
  getSortedBanners: async (params?: BannerFilters): Promise<Banner[]> => {
    const response = await apiClient.get('/banners/sorted', { params });
    return transformBannersArray(response.data);
  },
};

export default bannerApi;