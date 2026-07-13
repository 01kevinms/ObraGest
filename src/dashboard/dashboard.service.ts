import { PrismaService } from '@/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { DashboardStatsService } from './services/dashboardStats.service';
import { DashboardChartsService } from './services/dashboardCharts.service';

@Injectable()
export class DashboardService {
 constructor(
    private readonly statsService: DashboardStatsService,
    private readonly chartsService: DashboardChartsService,
    // private readonly stockService: DashboardStockService,
    // private readonly requestService: DashboardRequestService,
    // private readonly activityService: DashboardActivityService,
 ){}
    async dashboardAll(companyId:string){
        const [stats,charts,
            // stock,activities
        ] = await Promise.all([
            this.statsService.getStats(companyId),
            this.chartsService.getCharts(companyId)
        ])
        return{
           stats,
           charts,
        //    stock,
        //    activities
        }
    }
}
