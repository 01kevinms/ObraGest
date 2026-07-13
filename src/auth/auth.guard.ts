import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jwtConstant } from './constant';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtservice: JwtService) {}

  protected getRequest(context: ExecutionContext) {
    return context.switchToHttp().getRequest();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = this.getRequest(context);

    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Unauthorized');
    }

    try {
      const payload = await this.jwtservice.verifyAsync(token, {
        secret: jwtConstant.secret,
      });

      request.user = payload;
    } catch {
      throw new UnauthorizedException('Unauthorized');
    }

    return true;
  }

  private extractTokenFromHeader(request: Request) {
    const [type,token]=request.headers['authorization']?.split(' ') ?? [];

    return type === 'Bearer' ? token : undefined;
  }
}

@Injectable()
export class GqlAuthGuard extends AuthGuard{
    constructor(jwtservice: JwtService){
        super(jwtservice)
    }

    getRequest(context:ExecutionContext){
        const ctx = GqlExecutionContext.create(context)
        return ctx.getContext().req
    }
}
