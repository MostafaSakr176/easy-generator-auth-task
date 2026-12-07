import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

function configFrom(values: Record<string, string>): ConfigService {
  return { get: (key: string) => values[key] } as ConfigService;
}

const env = {
  NODE_ENV: 'test',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/notes_app',
  JWT_SECRET: 'test-secret-must-be-at-least-32-characters',
  JWT_EXPIRES_IN: '1h',
  BCRYPT_ROUNDS: '4',
  PORT: '3000',
  CORS_ORIGIN: 'http://localhost:5173',
};

describe('AuthService', () => {
  const users = {
    existsByEmail: jest.fn(),
    create: jest.fn(),
    findByEmail: jest.fn(),
    findById: jest.fn(),
  };
  const jwt = { signAsync: jest.fn() };
  let service: AuthService;

  beforeEach(() => {
    jwt.signAsync.mockResolvedValue('signed.token.value');
    users.existsByEmail.mockResolvedValue(false);
    users.findByEmail.mockResolvedValue(null);
    service = new AuthService(
      users as unknown as UsersService,
      jwt as unknown as JwtService,
      configFrom(env),
    );
  });

  it('stores a hash and returns a token without the password', async () => {
    users.create.mockImplementation(async (input: { email: string; name: string; passwordHash: string }) => ({
      id: 'user-id',
      email: input.email,
      name: input.name,
    }));

    const result = await service.signUp({
      email: '  Ada@Example.com ',
      name: '  Ada ',
      password: 'Password1!',
    });

    expect(users.existsByEmail).toHaveBeenCalledWith('ada@example.com');
    const created = users.create.mock.calls[0][0] as { email: string; name: string; passwordHash: string };
    expect(created.email).toBe('ada@example.com');
    expect(created.name).toBe('Ada');
    expect(created.passwordHash).not.toContain('Password1!');
    expect(await bcrypt.compare('Password1!', created.passwordHash)).toBe(true);
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'user-id', email: 'ada@example.com' });
    expect(result).toEqual({
      accessToken: 'signed.token.value',
      user: { id: 'user-id', email: 'ada@example.com', name: 'Ada' },
    });
    expect(JSON.stringify(result)).not.toContain(created.passwordHash);
  });

  it('rejects a duplicate email before hashing a new password', async () => {
    users.existsByEmail.mockResolvedValue(true);
    await expect(
      service.signUp({ email: 'ada@example.com', name: 'Ada', password: 'Password1!' }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(users.create).not.toHaveBeenCalled();
  });

  it('signs in with a matching password', async () => {
    const passwordHash = await bcrypt.hash('Password1!', 4);
    users.findByEmail.mockResolvedValue({
      id: 'user-id',
      email: 'ada@example.com',
      name: 'Ada',
      passwordHash,
    });

    await expect(service.signIn({ email: 'Ada@Example.com', password: 'Password1!' })).resolves.toEqual({
      accessToken: 'signed.token.value',
      user: { id: 'user-id', email: 'ada@example.com', name: 'Ada' },
    });
    expect(users.findByEmail).toHaveBeenCalledWith('ada@example.com');
  });

  it('returns the same error when the email is unknown or the password is wrong', async () => {
    const passwordHash = await bcrypt.hash('Password1!', 4);
    users.findByEmail.mockResolvedValueOnce(null).mockResolvedValueOnce({
      id: 'user-id',
      email: 'ada@example.com',
      name: 'Ada',
      passwordHash,
    });

    const missing = await messageOf(service.signIn({ email: 'missing@example.com', password: 'Password1!' }));
    const wrong = await messageOf(service.signIn({ email: 'ada@example.com', password: 'Wrongpass1!' }));

    expect(missing).toBe('Invalid email or password');
    expect(wrong).toBe(missing);
    expect(wrong).not.toContain('Wrongpass1!');
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });
});

async function messageOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof UnauthorizedException) {
      const body = error.getResponse();
      if (typeof body === 'string') return body;
      if (typeof body === 'object' && body && 'message' in body) {
        const message = (body as { message: unknown }).message;
        if (typeof message === 'string') return message;
      }
    }
    throw error;
  }
  throw new Error('expected the sign-in to fail');
}
