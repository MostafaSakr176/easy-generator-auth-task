import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { readEnv } from '../config/environment';
import { UsersModule } from '../users/users.module';
import { JWT_ISSUER } from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ session: false }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const env = readEnv(config);
        const signOptions: JwtSignOptions = {
          algorithm: 'HS256',
          issuer: JWT_ISSUER,
          expiresIn: env.jwtExpiresIn as JwtSignOptions['expiresIn'],
        };
        return { secret: env.jwtSecret, signOptions };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
