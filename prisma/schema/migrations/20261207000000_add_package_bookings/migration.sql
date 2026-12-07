ALTER TYPE "PaymentPurpose" ADD VALUE 'PACKAGE_BOOKING';

CREATE TABLE "package_bookings" (
  "id" TEXT NOT NULL,
  "bookingNumber" TEXT NOT NULL,
  "customerUserId" TEXT NOT NULL,
  "packageId" TEXT NOT NULL,
  "travellerFirstName" TEXT NOT NULL,
  "travellerLastName" TEXT NOT NULL,
  "travellerEmail" TEXT NOT NULL,
  "travellerPhone" TEXT NOT NULL,
  "adults" INTEGER NOT NULL,
  "children" INTEGER NOT NULL DEFAULT 0,
  "rooms" INTEGER NOT NULL DEFAULT 1,
  "travelStartDate" DATE NOT NULL,
  "travelEndDate" DATE NOT NULL,
  "billingAddress" TEXT NOT NULL,
  "billingCity" TEXT NOT NULL,
  "billingState" TEXT NOT NULL,
  "billingCountry" TEXT NOT NULL,
  "billingPinCode" TEXT NOT NULL,
  "packageTitleSnapshot" TEXT NOT NULL,
  "packageDestinationSnapshot" TEXT,
  "packageImageUrlSnapshot" TEXT,
  "packageChargeInPaise" INTEGER NOT NULL,
  "taxAmountInPaise" INTEGER NOT NULL,
  "convenienceFeeInPaise" INTEGER NOT NULL,
  "discountAmountInPaise" INTEGER NOT NULL DEFAULT 0,
  "totalAmountInPaise" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'INR',
  "status" "BookingStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
  "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "paymentExpiresAt" TIMESTAMP(3),
  "specialRequests" TEXT,
  "cancelledAt" TIMESTAMP(3),
  "cancellationReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "package_bookings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "package_bookings_bookingNumber_key" ON "package_bookings"("bookingNumber");
CREATE INDEX "package_bookings_customerUserId_createdAt_idx" ON "package_bookings"("customerUserId", "createdAt");
CREATE INDEX "package_bookings_packageId_createdAt_idx" ON "package_bookings"("packageId", "createdAt");
CREATE INDEX "package_bookings_status_idx" ON "package_bookings"("status");

ALTER TABLE "package_bookings" ADD CONSTRAINT "package_bookings_customerUserId_fkey"
  FOREIGN KEY ("customerUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "package_bookings" ADD CONSTRAINT "package_bookings_packageId_fkey"
  FOREIGN KEY ("packageId") REFERENCES "packages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
