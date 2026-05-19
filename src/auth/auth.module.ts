import { JwtModule } from '@nestjs/jwt';
import { Module } from '@nestjs/common';

import { PrismaService } from '@/prisma/prisma.service';
import { AuthService } from './auth.service';
import { jwtConstant } from './constant';

@Module({
    imports:[JwtModule.register({
        global:true,
        secret:jwtConstant.secret,
        signOptions:{expiresIn:'60s'}
    })],
    controllers:[],
    providers:[AuthService,PrismaService]
})
export class AuthModule {}
