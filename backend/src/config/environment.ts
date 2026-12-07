import { ConfigService } from '@nestjs/config';

export interface AppEnv {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigins: string[];
  bcryptRounds: number;
}

export function readEnv(config: ConfigService): AppEnv {
  const nodeEnv = readOptional(config, 'NODE_ENV') ?? 'development';
  const mongoUri = ensureDatabaseName(readRequired(config, 'MONGODB_URI'));
  const jwtSecret = config.get<string>('JWT_SECRET');

  if (typeof jwtSecret !== 'string' || jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be a string of at least 32 characters');
  }

  const jwtExpiresIn = readOptional(config, 'JWT_EXPIRES_IN') ?? '1h';
  if (!/^\d+[smhd]$/.test(jwtExpiresIn)) {
    throw new Error('JWT_EXPIRES_IN must be a number followed by s, m, h, or d (for example 1h)');
  }

  const port = readPort(config);
  const bcryptRounds = readBcryptRounds(config, nodeEnv);
  const corsOrigins = readCorsOrigins(config);

  return { nodeEnv, port, mongoUri, jwtSecret, jwtExpiresIn, corsOrigins, bcryptRounds };
}

export function ensureDatabaseName(uri: string, databaseName = 'notes_app'): string {
  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    return uri;
  }
  if (parsed.pathname !== '/' && parsed.pathname !== '') return uri;
  parsed.pathname = `/${databaseName}`;
  return parsed.toString();
}

function readRequired(config: ConfigService, key: string): string {
  const value = readOptional(config, key);
  if (!value) throw new Error(`${key} is required`);
  return value;
}

function readOptional(config: ConfigService, key: string): string | undefined {
  const value = config.get<string>(key);
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readPort(config: ConfigService): number {
  const raw = config.get<string | number>('PORT');
  if (raw === undefined || raw === '') return 3000;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  return port;
}

function readBcryptRounds(config: ConfigService, nodeEnv: string): number {
  const raw = config.get<string>('BCRYPT_ROUNDS');
  const rounds = raw === undefined || raw === '' ? 12 : Number(raw);
  if (!Number.isInteger(rounds) || rounds < 4 || rounds > 15) {
    throw new Error('BCRYPT_ROUNDS must be an integer between 4 and 15');
  }
  if (nodeEnv !== 'test' && rounds < 12) {
    throw new Error('BCRYPT_ROUNDS must be at least 12 outside of tests');
  }
  return rounds;
}

function readCorsOrigins(config: ConfigService): string[] {
  const raw = readOptional(config, 'CORS_ORIGIN') ?? 'http://localhost:5173';
  const origins = raw
    .split(',')
    .map((origin) => normalizeOrigin(origin.trim()))
    .filter((origin): origin is string => Boolean(origin));
  if (origins.length === 0) throw new Error('CORS_ORIGIN must include at least one origin');
  return [...new Set(origins)];
}

function normalizeOrigin(origin: string): string {
  if (!origin) return '';
  if (origin === '*') throw new Error('CORS_ORIGIN must list explicit origins');

  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    throw new Error(`CORS_ORIGIN contains an invalid origin: ${origin}`);
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`CORS_ORIGIN must use http or https: ${origin}`);
  }
  if (url.username || url.password || (url.pathname !== '/' && url.pathname !== '') || url.search || url.hash) {
    throw new Error(`CORS_ORIGIN must be an origin without a path: ${origin}`);
  }
  return url.origin;
}
