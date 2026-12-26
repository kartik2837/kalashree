
// import express from 'express';
// import dotenv from 'dotenv';
// import cors from 'cors';
// import cookieParser from 'cookie-parser';
// import mongoose from 'mongoose';
// import path from 'path';
// import { fileURLToPath } from 'url';
// import fs from 'fs';
// import zlib from 'zlib';

// import connectDB from './config/db.js';
// import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// // Import routes
// import webhookRoutes from './routes/webhookRoutes.js';
// import authRoutes from './routes/authRoutes.js';
// import categoryRoutes from './routes/categoryRoutes.js';
// import bannerRoutes from './routes/bannerRoutes.js';
// import productRoutes from './routes/productRoutes.js';
// import orderRoutes from './routes/orderRoutes.js';
// import adminRoutes from './routes/adminRoutes.js';
// import couponRoutes from './routes/couponRoutes.js';
// import deliveryRoutes from './routes/deliveryRoutes.js';
// import footerRoutes from './routes/footerRoutes.js';
// import policyRoutes from './routes/policyRoutes.js';
// import aboutRoutes from './routes/aboutRoutes.js';
// import contactRoutes from './routes/contactRoutes.js';

// dotenv.config();

// // ============ CRITICAL: Env Variable Validation ============
// if (!process.env.JWT_SECRET) {
//   console.error('❌ FATAL ERROR: JWT_SECRET is not defined in environment variables!');
//   process.exit(1);
// }

// if (!process.env.MONGO_URI) {
//   console.error('❌ FATAL ERROR: MONGO_URI is not defined in environment variables!');
//   process.exit(1);
// }

// // ============ ES Module Fix ============
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // ============ Uploads Folder ============
// const uploadsPath = path.join(__dirname, 'uploads');
// if (!fs.existsSync(uploadsPath)) {
//   fs.mkdirSync(uploadsPath, { recursive: true });
// }

// // ============ Express App ============
// const app = express();
// const PORT = process.env.PORT || 5000;
// const SITE_URL = 'https://www.kalashreehomz.co';

// const escapeXml = (str = '') =>
//   String(str)
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;')
//     .replace(/'/g, '&apos;');

// // ============================================================
// // CORS CONFIGURATION (Must be before routes & custom headers)
// // ============================================================
// const allowedOrigins = [
//   'https://festive-yellowgreen-dove-54.hostingersite.com',
//   'https://www.kalashreehomz.co',
//   'https://kalashreehomz.co',
//   'https://client-kzmcmziqd-kartiks-projects-269b9970.vercel.app',
//   'https://client-iota-ebon-15.vercel.app',
//   'https://client-xi-seven-46.vercel.app',
//   'http://localhost:5173',
//   'http://localhost:3000',
// ];

// const corsOptions = {
//   origin(origin, callback) {
//     if (
//       !origin ||
//       allowedOrigins.includes(origin) ||
//       /^https:\/\/[a-z0-9-]+(-kartiks-projects-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)
//     ) {
//       return callback(null, true);
//     }
//     console.warn(`❌ CORS BLOCKED: ${origin}`);
//     return callback(null, false);
//   },
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//   allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization', 'Cookie'],
//   exposedHeaders: ['Content-Length', 'Content-Type'],
//   optionsSuccessStatus: 204,
// };

// app.use(cors(corsOptions));

// // ============ Built-in Gzip Compression for Fast API JSON ============
// app.use((req, res, next) => {
//   const acceptEncoding = req.headers['accept-encoding'] || '';
//   if (!acceptEncoding.includes('gzip') || req.method === 'HEAD') {
//     return next();
//   }

//   const originalJson = res.json.bind(res);
//   res.json = (body) => {
//     const jsonString = JSON.stringify(body);
//     if (!jsonString || jsonString.length < 1024 || res.headersSent) {
//       return originalJson(body);
//     }
//     zlib.gzip(Buffer.from(jsonString), (err, compressed) => {
//       if (err || res.headersSent) return originalJson(body);
//       res.setHeader('Content-Type', 'application/json; charset=utf-8');
//       res.setHeader('Content-Encoding', 'gzip');
//       res.setHeader('Vary', 'Accept-Encoding, Origin');
//       res.send(compressed);
//     });
//   };
//   next();
// });

