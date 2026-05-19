import { IsNotEmpty, IsNumber, IsString } from "class-validator"

export class RequestDTO {
    @IsString()
    codigo!:string

    @IsString()
    @IsNotEmpty()
    material!:string

    @IsNotEmpty()
    @IsNumber()
    quantity!:number

    @IsString()
    description!:string

    @IsString()
    @IsNotEmpty()
    unit!:string
    
}