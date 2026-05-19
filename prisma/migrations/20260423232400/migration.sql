-- DropForeignKey
ALTER TABLE "CompanyMembers" DROP CONSTRAINT "CompanyMembers_companyId_fkey";

-- AddForeignKey
ALTER TABLE "CompanyMembers" ADD CONSTRAINT "CompanyMembers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
