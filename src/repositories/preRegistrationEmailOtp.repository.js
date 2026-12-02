import prisma from '../config/db.js';

export const createOtp = ({ email, codeHash, expiresAt }) =>
  prisma.preRegistrationEmailOtp.create({ data: { email, codeHash, expiresAt } });

export const findLatestActiveOtp = ({ email }) => prisma.preRegistrationEmailOtp.findFirst({
  where: { email, consumedAt: null, expiresAt: { gt: new Date() } },
  orderBy: { createdAt: 'desc' },
});

export const invalidateActiveOtps = ({ email }) => prisma.preRegistrationEmailOtp.updateMany({
  where: { email, consumedAt: null },
  data: { consumedAt: new Date() },
});

export const incrementAttempts = (id) => prisma.preRegistrationEmailOtp.update({
  where: { id },
  data: { attempts: { increment: 1 } },
});

export const consumeOtp = (id) => prisma.preRegistrationEmailOtp.update({
  where: { id },
  data: { consumedAt: new Date() },
});