// // ============ Request Logging ============
// app.use((req, res, next) => {
//   console.log(`📝 ${req.method} ${req.originalUrl}`);
//   next();
// });

// // ============ Body Parsers ============
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// app.use(cookieParser());

// // ============ Static Files (with 7-day browser caching) ============
// app.use(
//   '/uploads',
//   express.static(uploadsPath, {
//     maxAge: '7d',
//     etag: true,
//   })
// );

// // ============ SEO: ROBOTS.TXT & DYNAMIC SITEMAP.XML ============
// app.get('/robots.txt', (_req, res) => {
//   res.type('text/plain');
//   res.send(
//     [
//       'User-agent: *',
//       'Allow: /',
//       'Disallow: /admin',
//       'Disallow: /admin/*',
//       'Disallow: /cart',
//       'Disallow: /checkout',
//       'Disallow: /profile',
//       'Disallow: /my-orders',
//       `Sitemap: ${SITE_URL}/sitemap.xml`,
//     ].join('\n')
//   );
// });

// app.get('/sitemap.xml', async (_req, res) => {
//   try {
//     const staticPages = [
//       { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'daily' },
//       { loc: `${SITE_URL}/products`, priority: '0.9', changefreq: 'daily' },
//       { loc: `${SITE_URL}/about`, priority: '0.7', changefreq: 'weekly' },
//       { loc: `${SITE_URL}/contact`, priority: '0.7', changefreq: 'weekly' },
//     ];

//     const urls = staticPages.map(
//       (p) =>
//         `  <url>\n    <loc>${escapeXml(p.loc)}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
//     );

//     if (mongoose.connection.readyState === 1) {
//       const CategoryModel = mongoose.models.Category;
//       const ProductModel = mongoose.models.Product;

//       if (CategoryModel) {
//         const categories = await CategoryModel.find({}).select('slug _id updatedAt').lean();
//         for (const cat of categories) {
//           const slugOrId = cat.slug || cat._id;
//           if (!slugOrId) continue;
//           const lastmod = cat.updatedAt ? new Date(cat.updatedAt).toISOString().split('T')[0] : '';
//           urls.push(
//             `  <url>\n    <loc>${escapeXml(`${SITE_URL}/category/${slugOrId}`)}</loc>${
//               lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
//             }\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
//           );
//         }
//       }

//       if (ProductModel) {
//         const products = await ProductModel.find({ isActive: { $ne: false } })
//           .select('slug _id updatedAt')
//           .lean();
//         for (const prod of products) {
//           const slugOrId = prod.slug || prod._id;
//           if (!slugOrId) continue;
//           const lastmod = prod.updatedAt ? new Date(prod.updatedAt).toISOString().split('T')[0] : '';
//           urls.push(
//             `  <url>\n    <loc>${escapeXml(`${SITE_URL}/product/${slugOrId}`)}</loc>${
//               lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
//             }\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>`
//           );
//         }
//       }
//     }

//     const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
//     res.header('Content-Type', 'application/xml; charset=utf-8');
//     return res.status(200).send(xml);
//   } catch (err) {
//     return res
//       .status(500)
//       .send(`<?xml version="1.0" encoding="UTF-8"?><error>${escapeXml(err.message)}</error>`);
//   }
// });

// // ============ HEALTH CHECK ============
// app.get('/health', async (req, res) => {
//   try {
//     res.json({
//       status: 'OK',
//       uptime: process.uptime(),
//       timestamp: new Date().toISOString(),
//       environment: process.env.NODE_ENV || 'development',
//       mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
//     });
//   } catch (err) {
//     res.status(500).json({ status: 'ERROR', message: err.message });
//   }
// });

// // ============ ROOT ENDPOINT ============
// app.get('/', (req, res) => {
//   res.json({
//     success: true,
//     message: 'E-commerce API is running...',
//     version: '1.0.0',
//     environment: process.env.NODE_ENV || 'development',
//     timestamp: new Date().toISOString(),
//   });
// });

