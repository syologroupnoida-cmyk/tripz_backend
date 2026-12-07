import { Router } from 'express';
import * as controller from '../../controllers/packageBooking.controller.js';
import { validateRequest } from '../../middlewares/validation.middleware.js';
import { listVendorPackageBookingsQuerySchema } from '../../validators/packageBooking.validator.js';

const router = Router();

router.get('/', validateRequest(listVendorPackageBookingsQuerySchema, 'query'), controller.listVendorBookings);
router.get('/:id', controller.getVendorBooking);

export default router;
