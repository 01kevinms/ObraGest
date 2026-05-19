import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { addMemberdDTO, CompanyDTO, updateMemberDTO } from './dtos/dto';
import { Role } from '@prisma/client';

@Injectable()
export class CompanyService {
    constructor(private prisma:PrismaService){}

async getCompanyById(){
      return this.prisma.company.findMany({
          include:{
              members:true
            }
        })
  
}

async createCompany(data:CompanyDTO,userId:string){
    const company = await this.prisma.company.findUnique({
        where:{cnpj:data.cnpj}
    })
    if(company)throw new BadRequestException("Company with this cnpj already exists")
        
     return this.prisma.company.create({
    data:{
        name:data.name,
        description:data.description,
        cnpj:data.cnpj,
        adminId:userId,
        members:{
            create:{
                role:Role.ADMIN,
                userId
            }
        }
    }})   
}

async addMemberCompany(adminId:string,companyId:string,addmemberDTO:addMemberdDTO){
    const isAdmin = await this.prisma.companyMembers.findFirst({
    where:{
        companyId,
        userId:adminId,
        role:{in:['ADMIN']}
        }
    })
    if(!isAdmin)throw new ForbiddenException()
    
    const user = await this.prisma.user.findUnique({
        where:{email:addmemberDTO.email}
    })
    if(!user)throw new NotFoundException()

    const memberCompany = await this.prisma.companyMembers.findFirst({
        where:{
            companyId,
            userId:user.id
        }
    })
    if(memberCompany)throw new BadRequestException()

    const invite = await this.prisma.companyMembers.create({
        data:{
            companyId,
            userId:user.id,
            role: addmemberDTO.role  || 'REQUESTER'
        }
    })
    return invite
}

async updateRoleMember(companyId:string,data:updateMemberDTO,adminId:string){
    const isApprover =await this.prisma.companyMembers.findFirst({
        where:{
            companyId,
            userId:adminId,
            role:{in:['ADMIN']}
        }
    })
    if(!isApprover)throw new ForbiddenException('u dont have permission for this action')
    
    const member = await this.prisma.companyMembers.findUnique({
        where:{id:data.id}
    })
    if(!member) throw new NotFoundException('member not found')

    return this.prisma.companyMembers.update({
        where:{ id:data.id },
        data:{ role:data.role }
    })
}

async deleteCompany(companyId:string,userId:string){
    await this.prisma.company.delete({
        where:{
            id:companyId,
            adminId:userId
        }
    })
    return{message:"Company deleted successfully"}
}
}