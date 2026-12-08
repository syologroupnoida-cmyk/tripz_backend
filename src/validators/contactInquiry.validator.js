import { z } from 'zod';

export const createContactInquirySchema = z.object({
  name: z.string({ required_error: 'name is required' }).trim().min(2).max(100),
  email: z.string({ required_error: 'email is required' }).trim().toLowerCase().email(),
  phone: z.string({ required_error: 'phone is required' })
    .trim()
    .regex(/^\+?\d{10,15}$/, 'Phone must be 10 to 15 digits'),
}).strict();

export const listContactInquiriesQuerySchema = z.object({
  status: z.enum(['UNREAD', 'READ']).optional(),
  search: z.string().trim().max(150).optional(),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(100).default(20),
}).strict().transform(({ page, size, ...query }) => ({
  ...query,
  take: size,
  skip: page * size,
}));
