import { Router } from 'express';
import {
  listMedia,
  uploadMedia,
  updateMedia,
  deleteMedia,
  streamMediaFile,
} from '../controllers/mediaController.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { uploadMediaFile } from '../middleware/upload.js';

const router = Router();

// Public binary streaming route for assets stored in MongoDB GridFS
router.get('/file/:id', streamMediaFile);
router.get('/file/:id/:filename', streamMediaFile);

router.use(protect);
router.get('/', requirePermission('media:write'), listMedia);
router.post('/upload', requirePermission('media:write'), uploadMediaFile.single('file'), uploadMedia);
router.put('/:id', requirePermission('media:write'), updateMedia);
router.delete('/:id', requirePermission('media:write'), deleteMedia);

export default router;
