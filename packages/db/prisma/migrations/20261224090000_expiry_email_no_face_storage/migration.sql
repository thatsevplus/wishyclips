-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "emailSentAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Wish" DROP COLUMN "photoUrls",
ADD COLUMN     "expiresAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Wish_expiresAt_idx" ON "Wish"("expiresAt");

