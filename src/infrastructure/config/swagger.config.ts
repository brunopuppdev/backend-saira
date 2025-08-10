import { registerAs } from '@nestjs/config';

export default registerAs('swagger', () => ({
  title: process.env.SWAGGER_TITLE || 'Saira API',
  description:
    process.env.SWAGGER_DESCRIPTION || 'API documentation for Saira platform',
  version: process.env.SWAGGER_VERSION || '1.0.0',
  path: process.env.SWAGGER_PATH || 'api/docs',
  jsonPath: process.env.SWAGGER_JSON_PATH || 'api/docs-json',

  servers: [
    {
      url: process.env.API_URL || 'http://localhost:3000',
      description: 'Development server',
    },
  ],

  tags: [
    { name: 'Auth', description: 'Authentication endpoints' },
    { name: 'Users', description: 'User management endpoints' },
    { name: 'Health', description: 'Health check endpoints' },
  ],
}));
