import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => {
          return req?.cookies?.['secop_token'];
        },
        
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('app.jwtSecret') || 'contraseñasupersegura',
    });
  }

  async validate(payload: any) {
    // payload viene del sign en el AuthService
    return { userId: payload.sub, email: payload.email };
  }
}
