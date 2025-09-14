/**
 * Configuration Template
 * Copy this file to config.js and fill in the values
 * Make sure to add config.js to .gitignore
 */

module.exports = {
  // Server Configuration
  NODE_ENV: 'development',
  PORT: 3000,
  HOST: '0.0.0.0',
  
  // API Configuration
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:3000/api',
  API_TIMEOUT: 30000, // 30 seconds
  
  // Database Configuration
  DB_HOST: 'localhost',
  DB_PORT: 5432,
  DB_NAME: 'neura_tradic',
  DB_USER: 'postgres',
  DB_PASSWORD: 'your_db_password_here',
  DB_SSL: false,
  
  // Redis Configuration
  REDIS_URL: 'redis://localhost:6379',
  REDIS_PASSWORD: '',
  
  // JWT Configuration
  JWT_SECRET: 'your_jwt_secret_here',
  JWT_EXPIRES_IN: '7d',
  JWT_REFRESH_EXPIRES_IN: '30d',
  
  // Security
  CORS_ORIGIN: JSON.stringify(['http://localhost:3000', 'http://localhost:8080']),
  RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX: 100, // Limit each IP to 100 requests per windowMs
  
  // Logging
  LOG_LEVEL: 'debug',
  ENABLE_ACCESS_LOGS: true,
  
  // External Services
  BOT_ENGINE_URL: 'http://localhost:9003',
  NEXT_PUBLIC_BOT_ENGINE_API_URL: 'http://localhost:9003/api',
  NEXT_PUBLIC_BOT_WEBSOCKET_URL: 'ws://localhost:9003/ws/stream',
  
  // Feature Flags
  ENABLE_BOT: true,
  ENABLE_ANALYTICS: false,
  
  // Development
  ENABLE_SWAGGER: true,
  SEED_DATABASE: true
};

// For Next.js environment variables (prefixed with NEXT_PUBLIC_)
const nextPublicVars = {
  NEXT_PUBLIC_API_URL: process.env.API_BASE_URL || 'http://localhost:3000/api',
  NEXT_PUBLIC_APP_NAME: 'NeuraTradic',
  NEXT_PUBLIC_APP_VERSION: process.env.npm_package_version,
  NEXT_PUBLIC_GA_TRACKING_ID: '',
  NEXT_PUBLIC_SENTRY_DSN: '',
};

// Merge with main config
Object.assign(module.exports, nextPublicVars);
