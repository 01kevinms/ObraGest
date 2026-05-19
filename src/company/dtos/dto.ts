import { Role } from "@prisma/client"
import { IsNotEmpty, IsString } from "class-validator"

export class CompanyDTO{
    @IsString()
    name!:string

    @IsString()
    description!:string

    @IsString()
    cnpj!:string

    @IsString()
    avatar!:string
}

export class addMemberdDTO {
    @IsString()
    @IsNotEmpty()
    email!:string

    @IsString()
    role!:Role
}

export class updateMemberDTO{
    @IsString()
    @IsNotEmpty()
    id!:string

    @IsString()
    role!:Role
}