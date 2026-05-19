import { Body, Controller, Delete, Post, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { loginDTO, registerDTO } from './dtos/auth.dtos';


@Controller('auth')
export class AuthController {
    constructor(private service:AuthService){}


@Post('loginUser')
async LoginUser(@Body() data:loginDTO){
    return this.service.loginUser(data)
}

@Post('registerUser')
async RegisterUser(@Body() data:registerDTO){
    return this.service.registerUser(data)
}

@Post('refreshToken')
async refreshToken(@Body() data:{refreshToken:string}){
    return this.service.refreshToken(data.refreshToken)
}

}
