// import React, { createContext, useState, useEffect, useContext } from 'react';
// import { authApi } from '../api/authApi';
// import type { User } from '../api/authApi';

// interface AuthContextType {
//   user: User | null;
//   loading: boolean;
//   login: (email: string, password: string) => Promise<void>;
//   register: (name: string, email: string, password: string) => Promise<void>;
//   logout: () => void;
//   isAuthenticated: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }
//   return context;
// };

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const currentUser = authApi.getCurrentUser();
//     setUser(currentUser);
//     setLoading(false);
//   }, []);

//   const login = async (email: string, password: string) => {
//     const userData = await authApi.login({ email, password });
//     setUser(userData);
//   };

//   const register = async (name: string, email: string, password: string) => {
//     const userData = await authApi.register({ name, email, password });
//     setUser(userData);
//   };

//   const logout = () => {
//     authApi.logout();
//     setUser(null);
//   };

//   const isAuthenticated = !!user;

//   return (
//     <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };







// // context/AuthContext.tsx
// import React, { createContext, useState, useEffect, useContext } from 'react';
// import { authApi } from '../api/authApi';
// import type { User } from '../api/authApi';

// interface AuthContextType {
//   user: User | null;
//   loading: boolean;
//   login: (email: string, password: string) => Promise<void>;
//   register: (name: string, email: string, password: string) => Promise<void>;
//   logout: () => void;
//   isAuthenticated: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const useAuth = (): AuthContextType => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }
//   return context;
// };

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     // Load user from localStorage on mount
//     const loadUser = () => {
//       try {
//         const currentUser = authApi.getCurrentUser();
//         setUser(currentUser);
//       } catch (error) {
//         console.error('Failed to load user:', error);
//         setUser(null);
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadUser();
//   }, []);

//   const login = async (email: string, password: string) => {
//     try {
//       const userData = await authApi.login({ email, password });
//       setUser(userData);
//     } catch (error: any) {
//       console.error('Login error:', error);
//       throw new Error(error.response?.data?.message || 'Login failed');
//     }
//   };

//   const register = async (name: string, email: string, password: string) => {
//     try {
//       const userData = await authApi.register({ name, email, password });
//       setUser(userData);
//     } catch (error: any) {
//       console.error('Register error:', error);
//       throw new Error(error.response?.data?.message || 'Registration failed');
//     }
//   };

//   const logout = () => {
//     try {
//       authApi.logout();
//       setUser(null);
//     } catch (error) {
//       console.error('Logout error:', error);
//     }
//   };

//   const isAuthenticated = !!user;

//   return (
//     <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };










// // context/AuthContext.tsx
// import React, { createContext, useState, useEffect, useContext } from 'react';
// import { authApi } from '../api/authApi';
// import type { User } from '../api/authApi';
// import toast from 'react-hot-toast';

// interface AuthContextType {
//   user: User | null;
//   loading: boolean;
//   // Legacy methods (for backward compatibility)
//   customerLogin: (email: string, password: string) => Promise<void>;
//   customerRegister: (name: string, email: string, password: string) => Promise<void>;
//   adminLogin: (email: string, password: string) => Promise<void>;
//   // Modern methods
//   login: (email: string, password: string) => Promise<void>;
//   register: (name: string, email: string, password: string) => Promise<void>;
//   // Common method
//   logout: () => void;
//   // Helper properties
//   isAuthenticated: boolean;
//   isAdmin: boolean;
//   isCustomer: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const useAuth = (): AuthContextType => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }
//   return context;
// };

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     // Load user from localStorage on mount
//     const loadUser = () => {
//       try {
//         const currentUser = authApi.getCurrentUser();
//         setUser(currentUser);
//       } catch (error) {
//         console.error('Failed to load user:', error);
//         setUser(null);
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadUser();
//   }, []);

//   // Customer Login (legacy)
//   const customerLogin = async (email: string, password: string) => {
//     try {
//       const userData = await authApi.customerLogin(email, password);
//       setUser(userData);
//       toast.success('Login successful!');
//     } catch (error: any) {
//       const message = error.response?.data?.message || error.message || 'Login failed';
//       toast.error(message);
//       throw error;
//     }
//   };

//   // Customer Register (legacy)
//   const customerRegister = async (name: string, email: string, password: string) => {
//     try {
//       const userData = await authApi.customerRegister(name, email, password);
//       setUser(userData);
//       toast.success('Account created successfully!');
//     } catch (error: any) {
//       const message = error.response?.data?.message || error.message || 'Registration failed';
//       toast.error(message);
//       throw error;
//     }
//   };

//   // Admin Login (legacy)
//   const adminLogin = async (email: string, password: string) => {
//     try {
//       const userData = await authApi.adminLogin(email, password);
//       setUser(userData);
//       toast.success('Welcome Admin!');
//     } catch (error: any) {
//       const message = error.message || 'Login failed';
//       toast.error(message);
//       throw error;
//     }
//   };

//   // Modern Login
//   const login = async (email: string, password: string) => {
//     try {
//       const userData = await authApi.login({ email, password });
//       setUser(userData);
      
//       // Show different message for admin
//       if (userData.role === 'admin') {
//         toast.success('Welcome Admin!');
//       } else {
//         toast.success('Login successful!');
//       }
//     } catch (error: any) {
//       const message = error.response?.data?.message || error.message || 'Login failed';
//       toast.error(message);
//       throw new Error(message);
//     }
//   };

