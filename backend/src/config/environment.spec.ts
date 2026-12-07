import { ConfigService } from '@nestjs/config';
import { ensureDatabaseName, readEnv } from './environment';

function configFrom(values: Record<string, string | undefined>): ConfigService {
  return {
    get: (key: string) => values[key],
  } as ConfigService;
}

const valid = {
  NODE_ENV: 'test',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/notes_app',
  JWT_SECRET: 'test-secret-must-be-at-least-32-characters',
  JWT_EXPIRES_IN: '1h',
  BCRYPT_ROUNDS: '4',
  PORT: '3000',
  CORS_ORIGIN: 'http://localhost:5173',
};

describe('ensureDatabaseName', () => {
  it('adds the notes_app database when the URI has none', () => {
    expect(ensureDatabaseName('mongodb+srv://user:secret@cluster.example.net/')).toBe(
      'mongodb+srv://user:secret@cluster.example.net/notes_app',
    );
  });

  it('keeps a URI that already names a database', () => {
    const uri = 'mongodb://127.0.0.1:27017/notes_app';
    expect(ensureDatabaseName(uri)).toBe(uri);
  });
});

describe('readEnv', () => {
  it('reads a valid configuration', () => {
    expect(readEnv(configFrom(valid))).toMatchObject({
      nodeEnv: 'test',
      port: 3000,
      mongoUri: valid.MONGODB_URI,
      jwtSecret: valid.JWT_SECRET,
      jwtExpiresIn: '1h',
      bcryptRounds: 4,
      corsOrigins: ['http://localhost:5173'],
    });
  });

  it('applies defaults for optional values', () => {
    const env = readEnv(
      configFrom({
        MONGODB_URI: valid.MONGODB_URI,
        JWT_SECRET: valid.JWT_SECRET,
      }),
    );
    expect(env.nodeEnv).toBe('development');
    expect(env.port).toBe(3000);
    expect(env.jwtExpiresIn).toBe('1h');
    expect(env.bcryptRounds).toBe(12);
    expect(env.corsOrigins).toEqual(['http://localhost:5173']);
  });

  it('splits and normalizes CORS origins', () => {
    const env = readEnv(
      configFrom({
        ...valid,
        CORS_ORIGIN: 'http://localhost:5173/, http://localhost:8080',
      }),
    );
    expect(env.corsOrigins).toEqual(['http://localhost:5173', 'http://localhost:8080']);
  });

  it('rejects a short JWT secret', () => {
    expect(() => readEnv(configFrom({ ...valid, JWT_SECRET: 'too-short' }))).toThrow(/JWT_SECRET/);
  });

  it('rejects a missing database URI', () => {
    expect(() => readEnv(configFrom({ ...valid, MONGODB_URI: '  ' }))).toThrow(/MONGODB_URI/);
  });

  it('rejects an unparseable token lifetime', () => {
    expect(() => readEnv(configFrom({ ...valid, JWT_EXPIRES_IN: '1hour' }))).toThrow(/JWT_EXPIRES_IN/);
  });

  it('rejects low bcrypt cost outside tests', () => {
    expect(() =>
      readEnv(configFrom({ ...valid, NODE_ENV: 'production', BCRYPT_ROUNDS: '4' })),
    ).toThrow(/BCRYPT_ROUNDS/);
  });

  it('rejects wildcard and non-http origins', () => {
    expect(() => readEnv(configFrom({ ...valid, CORS_ORIGIN: '*' }))).toThrow(/CORS_ORIGIN/);
    expect(() => readEnv(configFrom({ ...valid, CORS_ORIGIN: 'ftp://example.com' }))).toThrow(/CORS_ORIGIN/);
    expect(() => readEnv(configFrom({ ...valid, CORS_ORIGIN: 'http://localhost:5173/app' }))).toThrow(
      /CORS_ORIGIN/,
    );
  });
});
