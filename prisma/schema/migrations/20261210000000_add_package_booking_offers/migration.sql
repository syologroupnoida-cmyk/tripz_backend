ALTER TABLE "package_bookings"
ADD COLUMN "appliedOfferId" TEXT,
ADD COLUMN "appliedCouponCode" TEXT;

ALTER TABLE "offer_redemptions"
ALTER COLUMN "propertyBookingId" DROP NOT NULL,
ADD COLUMN "packageBookingId" TEXT;

CREATE INDEX "package_bookings_appliedOfferId_idx" ON "package_bookings"("appliedOfferId");
CREATE UNIQUE INDEX "offer_redemptions_packageBookingId_key" ON "offer_redemptions"("packageBookingId");

ALTER TABLE "package_bookings" ADD CONSTRAINT "package_bookings_appliedOfferId_fkey"
FOREIGN KEY ("appliedOfferId") REFERENCES "offers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "offer_redemptions" ADD CONSTRAINT "offer_redemptions_packageBookingId_fkey"
FOREIGN KEY ("packageBookingId") REFERENCES "package_bookings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "offer_redemptions" ADD CONSTRAINT "offer_redemptions_exactly_one_booking_check"
CHECK (("propertyBookingId" IS NOT NULL)::int + ("packageBookingId" IS NOT NULL)::int = 1);
