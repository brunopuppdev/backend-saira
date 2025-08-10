import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  // MongoDB
  mongo: {
    uri: process.env.DATABASE_MONGO_URI || 'mongodb://localhost:27017/saira',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: parseInt(process.env.MONGO_MAX_POOL_SIZE || '10', 10),
      serverSelectionTimeoutMS: parseInt(
        process.env.MONGO_SERVER_SELECTION_TIMEOUT || '5000',
        10,
      ),
      socketTimeoutMS: parseInt(
        process.env.MONGO_SOCKET_TIMEOUT || '45000',
        10,
      ),
      bufferMaxEntries: 0,
    },
  },

  // Redis (para cache/sessões)
  redis: {
    host: process.env.DATABASE_REDIS_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_REDIS_PORT || '6379', 10),
    password: process.env.DATABASE_REDIS_PASSWORD,
    db: parseInt(process.env.DATABASE_REDIS_DB || '0', 10),
    keyPrefix: process.env.DATABASE_REDIS_KEY_PREFIX || 'saira:',
    ttl: parseInt(process.env.DATABASE_REDIS_TTL || '3600', 10),
  },
}));
