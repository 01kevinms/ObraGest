-- DropForeignKey
ALTER TABLE "RequestItem" DROP CONSTRAINT "RequestItem_requestId_fkey";

-- AlterTable
ALTER TABLE "RequestItem" ALTER COLUMN "description" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "RequestItem" ADD CONSTRAINT "RequestItem_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "RequestStock"("id") ON DELETE CASCADE ON UPDATE CASCADE;
