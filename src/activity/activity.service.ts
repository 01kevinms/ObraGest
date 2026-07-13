import { PrismaService } from '@/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ActivityService {
    constructor(private prisma:PrismaService) {}

    async getNotifcation(){
        return this.prisma.notification.findMany({})
    }

  async createActivity(prisma,{
  type,
  metadata,
  companyId,
  itemId,
  requestId,
  stockId,
  userId,
  referenceId,
  referenceType,
}) {
  const activity = await prisma.activity.create({
    data: {
      type,
      metadata,
      companyId,
      userId,
      itemId,
      requestId,
      stockId,
      referenceId,
      referenceType
    }
  });

  const notificationMap = {
    REQUEST_APPROVED: (metadata) => ({
      message: `Pedido aprovado: ${metadata?.title ?? ''}`,
      level: 'INFO'
    }),

    REQUEST_REJECTED: (metadata) => ({
      message: `Pedido rejeitado: ${metadata?.title ?? ''}`,
      level: 'WARNING'
    }),

    LOW_STOCK: (metadata) => ({
      message: `Estoque baixo: ${metadata?.itemName ?? ''}`,
      level: 'WARNING'
    }),

    OUT_OF_STOCK: (metadata) => ({
      message: `Sem estoque: ${metadata?.itemName ?? ''}`,
      level: 'CRITICAL'
    })
  };

  const handler = notificationMap[type];

  if (handler) {
    const notif = handler(metadata || {});

    await prisma.notification.create({
      data: {
        message: notif.message,
        level: notif.level,
        companyId,
        activityId: activity.id,
        userId,
        type
      }
    });
  }

  return activity;
  }

  async alertStock(companyId:string){
    const outputs = await this.prisma.stock.findMany({
      where:{companyId},
      include:{item:{select:{name:true}}}
    })
    
    
    function lastDaysSafe(date,days){
      const now = new Date()
      const pastUTC = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days)
      return date.filter(item => item.type && new Date(item.createdAt) >= pastUTC )
      
    }
    
   const filtered = lastDaysSafe(outputs,7)
    const out = filtered.reduce((acc,value)=>{
      const item = value.item.name
      if(value.type !== 'OUT') return acc;
      if(!acc[item])acc[item]={totalOut:0, averageDaily:0}
      acc[item].totalOut += value.quantity
      return acc
    },{} as Record<string, {totalOut:number,averageDaily:number}>)
    
    Object.entries(out).forEach(([item, value]:[string,any]) => {
      out[item].averageDaily = value.totalOut / 7
    })
   
    
    const stockActual = outputs.reduce((acc,value)=>{
      const item = value.item.name
      if(!acc[item])acc[item]={stockActual:0}
      acc[item].stockActual += value.type === 'IN' ? value.quantity : -value.quantity
      return acc
    },{})


  const finalData = Object.entries(out).reduce((acc, [item, values]:[string,any]) => {
  const stock = stockActual[item]?.stockActual || 0;
    const averageDaily = values.averageDaily;
    const daysRemaining = averageDaily > 0 ? stock /  averageDaily : null;
    acc[item]={
      stockActual:stock,
      totalOut:values.totalOut,
      averageDaily,
      daysRemaining
    }
    return acc
   },{}as Record<string, {stockActual:number,totalOut:number,averageDaily:number,daysRemaining:number | null}>) 
    return finalData
  }


}
