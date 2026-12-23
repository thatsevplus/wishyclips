-- CreateEnum
CREATE TYPE "Scene" AS ENUM ('PARIS', 'NEW_YORK', 'SYDNEY', 'ALPINE_CHALET', 'TROPICAL_BEACH');

-- CreateEnum
CREATE TYPE "Bundle" AS ENUM ('ONE', 'THREE', 'FIVE');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('DRAFT', 'CHECKOUT', 'PAID');

-- CreateEnum
CREATE TYPE "PreviewStatus" AS ENUM ('NONE', 'PROCESSING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM ('SCHEDULED', 'SENDING', 'SENT', 'FAILED');

-- AlterEnum
ALTER TYPE "WishStatus" ADD VALUE 'DRAFT';

-- AlterTable
ALTER TABLE "Wish" ADD COLUMN     "orderId" TEXT NOT NULL,
ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "previewAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "previewPredictionId" TEXT,
ADD COLUMN     "previewStatus" "PreviewStatus" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "previewUrl" TEXT,
ADD COLUMN     "scene" "Scene" NOT NULL,
ALTER COLUMN "prompt" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "bundle" "Bundle",
    "status" "OrderStatus" NOT NULL DEFAULT 'DRAFT',
    "amountCents" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "stripeSessionId" TEXT,
    "email" TEXT,
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Delivery" (
    "id" TEXT NOT NULL,
    "wishId" TEXT NOT NULL,
    "senderPhone" TEXT NOT NULL,
    "recipientPhone" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "deliverAt" TIMESTAMP(3) NOT NULL,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'SCHEDULED',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "messageId" TEXT,
    "error" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Delivery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_stripeSessionId_key" ON "Order"("stripeSessionId");

-- CreateIndex
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Delivery_wishId_key" ON "Delivery"("wishId");

-- CreateIndex
CREATE INDEX "Delivery_status_deliverAt_idx" ON "Delivery"("status", "deliverAt");

-- CreateIndex
CREATE UNIQUE INDEX "Wish_previewPredictionId_key" ON "Wish"("previewPredictionId");

-- CreateIndex
CREATE INDEX "Wish_orderId_idx" ON "Wish"("orderId");

-- AddForeignKey
ALTER TABLE "Wish" ADD CONSTRAINT "Wish_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Delivery" ADD CONSTRAINT "Delivery_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "Wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;

