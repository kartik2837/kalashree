
// api/categoryApi.ts
import apiClient from './apiClient';

export interface Category {
  _id: string;
  id?: string; // For compatibility
  name: string;
  slug: string;
  image?: string;
  description?: string;
  parent?: string | Category; // For nested categories
  children?: Category[]; // For subcategories
  productsCount?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryFilters {
  includeInactive?: boolean;
  parentOnly?: boolean;
  limit?: number;
}

// Helper function to transform category data for consistency
const transformCategoryData = (category: any): Category => {
  return {
    ...category,
    id: category.id || category._id,
  };
};

// Helper to transform array of categories
const transformCategoriesArray = (categories: any[]): Category[] => {
  return categories.map(transformCategoryData);
};

export const categoryApi = {
  // Get all categories
  getAllCategories: async (params?: CategoryFilters): Promise<Category[]> => {
    const response = await apiClient.get('/categories', { params });
    return transformCategoriesArray(response.data);
  },

  // Get active categories only (commonly used)
  getActiveCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get('/categories/active');
    return transformCategoriesArray(response.data);
  },

  // Get category by slug
  getCategoryBySlug: async (slug: string): Promise<Category> => {
    const response = await apiClient.get(`/categories/${slug}`);
    return transformCategoryData(response.data);
  },

  // Get category by ID
  getCategoryById: async (id: string): Promise<Category> => {
    const response = await apiClient.get(`/categories/id/${id}`);
    return transformCategoryData(response.data);
  },

  // Get main/parent categories (for navigation menus)
  getParentCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get('/categories/parents');
    return transformCategoriesArray(response.data);
  },

  // Get subcategories by parent ID
  getSubCategories: async (parentId: string): Promise<Category[]> => {
    const response = await apiClient.get(`/categories/${parentId}/subcategories`);
    return transformCategoriesArray(response.data);
  },

  // Get category tree (nested structure for dropdowns)
  getCategoryTree: async (): Promise<Category[]> => {
    const response = await apiClient.get('/categories/tree');
    return transformCategoriesArray(response.data);
  },

  // Get categories with product count
  getCategoriesWithCount: async (): Promise<Category[]> => {
    const response = await apiClient.get('/categories/with-count');
    return transformCategoriesArray(response.data);
  },

  // Get popular categories (for homepage)
  getPopularCategories: async (limit: number = 6): Promise<Category[]> => {
    const response = await apiClient.get('/categories/popular', { params: { limit } });
    return transformCategoriesArray(response.data);
  },
};

export default categoryApi;