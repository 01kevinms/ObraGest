import { GqlExecutionContext, Query, Resolver } from '@nestjs/graphql';
import { DashboardService } from './dashboard.service';
import { Dashboard } from './dtos/dashbdto';
import { createParamDecorator, ExecutionContext, UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '@/auth/auth.guard';



export const CurrentUser = createParamDecorator((_,context:ExecutionContext)=>{
    const ctx = GqlExecutionContext.create(context)
    return ctx.getContext().req.user
})

@Resolver()
@UseGuards(GqlAuthGuard)
export class DashboardResolver {
    constructor(private dashboardService: DashboardService){}
    
    @Query(()=> Dashboard)
    async dashboard(@CurrentUser() context:any){
      return  this.dashboardService.dashboardAll(context.companyId)
    }
}
