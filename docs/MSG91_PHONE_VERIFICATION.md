# MSG91 Phone Verification

Tripz uses the MSG91 OTP Widget for sending and checking the OTP in the
frontend. The Tripz backend remains the source of truth: it independently
validates MSG91's one-time access token before marking a phone as verified.

## Frontend flow

1. Initialize the MSG91 Widget using `widgetId` and the widget-specific token.
2. Send OTP to an Indian number in international format without `+`, for
   example `919876543210`.
3. Verify the OTP with the Widget.
4. Read the MSG91 access token returned by the successful verification.
5. Keep that access token in temporary registration-form state.
6. Submit it with the complete registration form as `phoneVerificationToken`.

```js
const configuration = {
  widgetId: import.meta.env.VITE_MSG91_WIDGET_ID,
  tokenAuth: import.meta.env.VITE_MSG91_WIDGET_TOKEN,
  exposeMethods: true,
};

window.sendOtp(
  '919876543210',
  (sendResult) => console.log('OTP sent', sendResult),
  (error) => console.error('OTP send failed', error),
);

window.verifyOtp(
  enteredOtp,
  (result) => {
    // Depending on the SDK version, inspect the successful result for the
    // access-token/accessToken value shown by MSG91's integration example.
    const accessToken = result?.['access-token'] ?? result?.accessToken ?? result?.message;
    setPhoneVerificationToken(accessToken);
    setPhoneVerified(true);
  },
  (error) => console.error('OTP verification failed', error),
);
```

Use the exact success response shape displayed in the MSG91 dashboard's
Client Side Integration section. Do not treat the frontend callback alone as
proof of verification.

If the user edits the phone after OTP verification, immediately clear
`phoneVerificationToken` and set `phoneVerified` back to false.

## Registration endpoint

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "firstName": "Rahul",
  "lastName": "Sharma",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "phoneVerificationToken": "MSG91 one-time access token",
  "password": "Test@1234",
  "role": "CLIENT"
}
```

The backend validates the token with MSG91 and ensures its verified number
matches `phone`. It creates the account with `phoneVerifiedAt` already set and
then sends the existing email-verification OTP.

## Security behavior

- `MSG91_AUTH_KEY` is backend-only and must never use a `VITE_`/`NEXT_PUBLIC_`
  prefix.
- The backend accepts only Indian mobile numbers returned by MSG91.
- The backend stores the canonical 10-digit number.
- One phone cannot belong to multiple Tripz users.
- MSG91 access tokens are one-time; an already-used token is rejected.
- Phone cannot be changed through generic `PATCH /auth/me`. A future phone
  change feature must require a fresh MSG91 OTP token.
- The frontend can read `phoneVerifiedAt` from `/auth/me` after login.

## Environment separation

Backend:

```env
MSG91_AUTH_KEY="server-only-auth-key"
MSG91_OTP_MODE="widget"
MSG91_BASE_URL="https://api.msg91.com"
```

Frontend:

```env
VITE_MSG91_WIDGET_ID="widget-id"
VITE_MSG91_WIDGET_TOKEN="widget-specific-token"
```

Production must use production MSG91 values. Never commit real credentials.
