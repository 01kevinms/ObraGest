import 'dotenv/config';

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

@Module({
  imports: [AuthModule],
  controllers: [ AuthController, UserController, CompanyController, RequestController, ItemController, ActivityController],
  providers: [AuthService,PrismaService, UserService, CompanyService, RequestService, ItemService, ActivityService],
})
export class AppModule {}
