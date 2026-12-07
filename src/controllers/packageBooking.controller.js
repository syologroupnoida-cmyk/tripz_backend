import * as bookingService from '../services/packageBooking/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const createBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.createPackageBooking({
    customerUserId: req.user.id,
    data: req.body,
  });
  return sendSuccess(res, {
    statusCode: 201,
    message: result.message,
    data: { ...result.booking, payment: result.payment },
  });
});

export const listMyBookings = asyncHandler(async (req, res) => {
  const data = await bookingService.listMyPackageBookings({
    customerUserId: req.user.id,
    ...req.query,
  });
  return sendSuccess(res, { message: 'Package bookings retrieved.', data });
});

export const getMyBooking = asyncHandler(async (req, res) => {
  const data = await bookingService.getMyPackageBooking({
    customerUserId: req.user.id,
    bookingId: req.params.id,
  });
  return sendSuccess(res, { message: 'Package booking retrieved.', data });
});

export const cancelMyBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.cancelMyPackageBooking({
    customerUserId: req.user.id,
    bookingId: req.params.id,
    reason: req.body.reason,
  });
  return sendSuccess(res, { message: result.message, data: result.booking });
});
