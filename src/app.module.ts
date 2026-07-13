import 'dotenv/config';

import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { AuthModule } from './auth/auth.module';
import { PrismaService } from './prisma/prisma.service';
import { UserService } from './user/user.service';
import { UserController } from './user/user.controller';
import { CompanyService } from './company/company.service';
import { CompanyController } from './company/company.controller';
import { RequestService } from './request/request.service';
import { RequestController } from './request/request.controller';
import { ItemService } from './item/item.service';
import { ItemController } from './item/item.controller';
import { ActivityService } from './activity/activity.service';
import { ActivityController } from './activity/activity.controller';
import { DashboardService } from './dashboard/dashboard.service';
import { DashboardResolver } from './dashboard/dashboard.resolver';
import { DashboardModule } from './dashboard/dashboard.module';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'node:path';
import { DashboardStatsService } from './dashboard/services/dashboardStats.service';
import { DashboardChartsService } from './dashboard/services/dashboardCharts.service';

@Module({
  imports: [AuthModule, DashboardModule, GraphQLModule.forRoot<ApolloDriverConfig>({
    driver: ApolloDriver,
    autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
    introspection: true,
    context:({req})=> ({req})
  })],
  controllers: [ AuthController, UserController, CompanyController, RequestController, ItemController, ActivityController],
  providers: [AuthService,PrismaService, UserService, CompanyService, RequestService, ItemService, ActivityService, DashboardService, DashboardResolver, DashboardChartsService,
          DashboardStatsService,],
})
export class AppModule {}
