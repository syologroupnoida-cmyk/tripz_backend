# Pre-registration verification

Local email/password registration now requires both contact methods to be verified before the account is created.

## Frontend flow

1. User enters an email and clicks **Verify email**.
2. Call `POST /api/v1/auth/registration/email/send-otp` with `email` and optional `firstName`.
3. Show the OTP input, then call `POST /api/v1/auth/registration/email/verify-otp` with `email` and `otp`.
4. Keep the returned `emailVerificationToken` in component/session state. Do not persist it as an authentication token.
5. Verify the phone with the MSG91 Widget and keep its one-time access token.
6. Submit `POST /api/v1/auth/register` with the complete form, `emailVerificationToken`, and MSG91 token as `phoneVerificationToken`.

If the user changes the email after verification, clear the email token and require verification again. Do the same for the MSG91 token when the phone changes.

## Requests

```json
POST /api/v1/auth/registration/email/send-otp
{
  "email": "user@example.com",
  "firstName": "Rahul"
}
```

```json
POST /api/v1/auth/registration/email/verify-otp
{
  "email": "user@example.com",
  "otp": "123456"
}
```

The verify response contains `data.emailVerificationToken` and `data.expiresAt`.

```json
POST /api/v1/auth/register
{
  "firstName": "Rahul",
  "lastName": "Sharma",
  "email": "user@example.com",
  "emailVerificationToken": "EMAIL_TOKEN_FROM_VERIFY_API",
  "phone": "9876543210",
  "phoneVerificationToken": "MSG91_ONE_TIME_ACCESS_TOKEN",
  "password": "Test@1234",
  "role": "CLIENT"
}
```

The backend matches each proof to its submitted email or phone and creates the account with `emailVerifiedAt` and `phoneVerifiedAt` already set.

The older `/auth/verify-email` and `/auth/resend-otp` endpoints remain for existing accounts that were created under the previous post-registration flow. New local registrations do not use them.
