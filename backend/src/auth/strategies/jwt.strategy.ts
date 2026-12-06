import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { readEnv } from '../../config/environment';
import { PublicUser } from '../../users/user.types';
import { UsersService } from '../../users/users.service';
import { JWT_ISSUER } from '../auth.constants';

interface JwtPayload {
  sub?: string;
  email?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly users: UsersService,
  ) {
    const env = readEnv(config);
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: env.jwtSecret,
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
    });
  }

  async validate(payload: JwtPayload): Promise<PublicUser> {
    if (!payload.sub) throw new UnauthorizedException('Authentication required');
    const user = await this.users.findById(payload.sub);
    if (!user) throw new UnauthorizedException('Authentication required');
    return user;
  }
}
