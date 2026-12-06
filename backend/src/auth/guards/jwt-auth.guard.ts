import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  override handleRequest<TUser>(err: unknown, user: TUser, _info: unknown, _context: ExecutionContext): TUser {
    if (err instanceof Error) throw err;
    if (!user) throw new UnauthorizedException('Authentication required');
    return user;
  }
}
