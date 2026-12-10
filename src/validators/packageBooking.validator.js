import { z } from 'zod';

const dateOnly = z.string({ required_error: 'Date is required' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
  .transform((value) => new Date(`${value}T00:00:00.000Z`))
  .refine((value) => !Number.isNaN(value.getTime()), 'Invalid date');

const name = z.string().trim().min(2).max(60);
const phone = z.string().trim().regex(/^\+?\d{10,15}$/, 'Phone must be 10 to 15 digits');

export const createPackageBookingSchema = z.object({
  packageId: z.string({ required_error: 'packageId is required' }).uuid(),
  travellerFirstName: name,
  travellerLastName: name,
  travellerEmail: z.string().trim().toLowerCase().email(),
  travellerPhone: phone,
  adults: z.coerce.number().int().min(1).max(50),
  children: z.coerce.number().int().min(0).max(50).default(0),
  rooms: z.coerce.number().int().min(1).max(20).default(1),
  travelStartDate: dateOnly,
  travelEndDate: dateOnly,
  billingAddress: z.string().trim().min(5).max(300),
  billingCity: z.string().trim().min(2).max(100),
  billingState: z.string().trim().min(2).max(100),
  billingCountry: z.string().trim().min(2).max(100).default('India'),
  billingPinCode: z.string().trim().regex(/^[A-Za-z0-9 -]{3,12}$/, 'Invalid PIN/postal code'),
  specialRequests: z.string().trim().max(2000).optional(),
  couponCode: z.string().trim().min(3).max(50)
    .regex(/^[A-Za-z0-9_-]+$/, 'Coupon code can contain only letters, numbers, hyphens, and underscores')
    .transform((value) => value.toUpperCase())
    .optional(),
}).strict()
  .refine((data) => data.travelEndDate > data.travelStartDate, {
    message: 'travelEndDate must be after travelStartDate',
    path: ['travelEndDate'],
  })
  .refine((data) => {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return data.travelStartDate >= today;
  }, {
    message: 'travelStartDate must be today or a future date',
    path: ['travelStartDate'],
  });

export const listMyPackageBookingsQuerySchema = z.object({
  status: z.enum(['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED']).optional(),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(100).default(20),
}).strict().transform(({ status, page, size }) => ({ status, take: size, skip: page * size }));

export const cancelPackageBookingSchema = z.object({
  reason: z.string().trim().min(3).max(500).optional(),
}).strict();

const packageBookingStatuses = ['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED'];
const paymentStatuses = ['PENDING', 'PAID', 'REFUNDED', 'PARTIALLY_REFUNDED', 'FAILED'];

const bookingManagementQueryFields = {
  status: z.enum(packageBookingStatuses).optional(),
  paymentStatus: z.enum(paymentStatuses).optional(),
  packageId: z.string().uuid().optional(),
  search: z.string().trim().max(150).optional(),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(100).default(20),
};

export const listVendorPackageBookingsQuerySchema = z.object({
  ...bookingManagementQueryFields,
}).strict().transform(({ page, size, ...query }) => ({
  ...query,
  take: size,
  skip: page * size,
}));

export const listAdminPackageBookingsQuerySchema = z.object({
  ...bookingManagementQueryFields,
  vendorUserId: z.string().trim().max(100).optional(),
  customerUserId: z.string().trim().max(100).optional(),
}).strict().transform(({ page, size, ...query }) => ({
  ...query,
  take: size,
  skip: page * size,
}));
