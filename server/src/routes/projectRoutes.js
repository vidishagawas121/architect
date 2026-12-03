import { Router } from 'express';
import {
  listPublicProjects,
  getPublicProjectBySlug,
  listAdminProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { protect, requirePermission } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/', listPublicProjects);
router.get('/admin/all', protect, requirePermission('projects:read'), listAdminProjects);
router.get('/:slug', getPublicProjectBySlug);

// Admin routes
router.post('/', protect, requirePermission('projects:write'), createProject);
router.put('/:id', protect, requirePermission('projects:write'), updateProject);
router.delete('/:id', protect, requirePermission('projects:write'), deleteProject);

export default router;
