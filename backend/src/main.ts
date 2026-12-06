import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createApplication } from './app.factory';
import { readEnv } from './config/environment';

async function bootstrap(): Promise<void> {
  const app = await createApplication();
  const env = readEnv(app.get(ConfigService));
  await app.listen(env.port);
  const logger = new Logger('Bootstrap');
  logger.log(`Listening on http://localhost:${env.port}`);
  logger.log(`OpenAPI docs at http://localhost:${env.port}/api/docs`);
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  logger.error(error instanceof Error ? error.stack : String(error));
  process.exit(1);
});
