import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  // Configurações básicas da aplicação
  name: process.env.APP_NAME || 'Backend Saira',
  version: process.env.APP_VERSION || '1.0.0',
  description: process.env.APP_DESCRIPTION || 'Backend API for Saira platform',

  // Servidor
  port: parseInt(process.env.APP_PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',

  // Ambiente
  environment: process.env.APP_ENVIRONMENT || 'development',
  isDevelopment: process.env.APP_ENVIRONMENT === 'development',
  isProduction: process.env.APP_ENVIRONMENT === 'production',
  isTesting: process.env.APP_ENVIRONMENT === 'test',

  // URLs
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',
  apiUrl: process.env.API_URL || 'http://localhost:3000',

  // CORS
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:3001',
  ],

  // Logs
  logLevel: process.env.LOG_LEVEL || 'info',

  // Timezone
  timezone: process.env.TZ || 'America/Sao_Paulo',
}));
