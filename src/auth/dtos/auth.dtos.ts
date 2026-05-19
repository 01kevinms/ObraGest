import { IsEmail, IsLowercase, IsNotEmpty, IsString } from "class-validator"


export class registerDTO {
    @IsString()
    name!:string;

    @IsEmail()
    @IsNotEmpty()
    @IsLowercase()
    email!:string;

    @IsString()
    @IsNotEmpty()
    password!:string;

}

export class loginDTO{
    @IsEmail()
    @IsNotEmpty()
    email!:string;

     @IsString()
    @IsNotEmpty()
    password!:string;

}