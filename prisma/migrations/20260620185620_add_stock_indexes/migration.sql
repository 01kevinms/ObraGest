-- CreateEnum
CREATE TYPE "ItemVariant" AS ENUM ('KILOGRAM', 'UNIT', 'BUCKET', 'LITER', 'SAC', 'METER_SQUARE', 'METER_CUBIC', 'MINIMETER', 'CENTIMETER', 'METER', 'INCH');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ItemCategory" ADD VALUE 'EPI';
ALTER TYPE "ItemCategory" ADD VALUE 'FINISHING';

-- DropForeignKey
ALTER TABLE "RequestStock" DROP CONSTRAINT "RequestStock_itemId_fkey";

-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "stockActual" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "Stock_companyId_idx" ON "Stock"("companyId");

-- CreateIndex
CREATE INDEX "Stock_itemId_idx" ON "Stock"("itemId");

-- CreateIndex
CREATE INDEX "Stock_companyId_itemId_idx" ON "Stock"("companyId", "itemId");

-- AddForeignKey
ALTER TABLE "RequestStock" ADD CONSTRAINT "RequestStock_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
