import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from '@/auth/auth.guard';

@Controller('user')
@UseGuards(AuthGuard)
export class UserController {
    constructor(private service:UserService){}

@Get('profile')
async getProfile(@Request() req){
    return this.service.getProfile(req.user.id)
}
}
