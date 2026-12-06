import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { SignInDto } from './sign-in.dto';
import { SignUpDto } from './sign-up.dto';

const pipeOptions = { whitelist: true, forbidNonWhitelisted: true };

async function messages<T extends object>(cls: new () => T, plain: object): Promise<string[]> {
  const instance = plainToInstance(cls, plain);
  const errors = await validate(instance, pipeOptions);
  return flatten(errors);
}

function flatten(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => [
    ...Object.values(error.constraints ?? {}),
    ...flatten(error.children ?? []),
  ]);
}

describe('SignUpDto', () => {
  const valid = { email: 'ada@example.com', name: 'Ada', password: 'Password1!' };

  it('normalizes email and name', async () => {
    const dto = plainToInstance(SignUpDto, {
      email: '  Ada@Example.COM ',
      name: '  Ada Lovelace  ',
      password: 'Password1!',
    });
    expect(dto.email).toBe('ada@example.com');
    expect(dto.name).toBe('Ada Lovelace');
    expect(await validate(dto, pipeOptions)).toEqual([]);
  });

  it('accepts the boundary name length', async () => {
    expect(await messages(SignUpDto, { ...valid, name: 'Ann' })).toEqual([]);
  });

  it('rejects an invalid email, a short name, a weak password, and unknown fields', async () => {
    expect(await messages(SignUpDto, { ...valid, email: 'not-an-email' })).toContain(
      'Email must be a valid email address',
    );
    expect(await messages(SignUpDto, { ...valid, name: 'Al' })).toContain('Name must be at least 3 characters');
    const passwordMessages = await messages(SignUpDto, { ...valid, password: 'password' });
    expect(passwordMessages.join(' ')).toContain('Password must include at least one number');
    expect(passwordMessages.join(' ')).toContain('Password must include at least one special character');
    expect(await messages(SignUpDto, { ...valid, role: 'admin' })).toEqual(
      expect.arrayContaining([expect.stringContaining('role')]),
    );
  });
});

describe('SignInDto', () => {
  it('accepts any non-empty password under the bcrypt limit', async () => {
    expect(await messages(SignInDto, { email: 'Ada@Example.com', password: 'x' })).toEqual([]);
  });

  it('rejects an empty password and a password over 72 bytes', async () => {
    expect(await messages(SignInDto, { email: 'ada@example.com', password: '' })).toContain('Password is required');
    expect(await messages(SignInDto, { email: 'ada@example.com', password: 'a'.repeat(73) })).toContain(
      'Password must be at most 72 bytes',
    );
  });
});