// // ============ API ROUTES (Specific routes BEFORE /api adminRoutes) ============
// app.use('/api/about', aboutRoutes);
// app.use('/api/contact-config', contactRoutes);
// app.use('/api/contact', contactRoutes);
// app.use('/api/footer', footerRoutes);
// app.use('/api/policies', policyRoutes);
// app.use('/api/auth', authRoutes);
// app.use('/api/webhook', webhookRoutes);
// app.use('/api/categories', categoryRoutes);
// app.use('/api/banners', bannerRoutes);
// app.use('/api/products', productRoutes);
// app.use('/api/orders', orderRoutes);
// app.use('/api/coupons', couponRoutes);
// app.use('/api/delivery', deliveryRoutes);
// app.use('/api', adminRoutes);

// // ============ 404 & ERROR HANDLING ============
// app.use(notFound);
// app.use(errorHandler);

// // ============ GLOBAL ERROR CATCHERS ============
// process.on('uncaughtException', (err) => {
//   console.error('🔥 Uncaught Exception:', err);
//   process.exit(1);
// });

// process.on('unhandledRejection', (reason, promise) => {
//   console.error('🔥 Unhandled Rejection at:', promise, 'reason:', reason);
//   process.exit(1);
// });

// // ============ DATABASE CONNECTION & SERVER START ============
// (async () => {
//   try {
//     await connectDB();
//     console.log('✅ MongoDB connected successfully');

//     app.listen(PORT, () => {
//       console.log(`🚀 Server running on port ${PORT}`);
//       console.log(`📁 Uploads path: ${uploadsPath}`);
//       console.log(`🌐 Allowed CORS origins: ${allowedOrigins.join(', ')}`);
//     });
//   } catch (err) {
//     console.error('❌ Failed to start server:', err.message);
//     process.exit(1);
//   }
// })();

// export default app;

























import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import zlib from 'zlib';

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Import routes
import webhookRoutes from './routes/webhookRoutes.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import footerRoutes from './routes/footerRoutes.js';
import policyRoutes from './routes/policyRoutes.js';
import aboutRoutes from './routes/aboutRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

dotenv.config();

// ============ CRITICAL: Env Variable Validation ============
if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL ERROR: JWT_SECRET is not defined in environment variables!');
  process.exit(1);
}

if (!process.env.MONGO_URI) {
  console.error('❌ FATAL ERROR: MONGO_URI is not defined in environment variables!');
  process.exit(1);
}

// ============ ES Module Fix ============
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============ Uploads Folder ============
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

// ============ Express App ============
const app = express();
const PORT = process.env.PORT || 5000;
const SITE_URL = 'https://www.kalashreehomz.co';

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// ============================================================
// CORS CONFIGURATION (Must be before routes & custom headers)
// ============================================================
const allowedOrigins = [
  'https://festive-yellowgreen-dove-54.hostingersite.com',
  'https://twin-mintcream-snake-99.hostingersite.com',
  'https://www.kalashreehomz.co',
  'https://kalashreehomz.co',
  'https://client-kzmcmziqd-kartiks-projects-269b9970.vercel.app',
  'https://client-iota-ebon-15.vercel.app',
  'https://client-xi-seven-46.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
];

