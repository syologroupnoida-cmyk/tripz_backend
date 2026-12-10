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

export const retryMyBookingPayment = asyncHandler(async (req, res) => {
  const result = await bookingService.retryPackageBookingPayment({
    customerUserId: req.user.id,
    bookingId: req.params.id,
  });
  return sendSuccess(res, { message: result.message, data: result.payment });
});

export const cancelMyBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.cancelMyPackageBooking({
    customerUserId: req.user.id,
    bookingId: req.params.id,
    reason: req.body.reason,
  });
  return sendSuccess(res, { message: result.message, data: result.booking });
});

export const listVendorBookings = asyncHandler(async (req, res) => {
  const data = await bookingService.listVendorPackageBookings({
    vendorUserId: req.user.id,
    ...req.query,
  });
  return sendSuccess(res, { message: 'Package bookings retrieved.', data });
});

export const getVendorBooking = asyncHandler(async (req, res) => {
  const data = await bookingService.getVendorPackageBooking({
    vendorUserId: req.user.id,
    bookingId: req.params.id,
  });
  return sendSuccess(res, { message: 'Package booking retrieved.', data });
});

export const listAdminBookings = asyncHandler(async (req, res) => {
  const data = await bookingService.listAdminPackageBookings(req.query);
  return sendSuccess(res, { message: 'Package bookings retrieved.', data });
});

export const getAdminBooking = asyncHandler(async (req, res) => {
  const data = await bookingService.getAdminPackageBooking(req.params.id);
  return sendSuccess(res, { message: 'Package booking retrieved.', data });
});
