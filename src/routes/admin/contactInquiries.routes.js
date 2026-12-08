import { Router } from 'express';
import * as contactInquiryController from '../../controllers/contactInquiry.controller.js';
import { validateRequest } from '../../middlewares/validation.middleware.js';
import { listContactInquiriesQuerySchema } from '../../validators/contactInquiry.validator.js';

const router = Router();

router.get(
  '/',
  validateRequest(listContactInquiriesQuerySchema, 'query'),
  contactInquiryController.listAdmin,
);
router.patch('/:id/read', contactInquiryController.markRead);

export default router;
