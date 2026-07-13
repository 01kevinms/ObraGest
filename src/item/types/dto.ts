
import {  IsBoolean, IsNumber, IsObject, IsString } from "class-validator"

import {ItemCategory } from "@prisma/client"

class stockDto{
    @IsNumber()
    quantity!:number
}
export class ItemDTO{
    @IsString()
    name!:string

    @IsBoolean()
    status!:boolean

    @IsString()
    variant!:string

    @IsString()
    unit!: string

    @IsString()
    category!:ItemCategory

    @IsObject()
    stock!: stockDto
}

export interface StockItem {
  id: string;
  name: string;
  codigo: string;
  category: ItemCategory;
  unit: string;
  status: boolean;
  stockActual: number;
}