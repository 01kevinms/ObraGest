import { Payload } from './../../generated/prisma/internal/prismaNamespace';
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt';

import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { loginDTO, registerDTO } from './dtos/auth.dtos';
import { jwtConstant } from './constant';

@Injectable()
export class AuthService {
    constructor(private prisma:PrismaService,private jwtservice:JwtService){}

    async registerUser(data:registerDTO){
        const alreadyExists = await this.prisma.user.findUnique({
            where:{
                email:data.email
            }
        })
        if(alreadyExists) throw new BadRequestException("User already exists")

        const hashedPassword = await bcrypt.hash(data.password,10)
        const user = await this.prisma.user.create({
        data:{
            ...data,
            password:hashedPassword
        }
    })
    return {
        id:user.id,
        name:user.name,
        email:user.email,
    }
    }

    async loginUser(data:loginDTO){
         const user = await this.prisma.user.findUnique({
            where:{
                email:data.email
            },
            include:{memberShips:{select:{companyId:true}}}
        })
        if(!user) throw new BadRequestException("User not found")
            const passwordMatch = await bcrypt.compare(data.password, user.password)
            if(!passwordMatch) throw new BadRequestException()
      const companyCount = user.memberShips.length;
        // 🔹 caso 0 empresas
        
        if (companyCount === 0) {
            const payload = {
                sub: user.id,
                email: user.email,
                companyId: null
            };

            const accessToken = await this.jwtservice.signAsync(payload);
            const refreshToken = await this.jwtservice.signAsync(payload, {
                expiresIn: "7d"
            });

            return { accessToken, refreshToken };
        }
        else if(companyCount === 1) { // 🔹 caso 1 empresa
            const companyId = user.memberShips[0].companyId;
            const payload = {
                sub: user.id,
                email: user.email,
                companyId
            };
            const accessToken = await this.jwtservice.signAsync(payload);
            const refreshToken = await this.jwtservice.signAsync(payload, {
                expiresIn: "7d"
            });

            return { accessToken, refreshToken };
        }else{ // 🔹 caso múltiplas empresas
            const payload = {
                sub: user.id,
                email: user.email,
                companyId: null // força seleção
            };

            const accessToken = await this.jwtservice.signAsync(payload);

            return {
                accessToken,
                requiresCompanySelection: true,
                companies: user.memberShips.map(m => m.companyId)
            };
        }
            
    }

async refreshToken(refresh:string){
try {
    const Payload = await this.jwtservice.verifyAsync(refresh,{
        secret:jwtConstant.secret
    })
    const user = await this.prisma.user.findUnique({
        where:{id:Payload.id}
    })
    if(!user || !user.refreshToken) throw new ForbiddenException()

    const tokenMatch = await bcrypt.compare(refresh,user.refreshToken)
    if(!tokenMatch) throw new ForbiddenException()

    const newAccessToken = await this.jwtservice.signAsync(
        {
        id:user.id,
        email:user.email
    },
    {
        expiresIn:"2m"
    }
)
    const newRefreshToken = await this.jwtservice.signAsync({
        id:user.id,
        email:user.email
    },{
        expiresIn:"7d"
    })
    const hashed = await bcrypt.hash(newRefreshToken,10)
    await this.prisma.user.update({
        where:{id:user.id},
        data:{refreshToken:hashed}
    })
    return {
        accessToken:newAccessToken,
        refreshToken:newRefreshToken
    }
} catch {
     throw new ForbiddenException()
}
}

}
