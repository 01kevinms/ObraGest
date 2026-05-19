
import { IsBoolean, IsString } from "class-validator"

import { StockMovementType, StockMovementSource, ItemCategory } from "@prisma/client"

export class ItemDTO{
    @IsString()
    name!:string

    @IsBoolean()
    status!:boolean

    @IsString()
    variant!:string

    @IsString()
    codigo!:string

    @IsString()
    unit!:string

    @IsString()
    category!:ItemCategory

    stock!: Stock[]
}

interface Stock{
 quantity:number
 type:StockMovementType
 origin: StockMovementSource
}
