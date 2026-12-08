import { Router } from 'express';
import * as authController from '../../controllers/auth.controller.js';
import { validateRequest } from '../../middlewares/validation.middleware.js';
import { authenticateUser } from '../../middlewares/auth.middleware.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema,
  verifyEmailSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  verifyResetOtpSchema,
  resetPasswordSchema,
  googleLoginSchema,
  updateProfileSchema,
  changePasswordSchema,
  sendRegistrationEmailOtpSchema,
  verifyRegistrationEmailOtpSchema,
  checkRegistrationPhoneSchema,
} from '../../validators/auth.validator.js';
import {
  registrationEmailSendRateLimit,
  registrationEmailVerifyRateLimit,
  registrationPhoneCheckRateLimit,
} from '../../middlewares/rateLimit.middleware.js';

const router = Router();

router.post(
  '/registration/email/send-otp',
  registrationEmailSendRateLimit,
  validateRequest(sendRegistrationEmailOtpSchema),
  authController.sendRegistrationEmailOtp,
);
router.post(
  '/registration/email/verify-otp',
  registrationEmailVerifyRateLimit,
  validateRequest(verifyRegistrationEmailOtpSchema),
  authController.verifyRegistrationEmailOtp,
);
router.post(
  '/registration/phone/check-availability',
  registrationPhoneCheckRateLimit,
  validateRequest(checkRegistrationPhoneSchema),
  authController.checkRegistrationPhone,
);

router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/login', validateRequest(loginSchema), authController.login);
router.post(
  '/google/login',
  validateRequest(googleLoginSchema),
  authController.googleLogin,
);
router.post('/refresh', validateRequest(refreshTokenSchema), authController.refresh);
router.post('/logout', validateRequest(logoutSchema), authController.logout);

router.post('/verify-email', validateRequest(verifyEmailSchema), authController.verifyEmail);
router.post('/resend-otp', validateRequest(resendOtpSchema), authController.resendOtp);

// Password reset is a 3-step wizard:
//   1. /password/forgot      → send OTP
//   2. /password/verify-otp  → validate OTP only (does NOT consume it)
//   3. /password/reset       → re-validate + consume OTP, set new password
router.post(
  '/password/forgot',
  validateRequest(forgotPasswordSchema),
  authController.forgotPassword,
);
router.post(
  '/password/verify-otp',
  validateRequest(verifyResetOtpSchema),
  authController.verifyResetOtp,
);
router.post(
  '/password/reset',
  validateRequest(resetPasswordSchema),
  authController.resetPassword,
);

router.get('/me', authenticateUser, authController.me);

// PATCH /auth/me — update self profile (firstName, lastName, avatarUrl)
router.patch(
  '/me',
  authenticateUser,
  validateRequest(updateProfileSchema),
  authController.updateProfile,
);

// POST /auth/change-password — authenticated user changes their own password
// (needs currentPassword). Distinct from /password/reset (OTP-based).
router.post(
  '/change-password',
  authenticateUser,
  validateRequest(changePasswordSchema),
  authController.changePassword,
);

export default router;
