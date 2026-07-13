import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RequestDTO } from './dtos/dto';
import { Role, RequestStatus, Prisma } from '@prisma/client';
import { ActivityService } from '@/activity/activity.service';

@Injectable()
export class RequestService {
    constructor(private prisma:PrismaService,readonly activityService:ActivityService){}


    async findALL(status?:string,period?:string,search?:string,startDate?:string,endDate?:string){
        const where: Prisma.RequestStockWhereInput={}
        if(status){
            where.status = status as any
        }
        if(startDate && endDate){
            const start = new Date(startDate)
        start.setHours(0,0,0,0)
        const end = new Date(endDate)
        end.setHours(23,59,59,999)
            where.createdAt={
                gte: start,
                lte: end
            }
        }
        if(search){
            where.requestItems={
                some:{
                    item:{
                        name:{contains:search,
                            mode:'insensitive'}
                    }
                }
            }
        }
        if(period){
            const today = new Date()
            switch (period) {
                case "today":
                    where.createdAt = {
                        gte: new Date(today.setHours(0,0,0,0))
                    }
                    break;
                case "7days":
                    where.createdAt = {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                    }
                    break;
                case "30days":
                    where.createdAt = {
                        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                    }
                    break;
                case "thisMonth":
                    where.createdAt={
                        gte: new Date(today.getFullYear(), today.getMonth(), 1)
                    }
                     break;
            }
        }
        return this.prisma.requestStock.findMany({
            where,
            include:{
                requestItems:{select:{item:{select:{name:true,category:true,codigo:true,stockActual:true}},quantity:true,description:true}},
                requester:{select:{name:true}},
                company:{select:{locations:true}}
            },
        })
     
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
            const requestItems:{itemId:string;quantity:number;description:string}[] = []
                       
            const items = await prisma.item.findMany({
                where:{codigo:{
                        in:data.items.map(i=> i.codigo)}},
                include:{stock:true}
            })
            if(!items) throw new NotFoundException('this item dont exist in stock')
                const itemMap = new Map(items.map(i=> [i.codigo,i]))

        for (const material of data.items) {
               const item = itemMap.get(material.codigo)
                if(!item) throw new NotFoundException('this item dont exist in stock')

            const totalStock = item.stock.reduce<Partial<Record< 'IN' | 'OUT',number >>>((acc,value)=>{
                acc[value.type]=(acc[value.type] || 0) + value.quantity;
                return acc
            },{})
             const saldo = (totalStock.IN || 0) - (totalStock.OUT || 0)

            if(material.quantity > saldo)throw new BadRequestException('insufficient stock')
             requestItems.push({
            itemId:item.id,
            quantity:material.quantity,
            description:material.description
    })
               
        }
         const request = await prisma.requestStock.create({
                    data: {
                        description:data.description,
                        companyId,
                        status,
                        requesterId:userId,
                        approverId:approverRole ? userId : undefined,
                        requestItems:{
                            create: requestItems
                        }
                },
                include:{requestItems:true}
                })
                if(status == RequestStatus.APPROVED){
                   await prisma.stock.createMany({
                       data: request.requestItems.map(stock=>({
                        quantity: stock.quantity,
                        companyId,
                        origin: "REQUEST",
                        type: "OUT",
                        itemId:stock.itemId,
                        userId,
                        referenceId:request.id
                       }))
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
            where:{id:requestId,status:'PENDING'},
            include:{requestItems:true}
        })
        if(!pendingRequest) throw new NotFoundException('request not found')

        const items = await prisma.item.findMany({
            where:{id: { in: pendingRequest.requestItems.map(item=>item.itemId) } },
            include:{stock:{select:{quantity:true,type:true}}}
        })
        if(!items) throw new BadRequestException('material not found')

            for (const requestItem of pendingRequest.requestItems) {
                const item = items.find(i=>i.id == requestItem.id)
                 const stockTotal = item?.stock.reduce<Partial<Record<'IN' | 'OUT',number>>>((acc,value)=>{
            acc[value.type]=(acc[value.type] || 0) + value.quantity;
            return acc
        },{})
        const saldo =  (stockTotal?.IN || 0) - (stockTotal?.OUT || 0);
        if(requestItem.quantity > saldo || saldo == 0)throw new BadRequestException('quantity of stock is low')

            const request=  await prisma.requestStock.update({
                  where:{id:requestId},
                  data:{
                      status:'APPROVED',
                      approverId
                  }
              })
            const stock =  await prisma.stock.create({
                      data:{
                          quantity:requestItem.quantity,
                          origin:'REQUEST',
                          type:'OUT',
                          companyId,
                          userId:approverId,
                          itemId:requestItem.itemId,
                          referenceId:requestItem.id
      
                      }
                  })
                    await this.activityService.createActivity(prisma,{
                      type:'REQUEST_APPROVED',
                  companyId,
                  referenceId:request.id,
                  requestId:request.id,
                  userId:approverId,
                  stockId:stock.id,
                  referenceType:'REQUEST',
                  metadata:{
                      title:request.description              
                  },
                  itemId:items
                    })
            }
       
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
