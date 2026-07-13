import { PrismaService } from "@/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

@Injectable()
export class DashboardStatsService{
    constructor(private prisma:PrismaService){}

    async getStats(companyId:string){
        const[ 
      totalItems,
      pendingRequests,
      approvedToday,
      lowStockItems,
      ]=await Promise.all([
            this.prisma.item.count({
                where:{companyId}
            }),
            this.prisma.requestStock.count({
                where:{companyId,status:"PENDING"}
            }),
            this.prisma.requestStock.count({
                where:{companyId, status:"APPROVED",createdAt:{gte:this.startOfDate()}}
            }),
            this.getLowStock(companyId),
        ])
        return{
            totalItems,
            pendingRequests,
            approvedToday,
            lowStockItems,
            
        }
    }
    private async getLowStock(companyId:string){
        const items = await this.prisma.item.findMany({
            where:{companyId},
            include:{stock:true}
        })
        return items.filter(item=>{
            const quantity = item.stock.reduce((acc,value)=>
                acc + value.quantity,0
            )
            return quantity <=10
        }).length
    }

    private startOfDate(){
        const date = new Date()
        date.setHours(
            0,0,0,0
        )
        return date
    }
}


