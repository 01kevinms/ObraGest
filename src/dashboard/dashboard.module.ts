import { Module } from '@nestjs/common';
import { DashboardResolver } from './dashboard.resolver';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '@/prisma/prisma.service';
import { DashboardChartsService } from './services/dashboardCharts.service';
import { DashboardStatsService } from './services/dashboardStats.service';

@Module({
    providers:[
        DashboardResolver,
        DashboardService,
        DashboardChartsService,
        DashboardStatsService,
        PrismaService
    ]
})
export class DashboardModule {}
