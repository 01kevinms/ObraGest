/*
  Warnings:

  - You are about to drop the column `createAt` on the `CompanyMembers` table. All the data in the column will be lost.
  - The `status` column on the `RequestStock` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `companyId` to the `Item` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `category` on the `Item` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `companyId` to the `Location` table without a default value. This is not possible if the table is not empty.
  - Added the required column `companyId` to the `RequestStock` table without a default value. This is not possible if the table is not empty.
  - Added the required column `companyId` to the `Stock` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `Stock` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `origin` on the `Stock` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RequestRejectionReason" AS ENUM ('OUT_OF_STOCK', 'OTHER');

-- CreateEnum
CREATE TYPE "StockMovementType" AS ENUM ('IN', 'OUT', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "StockMovementSource" AS ENUM ('PURCHASE', 'REQUEST', 'TRANSFER', 'MANUAL');

-- CreateEnum
CREATE TYPE "ItemCategory" AS ENUM ('STRUCTURE', 'BLOCK', 'HYDRAULIC', 'ELECTRICAL', 'FRAMES', 'COATING', 'COVERAGE', 'METAL', 'CERAMIC');

-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('LOW_STOCK', 'OUT_OF_STOCK', 'REQUEST_CREATED', 'REQUEST_APPROVED', 'REQUEST_REJECTED', 'STOCK_UPDATED');

-- CreateEnum
CREATE TYPE "ActivityLevel" AS ENUM ('INFO', 'WARNING', 'CRITICAL');

-- CreateEnum
CREATE TYPE "ActivityReferenceType" AS ENUM ('REQUEST', 'STOCK', 'ITEM');

-- AlterTable
ALTER TABLE "CompanyMembers" DROP COLUMN "createAt";

-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "companyId" TEXT NOT NULL,
DROP COLUMN "category",
ADD COLUMN     "category" "ItemCategory" NOT NULL;

-- AlterTable
ALTER TABLE "Location" ADD COLUMN     "companyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "RequestStock" ADD COLUMN     "companyId" TEXT NOT NULL,
ADD COLUMN     "rejectionReason" "RequestRejectionReason",
DROP COLUMN "status",
ADD COLUMN     "status" "RequestStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "Stock" ADD COLUMN     "companyId" TEXT NOT NULL,
ADD COLUMN     "referenceType" "ActivityReferenceType",
DROP COLUMN "type",
ADD COLUMN     "type" "StockMovementType" NOT NULL,
DROP COLUMN "origin",
ADD COLUMN     "origin" "StockMovementSource" NOT NULL;

-- DropEnum
DROP TYPE "MovimentStatus";

-- DropEnum
DROP TYPE "StatusRequest";

-- DropEnum
DROP TYPE "StockOrigin";

-- CreateTable
CREATE TABLE "Activity" (
    "id" TEXT NOT NULL,
    "type" "ActivityType" NOT NULL,
    "metadata" JSONB,
    "companyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemId" TEXT,
    "requestId" TEXT,
    "stockId" TEXT,
    "referenceType" "ActivityReferenceType",
    "referenceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "type" "ActivityType" NOT NULL,
    "message" TEXT,
    "level" "ActivityLevel" NOT NULL,
    "companyId" TEXT NOT NULL,
    "activityId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "RequestStock" ADD CONSTRAINT "RequestStock_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Item" ADD CONSTRAINT "Item_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Stock" ADD CONSTRAINT "Stock_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Location" ADD CONSTRAINT "Location_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_stockId_fkey" FOREIGN KEY ("stockId") REFERENCES "Stock"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "RequestStock"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