const corsOptions = {
  origin(origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^https:\/\/[a-z0-9-]+(-kartiks-projects-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)
    ) {
      return callback(null, true);
    }
    console.warn(`❌ CORS BLOCKED: ${origin}`);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization', 'Cookie'],
  exposedHeaders: ['Content-Length', 'Content-Type'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

// ============ Fast Cache Headers for Public Read-Only APIs ============
const PUBLIC_CACHE_PREFIXES = [
  '/api/banners',
  '/api/categories',
  '/api/products',
  '/api/footer',
  '/api/policies',
  '/api/about',
  '/api/contact-config',
];

app.use((req, res, next) => {
  if (
    req.method === 'GET' &&
    PUBLIC_CACHE_PREFIXES.some((prefix) => req.path.startsWith(prefix))
  ) {
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  }
  next();
});

// ============ Built-in Gzip Compression for Fast API JSON ============
app.use((req, res, next) => {
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!acceptEncoding.includes('gzip') || req.method === 'HEAD') {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const jsonString = JSON.stringify(body);
    if (!jsonString || jsonString.length < 1024 || res.headersSent) {
      return originalJson(body);
    }
    zlib.gzip(Buffer.from(jsonString), (err, compressed) => {
      if (err || res.headersSent) return originalJson(body);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding, Origin');
      res.send(compressed);
    });
  };
  next();
});

// ============ Body Parsers ============
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ============ Static Files (with 7-day browser caching) ============
app.use(
  '/uploads',
  express.static(uploadsPath, {
    maxAge: '7d',
    etag: true,
  })
);

// ============ SEO: ROBOTS.TXT & DYNAMIC SITEMAP.XML ============
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/*',
      'Disallow: /cart',
      'Disallow: /checkout',
      'Disallow: /profile',
      'Disallow: /my-orders',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
    ].join('\n')
  );
});

app.get('/sitemap.xml', async (_req, res) => {
  try {
    const staticPages = [
      { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'daily' },
      { loc: `${SITE_URL}/products`, priority: '0.9', changefreq: 'daily' },
      { loc: `${SITE_URL}/about`, priority: '0.7', changefreq: 'weekly' },
      { loc: `${SITE_URL}/contact`, priority: '0.7', changefreq: 'weekly' },
    ];

    const urls = staticPages.map(
      (p) =>
        `  <url>\n    <loc>${escapeXml(p.loc)}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
    );

    if (mongoose.connection.readyState === 1) {
      const CategoryModel = mongoose.models.Category;
      const ProductModel = mongoose.models.Product;

      if (CategoryModel) {
        const categories = await CategoryModel.find({}).select('slug _id updatedAt').lean();
        for (const cat of categories) {
          const slugOrId = cat.slug || cat._id;
          if (!slugOrId) continue;
          const lastmod = cat.updatedAt ? new Date(cat.updatedAt).toISOString().split('T')[0] : '';
          urls.push(
            `  <url>\n    <loc>${escapeXml(`${SITE_URL}/category/${slugOrId}`)}</loc>${
              lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
            }\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
          );
        }
      }

      if (ProductModel) {
        const products = await ProductModel.find({ isActive: { $ne: false } })
          .select('slug _id updatedAt')
          .lean();
        for (const prod of products) {
          const slugOrId = prod.slug || prod._id;
          if (!slugOrId) continue;
          const lastmod = prod.updatedAt ? new Date(prod.updatedAt).toISOString().split('T')[0] : '';
          urls.push(
            `  <url>\n    <loc>${escapeXml(`${SITE_URL}/product/${slugOrId}`)}</loc>${
              lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
            }\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>`
          );
        }
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
    res.header('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send(xml);
  } catch (err) {
    return res
      .status(500)
      .send(`<?xml version="1.0" encoding="UTF-8"?><error>${escapeXml(err.message)}</error>`);
  }
});

// ============ HEALTH CHECK ============
app.get('/health', async (_req, res) => {
  try {
    res.json({
      status: 'OK',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    });
  } catch (err) {
    res.status(500).json({ status: 'ERROR', message: err.message });
  }
});

// ============ ROOT ENDPOINT ============
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'E-commerce API is running...',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// ============ API ROUTES (Specific routes BEFORE /api adminRoutes) ============
app.use('/api/about', aboutRoutes);
app.use('/api/contact-config', contactRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/footer', footerRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/webhook', webhookRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api', adminRoutes);

// ============ 404 & ERROR HANDLING ============
app.use(notFound);
app.use(errorHandler);

// ============ GLOBAL ERROR CATCHERS ============
process.on('uncaughtException', (err) => {
  console.error('🔥 Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🔥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// ============ DATABASE CONNECTION & SERVER START ============
(async () => {
  try {
    await connectDB();
    console.log('✅ MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📁 Uploads path: ${uploadsPath}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
})();

export default app;

