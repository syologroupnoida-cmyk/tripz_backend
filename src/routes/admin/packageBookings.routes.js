import { Router } from 'express';
import * as controller from '../../controllers/packageBooking.controller.js';
import { validateRequest } from '../../middlewares/validation.middleware.js';
import { listAdminPackageBookingsQuerySchema } from '../../validators/packageBooking.validator.js';

const router = Router();

router.get('/', validateRequest(listAdminPackageBookingsQuerySchema, 'query'), controller.listAdminBookings);
router.get('/:id', controller.getAdminBooking);

export default router;
