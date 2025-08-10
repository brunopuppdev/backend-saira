import 'reflect-metadata';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  // Configurar MongoDB em memória para testes E2E
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  process.env.MONGODB_URI = mongoUri;
  process.env.JWT_SECRET = 'test-secret-e2e';
  process.env.NODE_ENV = 'test';
}, 60000);

afterAll(async () => {
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 60000);

// Configurar timeout global para testes E2E
jest.setTimeout(30000);
