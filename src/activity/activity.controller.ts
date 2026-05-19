import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { AuthGuard } from '@/auth/auth.guard';

@Controller('activity')
@UseGuards(AuthGuard)
export class ActivityController {
    constructor(private service:ActivityService){}

@Get()
async getActivity(){
return this.service.getNotifcation()
}

@Get(':companyId')
async getAlert(@Param('companyId') companyId:string){
return this.service.alertStock(companyId)
}
}
