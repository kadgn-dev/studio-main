#!/usr/bin/env node

/**
 * NeuraTradic Dashboard Server
 * 
 * Production-ready server with dynamic port binding, error handling, and logging.
 */

import { createServer } from 'http';

import next from 'next';

import net from 'net';
import path from 'path';
import { parse , fileURLToPath } from 'url';

// Configure __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables and configuration
import dotenv from 'dotenv';

import { handleUncaughtExceptions, handleUnhandledRejections, handleSIGTERM } from './src/utils/errorUtils.js';
import config from './utils/config.js';
import logger from './utils/logger.js';

// Set NODE_ENV to development if not already set
process.env.NODE_ENV = process.env.NODE_ENV || 'development';
const dev = process.env.NODE_ENV !== 'production';

// Log startup information
logger.info(`Starting server in ${process.env.NODE_ENV} mode`);
logger.debug('Configuration loaded:', {
  nodeEnv: process.env.NODE_ENV,
  port: config.PORT,
  host: config.HOST,
  dbHost: config.DB_HOST,
  enableBot: config.ENABLE_BOT,
});

// Get configuration values
const hostname = config.HOST;
const defaultPort = config.PORT;

/**
 * Check if a port is available
 * @param {number} port - Port number to check
 * @returns {Promise<boolean>} - True if port is available
 */
async function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer()
      .once('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          logger.warn(`Port ${port} is already in use`);
          resolve(false);
        } else {
          logger.error(`Error checking port ${port}:`, err);
          resolve(false);
        }
      })
      .once('listening', () => {
        server.once('close', () => {
          logger.debug(`Port ${port} is available`);
          resolve(true);
        }).close();
      })
      .listen(port);
  });
}

/**
 * Find the next available port starting from the default port
 * @param {number} startPort - Starting port number
 * @param {number} maxAttempts - Maximum number of ports to try
 * @returns {Promise<number>} - Available port number
 */
async function findAvailablePort(startPort, maxAttempts = 100) {
  logger.info(`Looking for available port starting from ${startPort}`);

  for (let i = 0; i < maxAttempts; i++) {
    const port = startPort + i;
    const available = await isPortAvailable(port);
    if (available) {
      logger.info(`Found available port: ${port}`);
      return port;
    }
  }

  const error = new Error(`No available ports found after ${maxAttempts} attempts`);
  logger.error(error.message);
  throw error;
}

/**
 * Gracefully shut down the server
 * @param {import('http').Server} server - HTTP server instance
 * @param {string} signal - Signal that triggered the shutdown
 */
function shutdown(server, signal) {
  return new Promise((resolve) => {
    logger.info(`${signal} received. Shutting down gracefully...`);

    // Close the server
    server.close(() => {
      logger.info('Server closed');
      resolve();
    });

    // Force shutdown after timeout
    setTimeout(() => {
      logger.warn('Forcing shutdown after timeout');
      process.exit(1);
    }, 10000).unref();
  });
}

/**
 * Start the Next.js server with dynamic port binding
 */
async function startServer() {
  let server;

  try {
    // Initialize Next.js
    logger.info('Initializing Next.js application...');
    const app = next({
      dev,
      hostname,
      port: defaultPort,
      customServer: true,
      quiet: false,
      dir: __dirname
    });

    const handle = app.getRequestHandler();
    await app.prepare();
    logger.info('Next.js application prepared');

    // Create HTTP server
    server = createServer((req, res) => {
      const startTime = Date.now();
      const { method, url } = req;

      // Log the request
      logger.http(`Request: ${method} ${url}`);

      const parsedUrl = parse(req.url, true);

      // Add CORS headers for WebSocket connections
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Nonce');

      // Handle preflight requests
      if (method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
      }

      // Log response when finished
      res.on('finish', () => {
        const duration = Date.now() - startTime;
        logger.http(`Response: ${method} ${url} - ${res.statusCode} (${duration}ms)`);
      });

      // Handle the request
      handle(req, res, parsedUrl).catch(err => {
        logger.error('Request handling error:', err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end('Internal Server Error');
        }
      });
    });

    // Find an available port
    const port = await findAvailablePort(defaultPort);
    
    // Start listening
    await new Promise((resolve, reject) => {
      server.listen(port, hostname, (err) => {
        if (err) return reject(err);
        logger.info(`Server running at http://${hostname}:${port}`);
        logger.info(`Environment: ${process.env.NODE_ENV}`);
        logger.info(`Node.js version: ${process.version}`);
        process.env.ACTUAL_PORT = port.toString();
        resolve();
      });
    });

    // Handle server errors
    server.on('error', (error) => {
      logger.error('Server error:', error);
      process.exit(1);
    });

    // Handle process termination
    const shutdownSignals = ['SIGTERM', 'SIGINT', 'SIGUSR2'];
    shutdownSignals.forEach(signal => {
      process.once(signal, async () => {
        try {
          await shutdown(server, signal);
          process.exit(0);
        } catch (err) {
          logger.error('Error during shutdown:', err);
          process.exit(1);
        }
      });
    });
    
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      // Attempt to perform cleanup before exiting
      server.close(() => process.exit(1));
    });
    
    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    
    // If we have a server instance, try to close it
    if (server) {
      server.close(() => process.exit(1));
    } else {
      process.exit(1);
    }
  }
}

// Initialize error handlers
handleUncaughtExceptions();

// Start the server
const server = await startServer();

// Setup other error handlers
handleUnhandledRejections(server);
handleSIGTERM(server);

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Recommended: send to error tracking service
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  // Attempt to perform cleanup before exiting
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

// Handle process termination
process.on('SIGINT', async () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  if (server) {
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});
