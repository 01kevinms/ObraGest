import { Body, Controller, Delete, Get, Param, Post, Put, Query, Request, UseGuards } from '@nestjs/common';
import { ItemService } from './item.service';
import { AuthGuard } from '@/auth/auth.guard';
import { ItemDTO } from './types/dto';

@Controller('item')
@UseGuards(AuthGuard)
export class ItemController {
    constructor(private service:ItemService){}

@Get()
async getItems(@Request() req,@Query('q') q:string){
return this.service.getItems(req.user.companyId,q)
}


@Post('create/:companyId')
async createItems(@Param('companyId') companyId:string,@Request() req,@Body() data:ItemDTO){
return this.service.createItems(data,req.user.sub,companyId)
}

@Put('update/:itemId')
async updateItems(@Param('itemId') itemId:string,@Request() req,@Body() data:ItemDTO){
return this.service.updateItems(itemId,data,req.user.sub,req.user.companyId)
}

@Delete('delete/:itemId')
async deleteItems(@Param('itemId') itemId:string){
    return this.service.deleteItems(itemId)
}
}
