import { IsArray, IsNotEmpty, IsNumber, IsString } from "class-validator"

export class RequestDTO {
      @IsString()
        description!:string
        
    @IsArray()
    items!: RequestDataDTO[]
    
}

export class RequestDataDTO{
      @IsString()
        codigo!:string
        
        @IsString()
        @IsNotEmpty()
        material!:string
        
        @IsNotEmpty()
        @IsNumber()
        quantity!:number
        
        @IsString()
        @IsNotEmpty()
        unit!:string

           @IsString()
        description!:string
}