//   // Modern Register
//   const register = async (name: string, email: string, password: string) => {
//     try {
//       const userData = await authApi.register({ name, email, password });
//       setUser(userData);
//       toast.success('Account created successfully!');
//     } catch (error: any) {
//       const message = error.response?.data?.message || error.message || 'Registration failed';
//       toast.error(message);
//       throw new Error(message);
//     }
//   };

//   // Logout
//   const logout = () => {
//     try {
//       authApi.logout();
//       setUser(null);
//       toast.success('Logged out successfully');
//     } catch (error) {
//       console.error('Logout error:', error);
//       toast.error('Logout failed');
//     }
//   };

//   // Helper properties
//   const isAuthenticated = !!user;
//   const isAdmin = user?.role === 'admin';
//   const isCustomer = user?.role === 'customer' || user?.role === 'user';

//   const value: AuthContextType = {
//     user,
//     loading,
//     // Legacy methods
//     customerLogin,
//     customerRegister,
//     adminLogin,
//     // Modern methods
//     login,
//     register,
//     // Common
//     logout,
//     // Helpers
//     isAuthenticated,
//     isAdmin,
//     isCustomer,
//   };

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// // Optional: Export custom hooks for specific use cases
// export const useAuthUser = () => {
//   const { user, isAuthenticated, isAdmin, isCustomer, loading } = useAuth();
//   return { user, isAuthenticated, isAdmin, isCustomer, loading };
// };

// export const useAuthActions = () => {
//   const { login, register, logout, customerLogin, customerRegister, adminLogin } = useAuth();
//   return { login, register, logout, customerLogin, customerRegister, adminLogin };
// };

// export default AuthProvider;




























// context/AuthContext.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { authApi } from '../api/authApi';
import type { User } from '../api/authApi';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  // Legacy methods (for backward compatibility)
  customerLogin: (email: string, password: string) => Promise<void>;
  customerRegister: (name: string, email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  // Modern methods
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  // Common method
  logout: () => void;
  // Helper properties
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user from localStorage on mount
    const loadUser = () => {
      try {
        const currentUser = authApi.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('Failed to load user:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Customer Login (legacy)
  const customerLogin = async (email: string, password: string) => {
    try {
      const userData = await authApi.customerLogin(email, password);
      setUser(userData);
      toast.success('Login successful!');
      
      // ✅ Check for redirect after login
      const redirectUrl = localStorage.getItem('redirectAfterLogin');
      if (redirectUrl) {
        localStorage.removeItem('redirectAfterLogin');
        window.location.href = redirectUrl;
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      toast.error(message);
      throw error;
    }
  };

  // Customer Register (legacy)
  const customerRegister = async (name: string, email: string, password: string) => {
    try {
      const userData = await authApi.customerRegister(name, email, password);
      setUser(userData);
      toast.success('Account created successfully!');
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      toast.error(message);
      throw error;
    }
  };

  // Admin Login (legacy)
  const adminLogin = async (email: string, password: string) => {
    try {
      const userData = await authApi.adminLogin(email, password);
      setUser(userData);
      toast.success('Welcome Admin!');
    } catch (error: any) {
      const message = error.message || 'Login failed';
      toast.error(message);
      throw error;
    }
  };

  // Modern Login
  const login = async (email: string, password: string) => {
    try {
      const userData = await authApi.login({ email, password });
      setUser(userData);
      
      // Show different message for admin
      if (userData.role === 'admin') {
        toast.success('Welcome Admin!');
      } else {
        toast.success('Login successful!');
      }
      
      // ✅ Check for redirect after login
      const redirectUrl = localStorage.getItem('redirectAfterLogin');
      if (redirectUrl) {
        localStorage.removeItem('redirectAfterLogin');
        window.location.href = redirectUrl;
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      toast.error(message);
      throw new Error(message);
    }
  };

  // Modern Register
  const register = async (name: string, email: string, password: string) => {
    try {
      const userData = await authApi.register({ name, email, password });
      setUser(userData);
      toast.success('Account created successfully!');
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      toast.error(message);
      throw new Error(message);
    }
  };

  // ✅ Logout - No redirect, just clear state
  const logout = () => {
    try {
      authApi.logout();
      setUser(null);
      // ✅ Remove any redirect stored
      localStorage.removeItem('redirectAfterLogin');
      toast.success('Logged out successfully');
      // ✅ Stay on current page - NO navigation
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  // Helper properties
  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';
  const isCustomer = user?.role === 'customer' || user?.role === 'user';

  const value: AuthContextType = {
    user,
    loading,
    // Legacy methods
    customerLogin,
    customerRegister,
    adminLogin,
    // Modern methods
    login,
    register,
    // Common
    logout,
    // Helpers
    isAuthenticated,
    isAdmin,
    isCustomer,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Optional: Export custom hooks for specific use cases
export const useAuthUser = () => {
  const { user, isAuthenticated, isAdmin, isCustomer, loading } = useAuth();
  return { user, isAuthenticated, isAdmin, isCustomer, loading };
};

export const useAuthActions = () => {
  const { login, register, logout, customerLogin, customerRegister, adminLogin } = useAuth();
  return { login, register, logout, customerLogin, customerRegister, adminLogin };
};

export default AuthProvider;







