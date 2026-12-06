import { ConflictException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { readEnv } from '../config/environment';
import { PublicUser, UserWithSecret } from '../users/user.types';
import { UsersService } from '../users/users.service';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

const INVALID_CREDENTIALS = 'Invalid email or password';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly rounds: number;
  // Compared when no account exists so response time does not reveal that.
  private readonly dummyHash: string;

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    this.rounds = readEnv(config).bcryptRounds;
    this.dummyHash = bcrypt.hashSync('timing-safe-placeholder', this.rounds);
  }

  async signUp(dto: SignUpDto): Promise<AuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const name = dto.name.trim();

    if (await this.users.existsByEmail(email)) {
      this.logger.warn(`Rejected duplicate sign-up for ${email}`);
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.rounds);
    let user: PublicUser;
    try {
      user = await this.users.create({ email, name, passwordHash });
    } catch (error) {
      if (error instanceof ConflictException) {
        this.logger.warn(`Rejected duplicate sign-up for ${email}`);
      }
      throw error;
    }

    this.logger.log(`Created account ${user.id}`);
    return this.buildResponse(user);
  }

  async signIn(dto: SignInDto): Promise<AuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.users.findByEmail(email);
    const passwordHash = user?.passwordHash || this.dummyHash;
    const matches = await bcrypt.compare(dto.password, passwordHash);

    if (!user || !matches) {
      this.logger.warn(`Rejected sign-in for ${email}`);
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    this.logger.log(`Signed in account ${user.id}`);
    return this.buildResponse(user);
  }

  private async buildResponse(user: PublicUser | UserWithSecret): Promise<AuthResponse> {
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return {
      accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    };
  }
}
