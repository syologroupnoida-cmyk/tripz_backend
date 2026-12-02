CREATE TABLE "pre_registration_email_otps" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pre_registration_email_otps_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "pre_registration_email_otps_email_createdAt_idx" ON "pre_registration_email_otps"("email", "createdAt");
CREATE INDEX "pre_registration_email_otps_expiresAt_idx" ON "pre_registration_email_otps"("expiresAt");
