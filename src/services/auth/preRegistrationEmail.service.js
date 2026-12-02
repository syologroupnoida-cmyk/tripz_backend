import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateOtp, hashOtp, otpExpiry } from '../../utils/otp.js';
import {
  signRegistrationEmailToken,
  verifyRegistrationEmailToken,
} from '../../utils/jwt.js';
import * as userRepo from '../../repositories/user.repository.js';
import * as otpRepo from '../../repositories/preRegistrationEmailOtp.repository.js';
import { sendVerificationOtp } from '../mail/index.js';
import { buildOtpMetadata } from './_helpers.js';

export const sendPreRegistrationEmailOtp = async ({ email, firstName }) => {
  if (await userRepo.userExistsByEmail(email)) {
    throw ApiError.conflict('An account with this email already exists.', {
      code: 'EMAIL_ALREADY_REGISTERED',
    });
  }

  const active = await otpRepo.findLatestActiveOtp({ email });
  if (active) {
    const cooldownMs = env.OTP_RESEND_COOLDOWN_SECONDS * 1000;
    const elapsed = Date.now() - new Date(active.createdAt).getTime();
    if (elapsed < cooldownMs) {
      const retryAfter = Math.ceil((cooldownMs - elapsed) / 1000);
      throw new ApiError(429, `Please wait ${retryAfter}s before requesting another code.`, {
        code: 'OTP_RESEND_COOLDOWN',
        retryAfter,
      });
    }
  }

  await otpRepo.invalidateActiveOtps({ email });
  const code = generateOtp();
  const sentAt = new Date();
  const record = await otpRepo.createOtp({
    email,
    codeHash: hashOtp(code),
    expiresAt: otpExpiry(),
  });

  try {
    await sendVerificationOtp({ to: email, firstName: firstName || 'there', code });
  } catch (error) {
    await otpRepo.consumeOtp(record.id).catch(() => {});
    console.error('[auth] Failed to send pre-registration email OTP:', error?.message);
    throw ApiError.internal('We could not send the verification email. Please try again.');
  }

  return { otp: buildOtpMetadata({ createdAt: sentAt }) };
};

export const verifyPreRegistrationEmailOtp = async ({ email, otp }) => {
  if (await userRepo.userExistsByEmail(email)) {
    throw ApiError.conflict('An account with this email already exists.', {
      code: 'EMAIL_ALREADY_REGISTERED',
    });
  }

  const active = await otpRepo.findLatestActiveOtp({ email });
  if (!active) {
    throw ApiError.unauthorized('Verification code has expired. Please request a new one.');
  }
  if (active.attempts >= env.OTP_MAX_ATTEMPTS) {
    await otpRepo.consumeOtp(active.id);
    throw ApiError.unauthorized(
      'Too many incorrect attempts. Please request a new verification code.',
    );
  }
  if (hashOtp(otp) !== active.codeHash) {
    await otpRepo.incrementAttempts(active.id);
    throw ApiError.unauthorized('Invalid verification code.');
  }

  await otpRepo.consumeOtp(active.id);
  const emailVerificationToken = signRegistrationEmailToken(email);
  const decoded = jwt.decode(emailVerificationToken);
  return {
    email,
    verified: true,
    emailVerificationToken,
    expiresAt: new Date(decoded.exp * 1000),
  };
};

export const assertRegistrationEmailToken = ({ email, token }) => {
  try {
    const payload = verifyRegistrationEmailToken(token);
    if (payload.sub !== email) {
      throw ApiError.badRequest(
        'The verified email does not match the registration email.',
        { code: 'EMAIL_VERIFICATION_MISMATCH' },
      );
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof jwt.TokenExpiredError) {
      throw ApiError.badRequest('Email verification has expired. Please verify again.', {
        code: 'EMAIL_VERIFICATION_EXPIRED',
      });
    }
    throw ApiError.badRequest('Email verification token is invalid.', {
      code: 'EMAIL_VERIFICATION_INVALID',
    });
  }
};
