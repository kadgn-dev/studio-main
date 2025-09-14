const fs = require('fs');
const path = require('path');

const dotenv = require('dotenv');

// Load environment variables from .env file
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

// Default configuration
const defaultConfig = {
  // Server
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 3000,
  HOST: process.env.HOST || '0.0.0.0',
  
  // API
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:3000/api',
  
  // Database
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: parseInt(process.env.DB_PORT || '5432', 10),
  DB_NAME: process.env.DB_NAME || 'neura_tradic',
  DB_USER: process.env.DB_USER || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_SSL: process.env.DB_SSL === 'true',
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret_here',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  
  // Rate limiting
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  
  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // Feature flags
  ENABLE_BOT: process.env.ENABLE_BOT !== 'false',
  ENABLE_ANALYTICS: process.env.ENABLE_ANALYTICS === 'true',
  
  // Development
  ENABLE_SWAGGER: process.env.ENABLE_SWAGGER !== 'false',
  SEED_DATABASE: process.env.SEED_DATABASE === 'true',
};

// Load environment-specific config
const env = process.env.NODE_ENV || 'development';
let envConfig = {};

try {
  // Try to load environment-specific config
  const envConfigPath = path.join(process.cwd(), 'config', `config.${env}.js`);
  if (fs.existsSync(envConfigPath)) {
     
    envConfig = require(envConfigPath);
  }
} catch (error) {
  console.error('Error loading environment config:', error.message);
}

// Merge configs
const config = {
  ...defaultConfig,
  ...envConfig,
  // Ensure NODE_ENV is set correctly
  NODE_ENV: env,
  // Check if we're in production
  isProduction: env === 'production',
  // Check if we're in development
  isDevelopment: env === 'development',
  // Check if we're in test
  isTest: env === 'test',
};

// Validate required config
const requiredConfig = ['JWT_SECRET', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingConfig = requiredConfig.filter(key => !config[key]);

if (missingConfig.length > 0 && !process.env.SKIP_CONFIG_VALIDATION) {
  throw new Error(`Missing required config: ${missingConfig.join(', ')}`);
}

// Export the config
module.exports = config;
