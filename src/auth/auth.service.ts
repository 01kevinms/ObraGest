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
        const companyCount = user.memberShips.length
      if(companyCount === 0){
 const payload = {
                sub: user.id,
                email: user.email,
                companyId:null
            };
              const accessToken = await this.jwtservice.signAsync(payload);
            const refreshToken = await this.jwtservice.signAsync(payload,{
                secret:jwtConstant.secret,
                expiresIn:"7d"
            });

            const hashed = await bcrypt.hash(refreshToken,10)
            await this.prisma.user.update({
                where:{ id:user.id},
                data:{ refreshToken:hashed}
            })

            return {
                accessToken,
                refreshToken
            }; 
    }
    if (companyCount === 1) {
          const companyId = user.memberShips[0].companyId
       const payload = {
                sub: user.id,
                email: user.email,
                companyId:companyId
            };
              const accessToken = await this.jwtservice.signAsync(payload);
            const refreshToken = await this.jwtservice.signAsync(payload,{
                secret:jwtConstant.secret,
                expiresIn:"7d"
            });

            const hashed = await bcrypt.hash(refreshToken,10)
            await this.prisma.user.update({
                where:{ id:user.id},
                data:{ refreshToken:hashed}
            })

            return {
                accessToken,
                refreshToken
            }; 
    } else {
   
       const payload = {
                sub: user.id,
                email: user.email,
                companyId:null
            };

            const accessToken = await this.jwtservice.signAsync(payload);
            const refreshToken = await this.jwtservice.signAsync(payload,{
                secret:jwtConstant.secret,
                expiresIn:"7d"
            });

            const hashed = await bcrypt.hash(refreshToken,10)
            await this.prisma.user.update({
                where:{ id:user.id},
                data:{ refreshToken:hashed}
            })

            return {
                accessToken,
                refreshToken,
                requiresCompanySelection: true,
                companies: user.memberShips.map(m=>m.companyId)
            }; 
          
    }
            
    }

    async refreshToken(refresh:string){
    try {
    const PayloadVerify = await this.jwtservice.verifyAsync(refresh,{
        secret:jwtConstant.secret
    })

    const user = await this.prisma.user.findUnique({
        where:{id:PayloadVerify.sub},
        include:{memberShips:{select:{companyId:true}}}
    })
    if(!user || !user.refreshToken) throw new ForbiddenException()

    const tokenMatch = await bcrypt.compare(refresh,user.refreshToken)
    if(!tokenMatch) throw new ForbiddenException()
        const companyId = user.memberShips[0].companyId
const payload = {
    sub: user.id,
    email: user.email,
    name:user.name,
    companyId
}
    const newAccessToken = await this.jwtservice.signAsync(payload)
    const newRefreshToken = await this.jwtservice.signAsync(payload,{
        secret:jwtConstant.secret,
        expiresIn:"7d"

    }
    )
    const hashed = await bcrypt.hash(newRefreshToken,10)
    await this.prisma.user.update({
        where:{id:user.id},
        data:{refreshToken:hashed}
    })

    return {
        accessToken:newAccessToken,
        refreshToken:newRefreshToken
    }
    } catch (error){
    console.log("Refresh error:", error)
        throw new ForbiddenException()
    }
    }

}
