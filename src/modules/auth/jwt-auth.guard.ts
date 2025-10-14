import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    getRequest(context: ExecutionContext) {
    const ctx = context.switchToHttp();
    const req = ctx.getRequest<Request>();
    
    const token = req.cookies?.secop_token;
    if (token) {
      // Passport espera token en header Authorization, se lo ponemos manual
      req.headers['authorization'] = `Bearer ${token}`;
    }
    return req;
}
}
