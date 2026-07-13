import { Field, ObjectType, Int, Float } from "@nestjs/graphql";


@ObjectType()
export class DashboardStats {

    @Field(() => Int)
    totalItems!: number;


    @Field(() => Float)
    stockValue!: number;


    @Field(() => Int)
    pendingRequests!: number;


    @Field(() => Int)
    approvedToday!: number;


    @Field(() => Int)
    lowStock!: number;
}
@ObjectType()
export class RequestMovementChart {

  @Field()
  month!: string;

  @Field()
  input!: number;

  @Field()
  output!: number;

}

@ObjectType()
export class TopConsumedItems{
  @Field()
  name!:string

  @Field()
  quantity!:number

  @Field()
  codigo!:string
}

@ObjectType()
export class RequestRecents{
  @Field()
  name!:string

  @Field()
  description!:string

  @Field()
  status!:string
}

@ObjectType()
class DashboardCharts {

    @Field(()=>[RequestMovementChart])
    requestMovements!: RequestMovementChart[];

    @Field(()=>[TopConsumedItems])
    topConsumedItems!: TopConsumedItems[]

    @Field(()=> [RequestRecents])
    requestRecents!: RequestRecents[]
}

export interface jwtPayload{
    name:string
    email:string
    companyId:string
}

@ObjectType()
export class Dashboard {


  @Field(() => DashboardStats)
  stats!: DashboardStats;


  @Field(() => DashboardCharts)
  charts!: DashboardCharts;

}