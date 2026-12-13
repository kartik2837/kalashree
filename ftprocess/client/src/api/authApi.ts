
// api/authApi.ts
import apiClient from './apiClient';

export interface User {
  _id: string;
  id?: string; // For compatibility
  name: string;
  fullName?: string; // For Navbar compatibility
  email: string;
  role: string;
  token: string;
  phone?: string;
  profileImage?: string | null;
  bio?: string;
  company?: string;
  city?: string;
  joinDate?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string; // ✅ Add phone as optional field
}

// Helper function to transform user data for consistency
const transformUserData = (userData: any): User => {
  return {
    ...userData,
    fullName: userData.name || userData.fullName, // Add fullName for Navbar
    id: userData._id, // Add id for compatibility
  };
};

export const authApi = {
  // Customer Login (kept for backward compatibility)
  customerLogin: async (email: string, password: string): Promise<User> => {
    const response = await apiClient.post('/auth/login', { email, password });
    if (response.data.token) {
      const userData = transformUserData(response.data);
      localStorage.setItem('userInfo', JSON.stringify(userData));
      return userData;
    }
    return response.data;
  },

  // Customer Register (kept for backward compatibility)
  customerRegister: async (name: string, email: string, password: string): Promise<User> => {
    const response = await apiClient.post('/auth/register', { name, email, password });
    if (response.data.token) {
      const userData = transformUserData(response.data);
      localStorage.setItem('userInfo', JSON.stringify(userData));
      return userData;
    }
    return response.data;
  },

  // Admin Login
  adminLogin: async (email: string, password: string): Promise<User> => {
    const response = await apiClient.post('/auth/login', { email, password });
    
    if (response.data.role !== 'admin') {
      throw new Error('Access denied. Admin only.');
    }
    
    if (response.data.token) {
      const userData = transformUserData(response.data);
      localStorage.setItem('userInfo', JSON.stringify(userData));
      return userData;
    }
    return response.data;
  },

  // Generic User Login (modern approach)
  login: async (data: LoginData): Promise<User> => {
    const response = await apiClient.post('/auth/login', data);
    if (response.data.token) {
      const userData = transformUserData(response.data);
      localStorage.setItem('userInfo', JSON.stringify(userData));
      return userData;
    }
    return response.data;
  },

  // ✅ Updated Generic User Register with phone support
  register: async (data: RegisterData): Promise<User> => {
    const response = await apiClient.post('/auth/register', data);
    if (response.data.token) {
      const userData = transformUserData(response.data);
      localStorage.setItem('userInfo', JSON.stringify(userData));
      return userData;
    }
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('userInfo');
  },

  // Get current user
  getCurrentUser: (): User | null => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const user = JSON.parse(userInfo);
      // Ensure fullName and id exist for compatibility
      if (!user.fullName && user.name) {
        user.fullName = user.name;
      }
      if (!user.id && user._id) {
        user.id = user._id;
      }
      return user;
    }
    return null;
  },
};


export default authApi;