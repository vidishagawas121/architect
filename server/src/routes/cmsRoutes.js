import { Router } from 'express';
import {
  getPublicSettings,
  updateSettings,
  listPages,
  getPageBySlug,
  upsertPageBySlug,
} from '../controllers/cmsController.js';
import { protect, optionalAuth, requirePermission } from '../middleware/auth.js';

export const settingsRouter = Router();
settingsRouter.get('/', getPublicSettings);
settingsRouter.put('/', protect, requirePermission('cms:write'), updateSettings);

export const pageRouter = Router();
pageRouter.get('/', optionalAuth, listPages);
pageRouter.get('/:slug', optionalAuth, getPageBySlug);
pageRouter.put('/:slug', protect, requirePermission('cms:write'), upsertPageBySlug);
