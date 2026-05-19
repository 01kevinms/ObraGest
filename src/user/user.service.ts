import { PrismaService } from '@/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
    constructor(private prisma:PrismaService){}

async getProfile(userId:string){
    return this.prisma.user.findUnique({
        where:{id:userId},
        // select:{
        //     id:true,
        //     name:true,
        //     email:true
        // }
    })
}
}
