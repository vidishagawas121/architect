import { Router } from 'express';
import { getDashboardStats, getActivityLogs } from '../controllers/dashboardController.js';
import { protect, requirePermission } from '../middleware/auth.js';

export const dashboardRouter = Router();
dashboardRouter.get('/stats', protect, requirePermission('dashboard:read'), getDashboardStats);

export const activityLogRouter = Router();
activityLogRouter.get('/', protect, requirePermission('logs:read'), getActivityLogs);
