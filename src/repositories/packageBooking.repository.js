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
  appliedOffer: {
    select: { id: true, name: true, couponCode: true, discountType: true, discountValue: true },
  },
  offerRedemption: {
    select: {
      id: true, status: true, originalAmountInPaise: true,
      discountAmountInPaise: true, finalAmountInPaise: true, redeemedAt: true,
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

export const createPackageBooking = ({ data, couponCode, customerUserId, pkg, claimOfferTx }) => (
  prisma.$transaction(async (tx) => {
    const pricing = await claimOfferTx(tx, {
      couponCode,
      customerUserId,
      pkg,
      subtotalAmountInPaise: pkg.priceInPaise,
      numGuests: data.adults + data.children,
      travelStartDate: data.travelStartDate,
    });
    const taxableAmountInPaise = pricing.finalAmountInPaise;
    const taxAmountInPaise = Math.round(taxableAmountInPaise * data.taxPercent / 100);
    const totalAmountInPaise = taxableAmountInPaise + taxAmountInPaise + data.convenienceFeeInPaise;
    const { taxPercent, ...bookingData } = data;

    return tx.packageBooking.create({
      data: {
        ...bookingData,
        taxAmountInPaise,
        discountAmountInPaise: pricing.discountAmountInPaise,
        totalAmountInPaise,
        appliedOfferId: pricing.offer?.id ?? null,
        appliedCouponCode: pricing.offer?.couponCode ?? null,
        ...(pricing.offer ? {
          offerRedemption: {
            create: {
              offerId: pricing.offer.id,
              customerUserId,
              originalAmountInPaise: pkg.priceInPaise,
              discountAmountInPaise: pricing.discountAmountInPaise,
              finalAmountInPaise: pricing.finalAmountInPaise,
            },
          },
        } : {}),
      },
      include: detailInclude,
    });
  })
);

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
