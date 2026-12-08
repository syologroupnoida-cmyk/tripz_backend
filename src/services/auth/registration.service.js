import { hashPassword } from '../../utils/password.js';
import * as userRepo from '../../repositories/user.repository.js';
import * as leadRepo from '../../repositories/lead.repository.js';
import {
  sanitizeUser,
  assertEmailAndPhoneAvailable,
} from './_helpers.js';
import { normalizeIndianMobile, verifyMsg91AccessToken } from './msg91Phone.service.js';
import { assertRegistrationEmailToken } from './preRegistrationEmail.service.js';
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

export const checkRegistrationPhoneAvailability = async ({ phone }) => {
  const normalizedPhone = normalizeIndianMobile(phone);
  if (await userRepo.userExistsByPhone(normalizedPhone)) {
    throw ApiError.conflict('An account with this phone number already exists.', {
      code: 'PHONE_ALREADY_REGISTERED',
    });
  }

  return { phone: normalizedPhone, available: true };
};

export const registerCustomer = async ({
  firstName, lastName, email, phone, password,
  phoneVerificationToken, emailVerificationToken,
}) => {
  const normalizedPhone = normalizeIndianMobile(phone);
  await assertEmailAndPhoneAvailable({ email, phone: normalizedPhone });
  assertRegistrationEmailToken({ email, token: emailVerificationToken });
  const passwordHash = await hashPassword(password);
  const verifiedPhone = await verifyRegistrationPhone({ phone, phoneVerificationToken });

  const user = await userRepo.createCustomer({
    firstName,
    lastName,
    email,
    phone: verifiedPhone,
    password: passwordHash,
    emailVerifiedAt: new Date(),
    phoneVerifiedAt: new Date(),
  });

  // Auto-link any anonymous leads this customer submitted with the same email
  // BEFORE they had an account. Fast indexed lookup; counts even if zero.
  const claimedLeadsCount = await leadRepo.claimLeadsForEmail({
    userId: user.id,
    email,
  });

  return {
    user: sanitizeUser(user),
    emailVerificationRequired: false,
    claimedLeadsCount,
  };
};

export const registerAgent = async ({
  firstName,
  lastName,
  email,
  phone,
  password,
  phoneVerificationToken,
  emailVerificationToken,
  vendorType = 'TRAVEL_AGENT',
}) => {
  const normalizedPhone = normalizeIndianMobile(phone);
  await assertEmailAndPhoneAvailable({ email, phone: normalizedPhone });
  assertRegistrationEmailToken({ email, token: emailVerificationToken });
  const passwordHash = await hashPassword(password);
  const verifiedPhone = await verifyRegistrationPhone({ phone, phoneVerificationToken });

  const user = await userRepo.createAgent({
    firstName,
    lastName,
    email,
    phone: verifiedPhone,
    password: passwordHash,
    emailVerifiedAt: new Date(),
    phoneVerifiedAt: new Date(),
    vendorType,
  });

  // sanitizeUser needs the vendorProfile fields (vendorType + kycStatus) to
  // include them in the response — pass them here since we just created it.
  return {
    user: sanitizeUser(user, {
      vendorProfile: { vendorType, kycStatus: 'PENDING' },
    }),
    emailVerificationRequired: false,
  };
};
