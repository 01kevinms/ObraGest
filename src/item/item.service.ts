import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { ItemDTO, StockItem } from './types/dto';
import { ItemCategory, StockMovementSource, StockMovementType } from '@prisma/client';
import { generateSKU } from './types/generateSKU';

@Injectable()
export class ItemService {
    constructor(private prisma:PrismaService){}


async getItems(companyId: string,q?:string) {
  const items = await this.prisma.$queryRaw<
 StockItem[]
>`
  SELECT
    i.id,
    i.name,
    i.codigo,
    i.category,
    i.unit,
    i.variant,
    i.status,
    COALESCE(
      SUM(
        CASE
          WHEN s.type = 'IN' THEN s.quantity
          ELSE -s.quantity
        END
      ),
      0
    )::integer AS "stockActual"
  FROM "Item" i
  LEFT JOIN "Stock" s
    ON i.id = s."itemId"
   AND s."companyId" = ${companyId}
   WHERE (
  i.name ILIKE ${`%${q}%`}
  OR i.codigo ILIKE ${`%${q}%`}
)
  GROUP BY
    i.id,
    i.name,
    i.codigo,
    i.category,
    i.unit,
    i.variant,
    i.status
  ORDER BY i.name;
`;

  return {
    items,
  };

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
        }
    })
    await this.prisma.stock.create({
        data:{
            origin:StockMovementSource.PURCHASE,
            quantity:data.stock.quantity,
            type:StockMovementType.IN,
            item:{connect:{id:item.id}},
            user:{connect:{id:userId}},
            company:{connect:{id:companyId}}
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

       
    return itemUpdated
}

async deleteItems(itemId:string){
await this.prisma.item.delete({
    where:{id:itemId}
})
return {message:'item deleted succesfully'}
}
}
