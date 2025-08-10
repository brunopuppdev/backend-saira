import { registerAs } from '@nestjs/config';

export default registerAs('auth', () => ({
  // JWT
  jwt: {
    secret: process.env.AUTH_JWT_SECRET,
    expiresIn: process.env.AUTH_JWT_EXPIRES_IN || '1d',
    refreshSecret: process.env.AUTH_JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.AUTH_JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // Password
  password: {
    saltRounds: parseInt(process.env.PASSWORD_SALT_ROUNDS, 10) || 12,
    minLength: parseInt(process.env.PASSWORD_MIN_LENGTH, 10) || 8,
    requireUppercase: process.env.PASSWORD_REQUIRE_UPPERCASE === 'true',
    requireLowercase: process.env.PASSWORD_REQUIRE_LOWERCASE === 'true',
    requireNumbers: process.env.PASSWORD_REQUIRE_NUMBERS === 'true',
    requireSymbols: process.env.PASSWORD_REQUIRE_SYMBOLS === 'true',
  },

  // Session
  session: {
    timeout: parseInt(process.env.SESSION_TIMEOUT, 10) || 3600000,
    maxSessions: parseInt(process.env.MAX_SESSIONS_PER_USER, 10) || 5,
  },

  // Rate limiting
  rateLimit: {
    windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '100', 10),
  },
}));
