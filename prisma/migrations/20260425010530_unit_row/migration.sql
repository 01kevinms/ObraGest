/*
  Warnings:

  - Added the required column `material` to the `RequestStock` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unit` to the `RequestStock` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `quantity` on the `RequestStock` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "RequestStock" ADD COLUMN     "material" TEXT NOT NULL,
ADD COLUMN     "unit" TEXT NOT NULL,
DROP COLUMN "quantity",
ADD COLUMN     "quantity" DOUBLE PRECISION NOT NULL;
