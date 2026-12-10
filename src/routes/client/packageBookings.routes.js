import { Router } from 'express';
import * as controller from '../../controllers/packageBooking.controller.js';
import { validateRequest } from '../../middlewares/validation.middleware.js';
import {
  cancelPackageBookingSchema,
  createPackageBookingSchema,
  listMyPackageBookingsQuerySchema,
} from '../../validators/packageBooking.validator.js';

const router = Router();

router.post('/', validateRequest(createPackageBookingSchema), controller.createBooking);
router.get('/', validateRequest(listMyPackageBookingsQuerySchema, 'query'), controller.listMyBookings);
router.get('/:id', controller.getMyBooking);
router.post('/:id/retry-payment', controller.retryMyBookingPayment);
router.patch('/:id/cancel', validateRequest(cancelPackageBookingSchema), controller.cancelMyBooking);

export default router;
