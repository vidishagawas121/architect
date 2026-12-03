import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  submitJobApplication,
  listJobApplications,
  updateJobApplication,
  exportApplicationsCsv,
} from '../controllers/careersController.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { jobApplicationPublicSchema } from '../validators/schemas.js';
import { uploadPublicAttachment } from '../middleware/upload.js';

const careersLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { success: false, message: 'Too many applications submitted. Please try again later.' },
});

const router = Router();
router.post(
  '/apply',
  careersLimiter,
  uploadPublicAttachment.single('resume'),
  validateBody(jobApplicationPublicSchema),
  submitJobApplication
);
router.get('/', protect, requirePermission('careers:read'), listJobApplications);
router.get('/export/csv', protect, requirePermission('careers:read'), exportApplicationsCsv);
router.patch('/:id', protect, requirePermission('careers:write'), updateJobApplication);

export default router;
