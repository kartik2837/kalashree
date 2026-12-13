

// api/productApi.ts
import apiClient from './apiClient';

export interface Product {
  _id: string;
  id?: string; // For compatibility
  name: string;
  slug: string;
  price: number;
  description: string;
  images: string[];
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  reviews?: Array<{
    _id: string;
    user: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
  rating?: number;
  numReviews?: number;
}

export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'popular';
  page?: number;
  limit?: number;
}

export interface ProductResponse {
  products: Product[];
  total: number;
  page: number;
  pages: number;
}

// Helper function to transform product data for consistency
const transformProductData = (product: any): Product => {
  return {
    ...product,
    id: product.id || product._id,
  };
};

// Helper to transform array of products
const transformProductsArray = (products: any[]): Product[] => {
  return products.map(transformProductData);
};

export const productApi = {
  // Get all products with advanced filters
  getAllProducts: async (params?: ProductFilters): Promise<ProductResponse | Product[]> => {
    const response = await apiClient.get('/products', { params });
    
    // If response has pagination structure
    if (response.data.products && Array.isArray(response.data.products)) {
      return {
        ...response.data,
        products: transformProductsArray(response.data.products),
      };
    }
    
    // If response is just an array
    return transformProductsArray(response.data);
  },

  // Get single product by ID
  getProductById: async (id: string): Promise<Product> => {
    const response = await apiClient.get(`/products/${id}`);
    return transformProductData(response.data);
  },

  // Get product by slug (SEO friendly)
  getProductBySlug: async (slug: string): Promise<Product> => {
    const response = await apiClient.get(`/products/slug/${slug}`);
    return transformProductData(response.data);
  },

  // Get products by category
  getProductsByCategory: async (categoryId: string, params?: Omit<ProductFilters, 'category'>): Promise<ProductResponse | Product[]> => {
    const response = await apiClient.get(`/products/category/${categoryId}`, { params });
    
    if (response.data.products && Array.isArray(response.data.products)) {
      return {
        ...response.data,
        products: transformProductsArray(response.data.products),
      };
    }
    
    return transformProductsArray(response.data);
  },

  // Get featured products
  getFeaturedProducts: async (limit: number = 10): Promise<Product[]> => {
    const response = await apiClient.get('/products/featured', { params: { limit } });
    return transformProductsArray(response.data);
  },

  // Get related products
  getRelatedProducts: async (productId: string, limit: number = 5): Promise<Product[]> => {
    const response = await apiClient.get(`/products/${productId}/related`, { params: { limit } });
    return transformProductsArray(response.data);
  },

  // Search products
  searchProducts: async (query: string, params?: Omit<ProductFilters, 'search'>): Promise<ProductResponse | Product[]> => {
    const response = await apiClient.get('/products/search', { 
      params: { q: query, ...params } 
    });
    
    if (response.data.products && Array.isArray(response.data.products)) {
      return {
        ...response.data,
        products: transformProductsArray(response.data.products),
      };
    }
    
    return transformProductsArray(response.data);
  },

  // Get products by IDs (for cart/wishlist)
  getProductsByIds: async (ids: string[]): Promise<Product[]> => {
    const response = await apiClient.post('/products/batch', { ids });
    return transformProductsArray(response.data);
  },
};

export default productApi; 