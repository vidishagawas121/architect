import { Router } from 'express';
import {
  getPublicEcosystem,
  teamCrud,
  workerCrud,
  supplierCrud,
  manufacturerCrud,
} from '../controllers/ecosystemController.js';
import { buildCrudRouter } from './crudRouterHelper.js';

export const ecosystemRouter = Router();
ecosystemRouter.get('/', getPublicEcosystem);

export const teamRouter = buildCrudRouter(teamCrud, 'team');
export const workerRouter = buildCrudRouter(workerCrud, 'workers');
export const supplierRouter = buildCrudRouter(supplierCrud, 'suppliers');
export const manufacturerRouter = buildCrudRouter(manufacturerCrud, 'manufacturers');
