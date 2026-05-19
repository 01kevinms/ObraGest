import { Body, Controller, Delete, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { RequestService } from './request.service';
import { RequestDTO } from './dtos/dto';
import { AuthGuard } from '@/auth/auth.guard';

@Controller('request')
@UseGuards(AuthGuard)
export class RequestController {
    constructor(private service:RequestService){}

@Get()
async getAllRequests(){
    return this.service.getAllRequests()
}

@Post('create/:companyId')
async createRequest(@Body() data:RequestDTO,@Request() req,@Param('companyId') companyId:string){
    return this.service.createRequest(data,req.user.sub,companyId)
}

@Post(':requestId/approve')
async approvedRequest(@Param('requestId') requestId:string,@Request() req){
    return this.service.approverRequest(req.user.companyId,requestId,req.user.sub)
}

@Put(':requestId/reject')
async rejectRequest(@Param('requestId') requestId:string,@Request() req){
    return this.service.rejectRequest(req.user.companyId,requestId,req.user.sub)
}

@Put(':requestId/out-stock')
async notStockRequest(@Param('requestId') requestId:string,@Request() req){
    return this.service.notStockRequest(req.user.companyId,requestId,req.user.sub)
}

@Delete(':requestId')
async deleteRequest(@Param('requestId') requestId:string){
    return this.service.deleteRequest(requestId)
}
}
