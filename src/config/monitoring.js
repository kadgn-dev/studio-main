const winston = require('winston');
const { createLogger, format, transports } = winston;
const { combine, timestamp, json, errors } = format;
const LokiTransport = require('winston-loki');

const config = require('../../utils/config');

// Configure logging levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
  verbose: 5,
  silly: 6
};

// Create a Winston logger instance
const logger = createLogger({
  level: config.LOG_LEVEL || 'info',
  levels,
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    json()
  ),
  defaultMeta: { service: 'neura-tradic-dashboard' },
  transports: [
    // Console transport for development
    new transports.Console({
      format: combine(
        format.colorize(),
        format.simple()
      ),
      level: 'debug',
    }),
    // File transport for error logs
    new transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
    // File transport for combined logs
    new transports.File({
      filename: 'logs/combined.log',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
    }),
  ],
  exitOnError: false, // Don't exit on handled exceptions
});

// Add Loki transport if configured
if (config.LOKI_URL) {
  logger.add(new LokiTransport({
    host: config.LOKI_URL,
    json: true,
    basicAuth: config.LOKI_AUTH,
    labels: { 
      app: 'neura-tradic-dashboard',
      env: process.env.NODE_ENV || 'development',
    },
    format: format.json(),
    replaceTimestamp: true,
    onConnectionError: (err) => console.error('Loki connection error:', err),
  }));
}

// Create a stream object for morgan
logger.stream = {
  write: (message) => {
    logger.http(message.trim());
  },
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', { promise, reason });
  // Recommended: send to error tracking service
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', { error });
  // Recommended: send to error tracking service
  process.exit(1);
});

module.exports = logger;
