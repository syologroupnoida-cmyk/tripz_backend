-- KYC status controls vendor business access. Account activation controls
-- login access, so vendors under review must remain able to use the dashboard.
UPDATE "users" AS u
SET "isActive" = TRUE,
    "updatedAt" = CURRENT_TIMESTAMP
FROM "vendor_profiles" AS vp
WHERE vp."userId" = u."id"
  AND vp."kycStatus" = 'SUBMITTED'
  AND u."isActive" = FALSE;
