import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { ItemDTO } from './types/dto';
import { StockMovementSource } from '@prisma/client';
import { generateSKU } from './types/generateSKU';

@Injectable()
export class ItemService {
    constructor(private prisma:PrismaService){}


async getItems(){
return this.prisma.item.findMany({
    include:{
        stock:true
    }
})
}

async createItems(data:ItemDTO,userId:string,companyId:string){
    const user = await this.prisma.companyMembers.findFirst({
        where:{companyId,userId, role:{in:['STOCK','ADMIN']}},
    })
    if(!user) throw new ForbiddenException('you dont have permission for this action')
       
        const codeSKU=generateSKU(data.name,data.variant,data.category)
        const existItem = await this.prisma.item.findUnique({
            where:{codigo:codeSKU}
        })
        if(existItem)throw new BadRequestException('this item already exist')
    
    const item = await this.prisma.item.create({
        data:{
            category:data.category,
            name:data.name,
            status:data.status,
            variant:data.variant,
            unit:data.unit,
            codigo:codeSKU,
            company:{connect:{id:companyId}},
            stock:{
                create: data.stock.map(stock=>({
                    origin:StockMovementSource.PURCHASE,
                    quantity:stock.quantity,
                    type:'IN',
                    user:{connect:{id:userId}},
                    company:{connect:{id:companyId}}
                    
                }
                ))
            },
        }
    })
    return item
}

async updateItems(itemId:string,data:ItemDTO,userId:string,companyId:string){
    const user = await this.prisma.companyMembers.findFirst({
        where:{
            companyId,
            userId,
            role:{in:['STOCK','ADMIN']}
        }
    })
    if(!user) throw new ForbiddenException('you dont have permission for this action')

        const item = await this.prisma.item.findUnique({
            where:{ id: itemId }
        })
        if(!item) throw new BadRequestException('item not found')

    const itemUpdated =  await this.prisma.item.update({
                where:{id:item.id},
                data:{
                    category:data.category,
                    name:data.name,
                    status:data.status,
                    variant:data.variant,
                    unit:data.unit,
                }
            })

        if(data.stock){
            await this.prisma.stock.create({
                data:{
                    origin:data.stock[0].origin,
                    quantity:data.stock[0].quantity,
                    type:data.stock[0].type,
                    userId,
                    companyId,
                    itemId
                }
            })
        }
    return itemUpdated
}

async deleteItems(itemId:string){
await this.prisma.item.delete({
    where:{id:itemId}
})
return {message:'item deleted succesfully'}
}
}
