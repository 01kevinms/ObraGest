/*
  Warnings:

  - You are about to drop the column `material` on the `RequestStock` table. All the data in the column will be lost.
  - You are about to drop the column `unit` on the `RequestStock` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[codigo]` on the table `Item` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `itemId` to the `RequestStock` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "RequestStock" DROP COLUMN "material",
DROP COLUMN "unit",
ADD COLUMN     "itemId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Item_codigo_key" ON "Item"("codigo");

-- AddForeignKey
ALTER TABLE "RequestStock" ADD CONSTRAINT "RequestStock_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
