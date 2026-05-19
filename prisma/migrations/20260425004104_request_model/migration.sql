-- AlterEnum
ALTER TYPE "StatusRequest" ADD VALUE 'NOT_STOCK';

-- CreateTable
CREATE TABLE "RequestStock" (
    "id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" TEXT NOT NULL,
    "status" "StatusRequest" NOT NULL DEFAULT 'PENDING',
    "requesterId" TEXT NOT NULL,
    "approverId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RequestStock_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "RequestStock" ADD CONSTRAINT "RequestStock_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestStock" ADD CONSTRAINT "RequestStock_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
