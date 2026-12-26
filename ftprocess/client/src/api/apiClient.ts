








// import axios from 'axios';
// import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// // Local development ke liye:
// // export const BASE_URL = 'http://localhost:5000';
// // export const API_URL = 'http://localhost:5000/api';

// // Render production ke liye upar ki 2 lines comment karke neeche ki 2 uncomment karein:
// export const BASE_URL = 'https://twin-mintcream-snake-99.hostingersite.com';
// export const API_URL = 'https://twin-mintcream-snake-99.hostingersite.com/api';

// const apiClient = axios.create({
//   baseURL: API_URL,
//   timeout: 12000,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// interface CacheEntry {
//   timestamp: number;
//   data: any;
//   status: number;
//   statusText: string;
// }

// const memoryCache = new Map<string, CacheEntry>();
// const inFlightRequests = new Map<string, Promise<AxiosResponse>>();
// const STORAGE_PREFIX = 'kh_api_cache_v1::';
// const CLIENT_CACHE_TTL = 5 * 60 * 1000;
// const CACHEABLE_PREFIXES = ['/products', '/categories', '/banners'];

// const isCacheableGet = (config: InternalAxiosRequestConfig): boolean => {
//   const method = (config.method || 'get').toLowerCase();
//   if (method !== 'get' || !config.url) return false;
//   return CACHEABLE_PREFIXES.some((prefix) => config.url!.startsWith(prefix));
// };

// const getCacheKey = (config: InternalAxiosRequestConfig): string => {
//   return `${config.url || ''}::${JSON.stringify(config.params || {})}`;
// };

// const readPersistentCache = (key: string): CacheEntry | null => {
//   const mem = memoryCache.get(key);
//   if (mem && Date.now() - mem.timestamp < CLIENT_CACHE_TTL) {
//     return mem;
//   }
//   try {
//     const raw = localStorage.getItem(STORAGE_PREFIX + key);
//     if (!raw) return null;
//     const parsed: CacheEntry = JSON.parse(raw);
//     if (Date.now() - parsed.timestamp < CLIENT_CACHE_TTL) {
//       memoryCache.set(key, parsed);
//       return parsed;
//     }
//     localStorage.removeItem(STORAGE_PREFIX + key);
//   } catch {
//     // ignore storage errors
//   }
//   return null;
// };

// const writePersistentCache = (key: string, res: AxiosResponse) => {
//   const entry: CacheEntry = {
//     timestamp: Date.now(),
//     data: res.data,
//     status: res.status || 200,
//     statusText: res.statusText || 'OK',
//   };
//   memoryCache.set(key, entry);
//   try {
//     localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
//   } catch {
//     // ignore storage quota errors
//   }
// };

// export const clearApiCache = () => {
//   memoryCache.clear();
//   inFlightRequests.clear();
//   try {
//     Object.keys(localStorage).forEach((k) => {
//       if (k.startsWith(STORAGE_PREFIX)) {
//         localStorage.removeItem(k);
//       }
//     });
//   } catch {
//     // ignore
//   }
// };

// const getStoredToken = (): string | null => {
//   const direct = localStorage.getItem('token');
//   if (direct) return direct;

//   for (const key of ['user', 'userInfo']) {
//     const raw = localStorage.getItem(key);
//     if (!raw) continue;
//     try {
//       const parsed = JSON.parse(raw);
//       if (parsed?.token) return parsed.token;
//     } catch {
//       // ignore invalid JSON
//     }
//   }
//   return null;
// };

// apiClient.interceptors.request.use(
//   (config) => {
//     const token = getStoredToken();
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     const method = (config.method || 'get').toLowerCase();
//     if (method !== 'get') {
//       clearApiCache();
//       return config;
//     }

//     if (isCacheableGet(config)) {
//       const key = getCacheKey(config);
//       const cached = readPersistentCache(key);

//       if (cached) {
//         config.adapter = () =>
//           Promise.resolve({
//             data: cached.data,
//             status: cached.status,
//             statusText: cached.statusText,
//             headers: {},
//             config,
//           });
//         return config;
//       }

//       const existingPromise = inFlightRequests.get(key);
//       if (existingPromise) {
//         config.adapter = () =>
//           existingPromise.then((res) => ({
//             ...res,
//             config,
//           }));
//         return config;
//       }

//       const defaultAdapter = axios.getAdapter(config.adapter || axios.defaults.adapter);
//       const reqPromise = defaultAdapter(config)
//         .then((res) => {
//           writePersistentCache(key, res);
//           inFlightRequests.delete(key);
//           return res;
//         })
//         .catch((err) => {
//           inFlightRequests.delete(key);
//           throw err;
//         });

//       inFlightRequests.set(key, reqPromise);
//       config.adapter = () => reqPromise;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// apiClient.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       console.warn('401 Unauthorized:', error.config?.url);
//     }
//     return Promise.reject(error);
//   }
// );

// export default apiClient;





















import axios from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

const ENV_API_URL = String((import.meta as any).env?.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '');
const ENV_BASE_URL = String((import.meta as any).env?.VITE_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const DEFAULT_BASE_URL = isLocalHost
  ? 'http://localhost:5000'
  : 'https://twin-mintcream-snake-99.hostingersite.com';

export const BASE_URL: string =
  ENV_BASE_URL || (ENV_API_URL ? ENV_API_URL.replace(/\/api$/, '') : DEFAULT_BASE_URL);

export const API_URL: string =
  ENV_API_URL || (BASE_URL.endsWith('/api') ? BASE_URL : `${BASE_URL}/api`);

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  withCredentials: true,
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
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      if (config.headers && 'Content-Type' in config.headers) {
        delete (config.headers as any)['Content-Type'];
      }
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
