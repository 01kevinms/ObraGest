import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Request, UseGuards } from '@nestjs/common';
import { CompanyService } from './company.service';
import { AuthGuard } from '@/auth/auth.guard';
import { addMemberdDTO, CompanyDTO, updateMemberDTO } from './dtos/dto';

@Controller('company')
@UseGuards(AuthGuard)
export class CompanyController {
    constructor(private service:CompanyService){}

@Get()
async getCompanyById(){
    return this.service.getCompanyById()
}
    
@Post('create')
async createCompany(@Body() data:CompanyDTO,@Request() req){
    return this.service.createCompany(data,req.user.sub)
}

@Post('invite/:companyId')
async addMemberCompany(@Param('companyId') companyId:string,@Body() data:addMemberdDTO,@Request() req){
    return this.service.addMemberCompany(req.user.sub,companyId,data)
}

@Patch('role/:companyId')
async updateRoleMember(@Param('companyId') companyId:string,@Body() data:updateMemberDTO,@Request() req){
    return this.service.updateRoleMember(companyId,data,req.user.sub)
}


@Delete('deleteCompany/:companyId')
async deleteCompany(@Param('companyId') companyId:string,@Request() req){
    return this.service.deleteCompany(companyId,req.user.sub)
}
}
