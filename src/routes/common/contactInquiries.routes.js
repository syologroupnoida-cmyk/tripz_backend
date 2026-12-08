import { Router } from 'express';
import * as contactInquiryController from '../../controllers/contactInquiry.controller.js';
import { validateRequest } from '../../middlewares/validation.middleware.js';
import { submitContactInquiryRateLimit } from '../../middlewares/rateLimit.middleware.js';
import { createContactInquirySchema } from '../../validators/contactInquiry.validator.js';

const router = Router();

router.post(
  '/',
  submitContactInquiryRateLimit,
  validateRequest(createContactInquirySchema),
  contactInquiryController.submit,
);

export default router;
