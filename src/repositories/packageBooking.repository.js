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

const managementInclude = {
  ...detailInclude,
  customer: {
    select: { id: true, firstName: true, lastName: true, email: true, phone: true },
  },
};

const searchWhere = (search) => search ? {
  OR: [
    { bookingNumber: { contains: search, mode: 'insensitive' } },
    { travellerFirstName: { contains: search, mode: 'insensitive' } },
    { travellerLastName: { contains: search, mode: 'insensitive' } },
    { travellerEmail: { contains: search, mode: 'insensitive' } },
    { travellerPhone: { contains: search } },
  ],
} : {};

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

export const listVendorPackageBookings = async ({
  vendorUserId, status, paymentStatus, packageId, search, take, skip,
}) => {
  const where = {
    package: { vendorUserId },
    ...(status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(packageId ? { packageId } : {}),
    ...searchWhere(search),
  };
  const [items, total] = await prisma.$transaction([
    prisma.packageBooking.findMany({
      where, include: managementInclude, orderBy: { createdAt: 'desc' }, take, skip,
    }),
    prisma.packageBooking.count({ where }),
  ]);
  return { items, total, take, skip };
};

export const getVendorPackageBooking = ({ id, vendorUserId }) => (
  prisma.packageBooking.findFirst({
    where: { id, package: { vendorUserId } },
    include: managementInclude,
  })
);

export const listAdminPackageBookings = async ({
  status, paymentStatus, packageId, vendorUserId, customerUserId, search, take, skip,
}) => {
  const where = {
    ...(status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(packageId ? { packageId } : {}),
    ...(vendorUserId ? { package: { vendorUserId } } : {}),
    ...(customerUserId ? { customerUserId } : {}),
    ...searchWhere(search),
  };
  const [items, total] = await prisma.$transaction([
    prisma.packageBooking.findMany({
      where, include: managementInclude, orderBy: { createdAt: 'desc' }, take, skip,
    }),
    prisma.packageBooking.count({ where }),
  ]);
  return { items, total, take, skip };
};

export const getAdminPackageBooking = (id) => prisma.packageBooking.findUnique({
  where: { id },
  include: managementInclude,
});
