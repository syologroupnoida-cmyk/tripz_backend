import prisma from '../config/db.js';

const detailInclude = {
  package: {
    select: {
      id: true,
      slug: true,
      title: true,
      destination: true,
      mainImageUrl: true,
      vendorUserId: true,
    },
  },
};

export const createPackageBooking = (data) => prisma.packageBooking.create({
  data,
  include: detailInclude,
});

export const getPackageBookingById = (id) => prisma.packageBooking.findUnique({
  where: { id },
  include: detailInclude,
});

export const listCustomerPackageBookings = async ({ customerUserId, status, take, skip }) => {
  const where = { customerUserId, ...(status ? { status } : {}) };
  const [items, total] = await prisma.$transaction([
    prisma.packageBooking.findMany({
      where,
      include: detailInclude,
      orderBy: { createdAt: 'desc' },
      take,
      skip,
    }),
    prisma.packageBooking.count({ where }),
  ]);
  return { items, total, take, skip };
};

export const cancelPackageBooking = ({ id, customerUserId, reason }) => (
  prisma.$transaction(async (tx) => {
    const changed = await tx.packageBooking.updateMany({
      where: { id, customerUserId, status: { in: ['PENDING_PAYMENT', 'CONFIRMED'] } },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: reason ?? null,
      },
    });
    if (changed.count !== 1) return null;
    return tx.packageBooking.findUnique({ where: { id }, include: detailInclude });
  })
);
