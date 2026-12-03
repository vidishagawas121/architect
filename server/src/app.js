import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';

import { sanitizeRequest } from './middleware/sanitize.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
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

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS policy rejected origin'));
    },
    credentials: true,
  })
);

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser());
app.use(sanitizeRequest);

app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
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
