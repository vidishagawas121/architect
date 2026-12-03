import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  submitPublicEnquiry,
  listAdminEnquiries,
  updateAdminEnquiry,
  convertEnquiryToClientProject,
  exportEnquiriesCsv,
} from '../controllers/enquiryController.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { enquiryPublicSchema } from '../validators/schemas.js';
import { uploadPublicAttachment } from '../middleware/upload.js';

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { success: false, message: 'Too many enquiries submitted. Please try again later.' },
});

const router = Router();

router.post(
  '/',
  enquiryLimiter,
  uploadPublicAttachment.array('attachments', 3),
  validateBody(enquiryPublicSchema),
  submitPublicEnquiry
);

router.get('/', protect, requirePermission('enquiries:read'), listAdminEnquiries);
router.get('/export/csv', protect, requirePermission('enquiries:read'), exportEnquiriesCsv);
router.patch('/:id', protect, requirePermission('enquiries:write'), updateAdminEnquiry);
router.post(
  '/:id/convert',
  protect,
  requirePermission('enquiries:write'),
  convertEnquiryToClientProject
);

export default router;
