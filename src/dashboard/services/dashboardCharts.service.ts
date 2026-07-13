import { PrismaService } from "@/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

@Injectable()
export class DashboardChartsService{
    constructor(private prisma:PrismaService){}

    async getCharts(companyId:string){
        const [
            requestMovements,
            topConsumedItems,
            requestRecents
        ]= await Promise.all([
            this.getRequestMovements(companyId),
            this.getTopConsumed(companyId),
            this.getRequestRecents(companyId)
        ])
        return{
            requestMovements,
            topConsumedItems,
            requestRecents
        }
    }
    private async getRequestMovements(companyId:string){
        const movements = await this.prisma.stock.findMany({
            where:{companyId},
            select:{
                createdAt:true,
                quantity:true,
                type:true
            }
        })
        const months = {}

        movements.forEach(movement => {
            const month = movement.createdAt.toLocaleDateString("pt-br",{
                month:"short"
            })
            if(!months[month]){
                months[month]={
                    month,
                    input:0,
                    output:0
                }
            }
            if(movement.type === "IN"){
                months[month].input += movement.quantity
            }
            if(movement.type === "OUT"){
                months[month].output += movement.quantity
            }
        });
        return Object.values(months)
    }
    private async getTopConsumed(companyId:string){
        const items = await this.prisma.stock.groupBy({
            by:[ 'itemId' ],
            where:{
                companyId,
                type:'OUT'
            },
            _sum:{
                quantity:true
            },
            orderBy:{
                _sum:{
                    quantity:'desc'
                }
            },
            take:5
        })
        const itemIds = items.map(item=>item.itemId)
        const itemInfo=await this.prisma.item.findMany({
            where:{id:{in:itemIds}},
            select:{
                name:true,
                codigo:true,
                id:true
            }
        })
        return items.map(stock=>{
            const item = itemInfo.find(i=>i.id === stock.itemId )

            return {
                name:item?.name,
                codigo:item?.codigo,
                quantity:stock._sum.quantity ?? 0
            }
        })
    }
    private async getRequestRecents(companyId:string){
        const requests = await this.prisma.requestStock.findMany({
            where:{companyId},
            orderBy:{
                createdAt:'desc'
            },
            take:5,
            select:{
                status:true,
                description:true,
                id:true,
               requestItems:{select:{item:true}}
            }
        })

        return requests.map(request=>{
            const item = requests.find(it => it.id === request.id)

            return {
                name:item?.requestItems[0].item.name,
                description:item?.description,
                status:item?.status
            }
        })
       
    }
}
