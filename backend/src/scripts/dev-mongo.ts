import { MongoMemoryServer } from 'mongodb-memory-server';

async function main(): Promise<void> {
  const server = await MongoMemoryServer.create();
  const uri = server.getUri('notes_app');
  process.stdout.write(`MONGODB_URI=${uri}\n`);
  process.stdout.write('Temporary MongoDB is running. Press Ctrl+C to stop.\n');

  const stop = async (): Promise<void> => {
    await server.stop();
    process.exit(0);
  };
  process.on('SIGINT', () => {
    void stop();
  });
  process.on('SIGTERM', () => {
    void stop();
  });

  await new Promise<void>(() => undefined);
}

void main();
