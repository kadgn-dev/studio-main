const logger = require('./logger');

/**
 * Handle uncaught exceptions
 */
function handleUncaughtExceptions() {
  process.on('uncaughtException', (error) => {
    logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...', {
      error: error.message,
      stack: error.stack,
    });
    
    // Give time to log the error before exiting
    setTimeout(() => {
      process.exit(1);
    }, 1000);
  });
}

/**
 * Handle unhandled promise rejections
 */
function handleUnhandledRejections(server) {
  process.on('unhandledRejection', (reason) => {
    logger.error('UNHANDLED REJECTION! 💥 Shutting down...', {
      reason: reason.message || reason,
      stack: reason.stack,
    });

    if (server) {
      // Close server & exit process
      server.close(() => {
        process.exit(1);
      });
    } else {
      process.exit(1);
    }
  });
}

/**
 * Handle SIGTERM signal
 */
function handleSIGTERM(server) {
  process.on('SIGTERM', () => {
    logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully');
    server.close(() => {
      logger.info('💥 Process terminated!');
    });
  });
}

module.exports = {
  handleUncaughtExceptions,
  handleUnhandledRejections,
  handleSIGTERM,
};
