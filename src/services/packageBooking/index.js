import crypto from 'node:crypto';
import prisma from '../../config/db.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import * as bookingRepo from '../../repositories/packageBooking.repository.js';
import { claimPackageOfferTx } from '../offer/index.js';
import { createOrder as createPaymentOrder, refundForReference } from '../payment/index.js';

const makeBookingNumber = () => `PKG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

export const createPackageBooking = async ({ customerUserId, data }) => {
  const pkg = await prisma.package.findFirst({
    where: { id: data.packageId, status: 'APPROVED', deletedAt: null },
    select: {
      id: true,
      title: true,
      destination: true,
      mainImageUrl: true,
      priceInPaise: true,
      packageType: true,
      validityType: true,
      startDate: true,
      endDate: true,
    },
  });
  if (!pkg || !Number.isInteger(pkg.priceInPaise) || pkg.priceInPaise <= 0) {
    throw ApiError.notFound('Package not found or not available for purchase.');
  }
  if (pkg.validityType === 'SEASONAL'
    && (data.travelStartDate < pkg.startDate || data.travelEndDate > pkg.endDate)) {
    throw ApiError.badRequest('Travel dates must be within the package availability dates.', {
      code: 'PACKAGE_DATE_OUT_OF_RANGE',
    });
  }

  const packageChargeInPaise = pkg.priceInPaise;
  const paymentExpiresAt = new Date(Date.now() + env.PAYMENT_HOLD_MINUTES * 60_000);

  const booking = await bookingRepo.createPackageBooking({
    couponCode: data.couponCode,
    customerUserId,
    pkg,
    claimOfferTx: claimPackageOfferTx,
    data: {
      bookingNumber: makeBookingNumber(),
      customerUserId,
      packageId: pkg.id,
      travellerFirstName: data.travellerFirstName,
      travellerLastName: data.travellerLastName,
      travellerEmail: data.travellerEmail,
      travellerPhone: data.travellerPhone,
      adults: data.adults,
      children: data.children,
      rooms: data.rooms,
      travelStartDate: data.travelStartDate,
      travelEndDate: data.travelEndDate,
      billingAddress: data.billingAddress,
      billingCity: data.billingCity,
      billingState: data.billingState,
      billingCountry: data.billingCountry,
      billingPinCode: data.billingPinCode,
      specialRequests: data.specialRequests,
      packageTitleSnapshot: pkg.title,
      packageDestinationSnapshot: pkg.destination,
      packageImageUrlSnapshot: pkg.mainImageUrl,
      packageChargeInPaise,
      taxPercent: env.PACKAGE_TAX_PERCENT,
      convenienceFeeInPaise: env.PACKAGE_CONVENIENCE_FEE_IN_PAISE,
      paymentExpiresAt,
    },
  });

  try {
    const payment = await createPaymentOrder({
      userId: customerUserId,
      purpose: 'PACKAGE_BOOKING',
      referenceId: booking.id,
      amountInPaise: booking.totalAmountInPaise,
      metadata: { packageId: pkg.id, bookingNumber: booking.bookingNumber },
    });
    return { booking, payment, message: 'Package booking created. Complete payment to confirm it.' };
  } catch (error) {
    await prisma.packageBooking.update({
      where: { id: booking.id },
      data: { status: 'CANCELLED', cancellationReason: 'Payment order creation failed', cancelledAt: new Date() },
    }).catch(() => {});
    throw error;
  }
};

export const listMyPackageBookings = (query) => bookingRepo.listCustomerPackageBookings(query);

export const getMyPackageBooking = async ({ customerUserId, bookingId }) => {
  const booking = await bookingRepo.getPackageBookingById(bookingId);
  if (!booking || booking.customerUserId !== customerUserId) {
    throw ApiError.notFound('Package booking not found.');
  }
  return booking;
};

export const retryPackageBookingPayment = async ({ customerUserId, bookingId }) => {
  const booking = await getMyPackageBooking({ customerUserId, bookingId });
  if (booking.status !== 'PENDING_PAYMENT' || booking.paymentStatus !== 'PENDING') {
    throw new ApiError(409, 'Only a pending package booking can be paid.', {
      code: 'BOOKING_NOT_AWAITING_PAYMENT',
      status: booking.status,
      paymentStatus: booking.paymentStatus,
    });
  }
  if (booking.paymentExpiresAt && booking.paymentExpiresAt <= new Date()) {
    throw new ApiError(409, 'The payment window for this package booking has expired.', {
      code: 'PAYMENT_WINDOW_EXPIRED',
      paymentExpiresAt: booking.paymentExpiresAt,
    });
  }

  const payment = await createPaymentOrder({
    userId: customerUserId,
    purpose: 'PACKAGE_BOOKING',
    referenceId: booking.id,
    amountInPaise: booking.totalAmountInPaise,
    metadata: { packageId: booking.packageId, bookingNumber: booking.bookingNumber },
  });
  return { payment, message: 'Payment checkout is ready.' };
};

export const cancelMyPackageBooking = async ({ customerUserId, bookingId, reason }) => {
  const existing = await getMyPackageBooking({ customerUserId, bookingId });
  if (!['PENDING_PAYMENT', 'CONFIRMED'].includes(existing.status)) {
    throw new ApiError(409, `Package booking cannot be cancelled from ${existing.status}.`, {
      code: 'INVALID_TRANSITION',
    });
  }
  const booking = await bookingRepo.cancelPackageBooking({ id: bookingId, customerUserId, reason });
  if (!booking) {
    throw new ApiError(409, 'Package booking status changed. Please refresh and try again.', {
      code: 'BOOKING_STATE_CHANGED',
    });
  }
  // Safe for unpaid bookings (returns null). Calling unconditionally also
  // closes the race where payment capture completes while cancellation begins.
  await refundForReference({
    userId: customerUserId,
    purpose: 'PACKAGE_BOOKING',
    referenceId: bookingId,
    amountInPaise: existing.totalAmountInPaise,
    reason: reason ?? 'Customer cancellation',
  });
  return { booking, message: 'Package booking cancelled.' };
};

export const listVendorPackageBookings = (query) => bookingRepo.listVendorPackageBookings(query);

export const getVendorPackageBooking = async ({ vendorUserId, bookingId }) => {
  const booking = await bookingRepo.getVendorPackageBooking({ id: bookingId, vendorUserId });
  if (!booking) throw ApiError.notFound('Package booking not found.');
  return booking;
};

export const listAdminPackageBookings = (query) => bookingRepo.listAdminPackageBookings(query);

export const getAdminPackageBooking = async (bookingId) => {
  const booking = await bookingRepo.getAdminPackageBooking(bookingId);
  if (!booking) throw ApiError.notFound('Package booking not found.');
  return booking;
};
