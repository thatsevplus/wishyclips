-- CreateEnum
CREATE TYPE "WishStyle" AS ENUM ('UNHINGED', 'GOOFY', 'WARM', 'CINEMATIC', 'DAMN_SERIOUS');

-- CreateEnum
CREATE TYPE "WishStatus" AS ENUM ('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED');

-- CreateTable
CREATE TABLE "Wish" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "style" "WishStyle" NOT NULL,
    "fromName" TEXT NOT NULL,
    "toName" TEXT,
    "message" TEXT,
    "prompt" TEXT NOT NULL,
    "status" "WishStatus" NOT NULL DEFAULT 'PENDING',
    "predictionId" TEXT,
    "photoUrls" TEXT[],
    "videoUrl" TEXT,
    "error" TEXT,
    "ipHash" TEXT,
    "views" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "Wish_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Wish_slug_key" ON "Wish"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Wish_predictionId_key" ON "Wish"("predictionId");

-- CreateIndex
CREATE INDEX "Wish_ipHash_createdAt_idx" ON "Wish"("ipHash", "createdAt");
