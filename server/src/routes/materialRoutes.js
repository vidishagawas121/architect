import { Router } from 'express';
import {
  materialCategoryCrud,
  listPublicMaterials,
  getPublicMaterialBySlug,
  materialCrud,
} from '../controllers/materialController.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { buildCrudRouter } from './crudRouterHelper.js';

export const materialCategoryRouter = buildCrudRouter(materialCategoryCrud, 'materials');

export const materialRouter = Router();
materialRouter.get('/', listPublicMaterials);
materialRouter.get('/admin/all', protect, requirePermission('materials:read'), materialCrud.listAdmin);
materialRouter.get('/:slug', getPublicMaterialBySlug);
materialRouter.post('/', protect, requirePermission('materials:write'), materialCrud.createAdmin);
materialRouter.put('/:id', protect, requirePermission('materials:write'), materialCrud.updateAdmin);
materialRouter.delete('/:id', protect, requirePermission('materials:write'), materialCrud.deleteAdmin);
