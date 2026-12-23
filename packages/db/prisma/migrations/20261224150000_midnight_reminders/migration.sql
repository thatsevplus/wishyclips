ALTER TABLE "Order" ADD COLUMN "timezone" TEXT,
  ADD COLUMN "midnightAt" TIMESTAMP(3),
  ADD COLUMN "remindersOff" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "reminderEarlyAt" TIMESTAMP(3),
  ADD COLUMN "reminderFinalAt" TIMESTAMP(3);
CREATE INDEX "Order_status_midnightAt_idx" ON "Order"("status", "midnightAt");
-- The paid WhatsApp delivery is gone (the table was empty).
DROP TABLE "Delivery";
DROP TYPE "DeliveryStatus";
