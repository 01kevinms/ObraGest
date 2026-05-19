import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RequestDTO } from './dtos/dto';
import { Role, RequestStatus } from '@prisma/client';
import { ActivityService } from '@/activity/activity.service';

@Injectable()
export class RequestService {
    constructor(private prisma:PrismaService,readonly activityService:ActivityService){}


    async getAllRequests(){
        const requestall=await this.prisma.requestStock.findMany()
        const ss = await this.prisma.stock.findMany({})
        return {
            request:requestall,
            stock:ss
        }
    }

    async createRequest(data:RequestDTO,userId:string,companyId:string){
        return this.prisma.$transaction( async ( prisma )=>{
            const member = await prisma.companyMembers.findUnique({
                where:{
                    companyId_userId:{
                        companyId,
                        userId
                    },
                  
                },
                select:{
                    role:true,
                    id:true,
                    }
            })
            if(!member)throw new ForbiddenException('you are not a member of this company')

            const approverRole = member.role === Role.ADMIN || member.role === Role.APPROVER;
            const status = approverRole ? RequestStatus.APPROVED : RequestStatus.PENDING
    
            const item = await prisma.item.findUnique({
                where:{codigo:data.codigo},
                include:{stock:{select:{type:true,quantity:true}}}
            })
            if(!item) throw new NotFoundException('this item dont exist in stock')
            
            const totalStock = item.stock.reduce<Partial<Record< 'IN' | 'OUT',number >>>((acc,value)=>{
                acc[value.type]=(acc[value.type] || 0) + value.quantity;
                return acc
            },{})
             const saldo = (totalStock.IN || 0) - (totalStock.OUT || 0)

            if(data.quantity > saldo)throw new BadRequestException('insufficient stock')
                
            const request = prisma.requestStock.create({
                data:{
                    item:{connect:{id:item.id}},
                    quantity:data.quantity,
                    description:data.description,
                    status,
                    company:{connect:{id:companyId}},
                    
                    requester:{
                        connect:{
                            id:userId
                        }
                    },
                    approver: approverRole ? {
                    connect: { id: userId },
                } : undefined }
            })
             if(status == 'APPROVED'){
                await this.prisma.stock.create({
                    data:{
                       quantity:data.quantity,
                       origin:'REQUEST',
                       type:'OUT',
                       userId,
                       companyId,
                       itemId:  (await request).itemId,
                       referenceId:(await request).id,
                    }
                })
            }
            return request
        })
    }

    async approverRequest(companyId:string,requestId:string,approverId:string){
       return this.prisma.$transaction(async prisma=>{
          const isApprover = await prisma.companyMembers.findFirst({
            where:{
                companyId,
                userId:approverId,
                role:{in:['ADMIN','APPROVER']}
            },
        })
        if(!isApprover) throw new ForbiddenException('you dont have permission for this action')
        
        const pendingRequest = await prisma.requestStock.findFirst({
            where:{id:requestId,status:'PENDING'}
        })
        if(!pendingRequest) throw new NotFoundException('request not found')

        const item = await prisma.item.findUnique({
            where:{id:pendingRequest.itemId},
            include:{stock:{select:{quantity:true,type:true}}}
        })
        if(!item) throw new BadRequestException()

        const stockTotal = item?.stock.reduce<Partial<Record<'IN' | 'OUT',number>>>((acc,value)=>{
            acc[value.type]=(acc[value.type] || 0) + value.quantity;
            return acc
        },{})
        
        const saldo = (stockTotal?.IN || 0) - (stockTotal?.OUT || 0);
        if(pendingRequest.quantity > saldo || saldo == 0)throw new BadRequestException('quantity of stock is low')

      const request=  await prisma.requestStock.update({
            where:{id:requestId},
            data:{
                status:'APPROVED',
                approverId
            }
        })
      const stock =  await prisma.stock.create({
                data:{
                    quantity:pendingRequest.quantity,
                    origin:'REQUEST',
                    type:'OUT',
                    companyId,
                    userId:approverId,
                    itemId:pendingRequest.itemId,
                    referenceId:pendingRequest.id

                }
            })
              await this.activityService.createActivity(prisma,{
                type:'REQUEST_APPROVED',
            companyId,
            itemId:item.id,
            referenceId:request.id,
            requestId:request.id,
            userId:approverId,
            stockId:stock.id,
            referenceType:'REQUEST',
            metadata:{
                title:request.description              
            }
              })
        return {message:'request approved succesfully'}
       })
       
    }

    async rejectRequest(companyId:string,requestId:string,approverId:string){
        const isApprove = await this.prisma.companyMembers.findFirst({
            where:{
                companyId,
                userId:approverId,
                role:{in:['ADMIN','APPROVER']}
            }
        })
        if(!isApprove)throw new ForbiddenException()

        const request = await this.prisma.requestStock.findUnique({
            where:{
                id:requestId,
                status:'PENDING'
            }
        })
        if(!request)throw new NotFoundException()
        await this.prisma.requestStock.update({
            where:{id:requestId},
            data:{
                status:'REJECTED',
                approverId:approverId
            }
        })
        return {message:'request rejected succesfully'}

    }

    async notStockRequest(companyId:string,requestId:string,approverId:string){
        const isApprover = await this.prisma.companyMembers.findFirst({
            where:{
                companyId,
                userId:approverId,
                role:{in:['ADMIN','STOCK']}
            }
        })
        if(!isApprover)throw new ForbiddenException('u dont hav permission for this action')

        const request=await this.prisma.requestStock.findUnique({
            where:{
                id:requestId,
                status:'APPROVED'
            }
        })
        if(!request)throw new NotFoundException('request not found')
        
        await this.prisma.requestStock.update({
            where:{id:requestId},
            data:{
                status:'REJECTED',
                rejectionReason:'OUT_OF_STOCK',
                approver:{connect:{id:isApprover.userId}}
            }
        })
        return{message:'request item not stock'}
    }

    async deleteRequest(requestId:string){
        await this.prisma.requestStock.delete({
            where:{id:requestId}
        })
       
        return {message:'deleted'}
    }
}
