import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { connectDB, isDatabaseConnected } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { resolveUploadDir } from './middleware/upload.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { authRouter, userRouter } from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import careersRoutes from './routes/careersRoutes.js';
import { dashboardRouter, activityLogRouter } from './routes/dashboardRoutes.js';
import {
  ecosystemRouter,
  teamRouter,
  workerRouter,
  supplierRouter,
  manufacturerRouter,
} from './routes/ecosystemRoutes.js';
import { materialCategoryRouter, materialRouter } from './routes/materialRoutes.js';
import { settingsRouter, pageRouter } from './routes/cmsRoutes.js';
import { buildCrudRouter } from './routes/crudRouterHelper.js';
import {
  serviceCrud,
  successStoryCrud,
  clientCrud,
  testimonialCrud,
} from './controllers/resourceControllers.js';
import { getSitemapXml, getRobotsTxt } from './controllers/cmsController.js';

const app = express();

// Trust reverse proxy headers (Vercel, Nginx on VPS, Cloudflare) so rate-limit & protocol work cleanly
app.set('trust proxy', Number(process.env.TRUST_PROXY || 1));

// Initialize Cloudinary safely on cold start in serverless environments
configureCloudinary();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

const buildAllowedOrigins = () => {
  const configured = [
    process.env.CLIENT_URL,
    process.env.PUBLIC_SITE_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
  ]
    .filter(Boolean)
    .flatMap((entry) => entry.split(','))
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (configured.length === 0 && process.env.NODE_ENV !== 'production') {
    return ['http://localhost:5173'];
  }
  return Array.from(new Set(configured));
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      const allowedOrigins = buildAllowedOrigins();

      if (allowedOrigins.includes('*') || allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      if (
        process.env.ALLOW_VERCEL_PREVIEWS === 'true' &&
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleanOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new AppError(`CORS policy rejected origin: ${origin}`, 403));
    },
    credentials: true,
  })
);

app.use(
  '/api',
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX || 500),
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(express.json({ limit: process.env.REQUEST_BODY_LIMIT || '5mb' }));
app.use(express.urlencoded({ extended: true, limit: process.env.REQUEST_BODY_LIMIT || '5mb' }));
app.use(cookieParser());
app.use(sanitizeRequest);

app.use('/uploads', express.static(resolveUploadDir()));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'Northway Architects API',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    dbConnected: isDatabaseConnected(),
    timestamp: new Date().toISOString(),
  });
});

// Lazily ensure MongoDB is connected on serverless / cold-start requests
app.use(async (req, _res, next) => {
  if (req.path === '/' || req.path === '/api/health') {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch (err) {
    return next(err);
  }
});

// Prevent stale browser/edge caching for dynamic CMS API responses (keep immutable caching for media binary streams)
app.use('/api', (req, res, next) => {
  if (!req.path.startsWith('/media/file/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  next();
});

// SEO endpoints
app.get('/sitemap.xml', getSitemapXml);
app.get('/robots.txt', getRobotsTxt);

// Core REST APIs
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/projects', projectRoutes);
app.use('/api/services', buildCrudRouter(serviceCrud, 'services'));
app.use('/api/success-stories', buildCrudRouter(successStoryCrud, 'stories'));
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/clients', buildCrudRouter(clientCrud, 'clients'));
app.use('/api/ecosystem', ecosystemRouter);
app.use('/api/team', teamRouter);
app.use('/api/workers', workerRouter);
app.use('/api/suppliers', supplierRouter);
app.use('/api/manufacturers', manufacturerRouter);
app.use('/api/material-categories', materialCategoryRouter);
app.use('/api/materials', materialRouter);
app.use('/api/testimonials', buildCrudRouter(testimonialCrud, 'testimonials'));
app.use('/api/careers', careersRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/pages', pageRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/activity-logs', activityLogRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
