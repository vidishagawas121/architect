import { Router } from 'express';
import { listMedia, uploadMedia, updateMedia, deleteMedia } from '../controllers/mediaController.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { uploadMediaFile } from '../middleware/upload.js';

const router = Router();
router.use(protect);
router.get('/', requirePermission('media:write'), listMedia);
router.post('/upload', requirePermission('media:write'), uploadMediaFile.single('file'), uploadMedia);
router.put('/:id', requirePermission('media:write'), updateMedia);
router.delete('/:id', requirePermission('media:write'), deleteMedia);

export default router;
