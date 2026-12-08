CREATE TYPE "ContactInquiryStatus" AS ENUM ('UNREAD', 'READ');

CREATE TABLE "contact_inquiries" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "status" "ContactInquiryStatus" NOT NULL DEFAULT 'UNREAD',
  "readAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "contact_inquiries_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "contact_inquiries_status_createdAt_idx"
  ON "contact_inquiries"("status", "createdAt");
CREATE INDEX "contact_inquiries_createdAt_idx"
  ON "contact_inquiries"("createdAt");
