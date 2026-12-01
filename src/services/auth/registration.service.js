import { hashPassword } from '../../utils/password.js';
import * as userRepo from '../../repositories/user.repository.js';
import * as leadRepo from '../../repositories/lead.repository.js';
import {
  sanitizeUser,
  assertEmailAndPhoneAvailable,
  issueAndSendVerificationOtp,
} from './_helpers.js';
import { normalizeIndianMobile, verifyMsg91AccessToken } from './msg91Phone.service.js';
import { ApiError } from '../../utils/ApiError.js';

const verifyRegistrationPhone = async ({ phone, phoneVerificationToken }) => {
  const submittedPhone = normalizeIndianMobile(phone);
  const verifiedPhone = await verifyMsg91AccessToken(phoneVerificationToken);
  if (verifiedPhone !== submittedPhone) {
    throw ApiError.badRequest(
      'The verified mobile number does not match the registration number.',
      { code: 'PHONE_VERIFICATION_MISMATCH' },
    );
  }
  return verifiedPhone;
};

export const registerCustomer = async ({
  firstName, lastName, email, phone, password, phoneVerificationToken,
}) => {
  const normalizedPhone = normalizeIndianMobile(phone);
  await assertEmailAndPhoneAvailable({ email, phone: normalizedPhone });
  const passwordHash = await hashPassword(password);
  const verifiedPhone = await verifyRegistrationPhone({ phone, phoneVerificationToken });

  const user = await userRepo.createCustomer({
    firstName,
    lastName,
    email,
    phone: verifiedPhone,
    password: passwordHash,
    phoneVerifiedAt: new Date(),
  });

  // Auto-link any anonymous leads this customer submitted with the same email
  // BEFORE they had an account. Fast indexed lookup; counts even if zero.
  const claimedLeadsCount = await leadRepo.claimLeadsForEmail({
    userId: user.id,
    email,
  });

  const otp = await issueAndSendVerificationOtp(user);

  return {
    user: sanitizeUser(user),
    emailVerificationRequired: true,
    claimedLeadsCount,
    otp,
  };
};

export const registerAgent = async ({
  firstName,
  lastName,
  email,
  phone,
  password,
  phoneVerificationToken,
  vendorType = 'TRAVEL_AGENT',
}) => {
  const normalizedPhone = normalizeIndianMobile(phone);
  await assertEmailAndPhoneAvailable({ email, phone: normalizedPhone });
  const passwordHash = await hashPassword(password);
  const verifiedPhone = await verifyRegistrationPhone({ phone, phoneVerificationToken });

  const user = await userRepo.createAgent({
    firstName,
    lastName,
    email,
    phone: verifiedPhone,
    password: passwordHash,
    phoneVerifiedAt: new Date(),
    vendorType,
  });

  const otp = await issueAndSendVerificationOtp(user);

  // sanitizeUser needs the vendorProfile fields (vendorType + kycStatus) to
  // include them in the response — pass them here since we just created it.
  return {
    user: sanitizeUser(user, {
      vendorProfile: { vendorType, kycStatus: 'PENDING' },
    }),
    emailVerificationRequired: true,
    otp,
  };
};
