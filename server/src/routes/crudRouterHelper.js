import { Router } from 'express';
import { protect, requirePermission } from '../middleware/auth.js';

export const buildCrudRouter = (ctrl, permissionPrefix) => {
  const router = Router();
  router.get('/', ctrl.listPublic);
  router.get('/admin/all', protect, requirePermission(`${permissionPrefix}:read`), ctrl.listAdmin);
  router.get('/:identifier', ctrl.getPublicBySlugOrId);
  router.post('/', protect, requirePermission(`${permissionPrefix}:write`), ctrl.createAdmin);
  router.put('/:id', protect, requirePermission(`${permissionPrefix}:write`), ctrl.updateAdmin);
  router.delete('/:id', protect, requirePermission(`${permissionPrefix}:write`), ctrl.deleteAdmin);
  return router;
};
