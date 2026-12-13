// Local development database without installing MongoDB: starts a real mongod binary
// (downloaded once by mongodb-memory-server into its cache) on mongodb://localhost:27017,
// persisting data in ./.data/mongo. Stop with Ctrl+C. Development only — never for production.
import { mkdirSync } from 'node:fs';
import { MongoMemoryServer } from 'mongodb-memory-server';

const port = Number(process.env.DEV_DB_PORT ?? 27017);
const dbPath = new URL('../.data/mongo', import.meta.url);
mkdirSync(dbPath, { recursive: true });

const server = await MongoMemoryServer.create({
  instance: { port, ip: '127.0.0.1', dbPath: decodeURIComponent(dbPath.pathname.replace(/^\/([A-Za-z]:)/, '$1')), storageEngine: 'wiredTiger' },
});
console.log(`[dev-db] MongoDB ready at ${server.getUri()} (data: .data/mongo). Press Ctrl+C to stop.`);

const stop = async () => {
  await server.stop({ doCleanup: false });
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
