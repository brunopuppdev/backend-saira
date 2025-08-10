import 'reflect-metadata';

// Configurações globais para testes unitários
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.MONGODB_URI = 'mongodb://localhost:27017/test';

// Configurar timeout global para todos os testes
jest.setTimeout(10000);

// Mock global do console durante os testes (opcional)
const originalConsole = global.console;

beforeAll(() => {
  // Silenciar logs durante os testes (descomente se necessário)
  global.console = {
    ...originalConsole,
    log: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
  };
});

afterAll(() => {
  // Restaurar console original
  global.console = originalConsole;
});

beforeEach(() => {
  // Configurações que executam antes de cada teste
});

afterEach(() => {
  // Limpeza que executa depois de cada teste
});

// Configurações globais para MongoDB em testes
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/backend_saira_test';
