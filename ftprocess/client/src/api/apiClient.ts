




// // src/api/apiClient.ts
// import axios from 'axios';

// export const BASE_URL = 'http://localhost:5000';
// export const API_URL = 'http://localhost:5000/api';

// const apiClient = axios.create({
//   baseURL: API_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Request Interceptor
// apiClient.interceptors.request.use(
//   (config) => {
//     let token = localStorage.getItem('token');
    
//     if (!token) {
//       const user = localStorage.getItem('user');
//       if (user) {
//         try {
//           const parsed = JSON.parse(user);
//           token = parsed.token;
//         } catch (e) {}
//       }
//     }
    
//     if (!token) {
//       const userInfo = localStorage.getItem('userInfo');
//       if (userInfo) {
//         try {
//           const parsed = JSON.parse(userInfo);
//           token = parsed.token;
//         } catch (e) {}
//       }
//     }

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // ✅ SIMPLEST FIX: Remove auto-redirect
// apiClient.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     // ✅ Just log the error, don't redirect
//     if (error.response?.status === 401) {
//       console.log('🔴 401 Unauthorized:', error.config?.url);
//       // ✅ Remove only if you want to clear auth state
//       // localStorage.removeItem('token');
//       // localStorage.removeItem('user');
//       // localStorage.removeItem('userInfo');
//     }
//     return Promise.reject(error);
//   }
// );

// export default apiClient;






// import axios from 'axios';

// // export const BASE_URL = 'https://klashreehomz.onrender.com';
// // export const API_URL = 'https://klashreehomz.onrender.com/api';

//  export const BASE_URL = 'http://localhost:5000';
//  export const API_URL = 'http://localhost:5000/api';



// const apiClient = axios.create({
//   baseURL: API_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Request Interceptor with logging
// apiClient.interceptors.request.use(
//   (config) => {
//     let token = localStorage.getItem('token');
    
//     if (!token) {
//       const user = localStorage.getItem('user');
//       if (user) {
//         try {
//           const parsed = JSON.parse(user);
//           token = parsed.token;
//         } catch (e) {}
//       }
//     }
    
//     if (!token) {
//       const userInfo = localStorage.getItem('userInfo');
//       if (userInfo) {
//         try {
//           const parsed = JSON.parse(userInfo);
//           token = parsed.token;
//         } catch (e) {}
//       }
//     }

//     // 🔥 Log the token to see if it's found
//     console.log('🔑 Token found:', token ? 'Yes' : 'No');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//       console.log('✅ Authorization header set');
//     } else {
//       console.warn('⚠️ No token found in localStorage');
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// apiClient.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       console.log('🔴 401 Unauthorized:', error.config?.url);
//     }
//     return Promise.reject(error);
//   }
// );

// export default apiClient;









import axios from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// Local development ke liye:
// export const BASE_URL = 'http://localhost:5000';
// export const API_URL = 'http://localhost:5000/api';

// Render production ke liye upar ki 2 lines comment karke neeche ki 2 uncomment karein:
export const BASE_URL = 'https://aquatic-honeydew-sheep-29.hostingersite.com';
export const API_URL = 'https://aquatic-honeydew-sheep-29.hostingersite.com/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface CacheEntry {
  timestamp: number;
  data: any;
  status: number;
  statusText: string;
}

const memoryCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<AxiosResponse>>();
const STORAGE_PREFIX = 'kh_api_cache_v1::';
const CLIENT_CACHE_TTL = 5 * 60 * 1000;
const CACHEABLE_PREFIXES = ['/products', '/categories', '/banners'];

const isCacheableGet = (config: InternalAxiosRequestConfig): boolean => {
  const method = (config.method || 'get').toLowerCase();
  if (method !== 'get' || !config.url) return false;
  return CACHEABLE_PREFIXES.some((prefix) => config.url!.startsWith(prefix));
};

const getCacheKey = (config: InternalAxiosRequestConfig): string => {
  return `${config.url || ''}::${JSON.stringify(config.params || {})}`;
};

const readPersistentCache = (key: string): CacheEntry | null => {
  const mem = memoryCache.get(key);
  if (mem && Date.now() - mem.timestamp < CLIENT_CACHE_TTL) {
    return mem;
  }
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed: CacheEntry = JSON.parse(raw);
    if (Date.now() - parsed.timestamp < CLIENT_CACHE_TTL) {
      memoryCache.set(key, parsed);
      return parsed;
    }
    localStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    // ignore storage errors
  }
  return null;
};

const writePersistentCache = (key: string, res: AxiosResponse) => {
  const entry: CacheEntry = {
    timestamp: Date.now(),
    data: res.data,
    status: res.status || 200,
    statusText: res.statusText || 'OK',
  };
  memoryCache.set(key, entry);
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // ignore storage quota errors
  }
};

export const clearApiCache = () => {
  memoryCache.clear();
  inFlightRequests.clear();
  try {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(k);
      }
    });
  } catch {
    // ignore
  }
};

const getStoredToken = (): string | null => {
  const direct = localStorage.getItem('token');
  if (direct) return direct;

  for (const key of ['user', 'userInfo']) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.token) return parsed.token;
    } catch {
      // ignore invalid JSON
    }
  }
  return null;
};

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const method = (config.method || 'get').toLowerCase();
    if (method !== 'get') {
      clearApiCache();
      return config;
    }

    if (isCacheableGet(config)) {
      const key = getCacheKey(config);
      const cached = readPersistentCache(key);

      if (cached) {
        config.adapter = () =>
          Promise.resolve({
            data: cached.data,
            status: cached.status,
            statusText: cached.statusText,
            headers: {},
            config,
          });
        return config;
      }

      const existingPromise = inFlightRequests.get(key);
      if (existingPromise) {
        config.adapter = () =>
          existingPromise.then((res) => ({
            ...res,
            config,
          }));
        return config;
      }

      const defaultAdapter = axios.getAdapter(config.adapter || axios.defaults.adapter);
      const reqPromise = defaultAdapter(config)
        .then((res) => {
          writePersistentCache(key, res);
          inFlightRequests.delete(key);
          return res;
        })
        .catch((err) => {
          inFlightRequests.delete(key);
          throw err;
        });

      inFlightRequests.set(key, reqPromise);
      config.adapter = () => reqPromise;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('401 Unauthorized:', error.config?.url);
    }
    return Promise.reject(error);
  }
);

export default apiClient;
