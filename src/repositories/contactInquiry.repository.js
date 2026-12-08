import prisma from '../config/db.js';

export const createContactInquiry = (data) => prisma.contactInquiry.create({ data });

export const listContactInquiries = async ({ status, search, take, skip }) => {
  const where = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.contactInquiry.findMany({
      where,
      take,
      skip,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.contactInquiry.count({ where }),
  ]);
  return { items, total };
};

export const markContactInquiryRead = (id) => prisma.contactInquiry.updateMany({
  where: { id },
  data: { status: 'READ', readAt: new Date() },
});

export const findContactInquiryById = (id) => prisma.contactInquiry.findUnique({
  where: { id },
});
