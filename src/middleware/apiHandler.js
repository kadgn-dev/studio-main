const logger = require('../../utils/logger');

/**
 * Wrapper for Next.js API routes to handle errors consistently
 * @param {Function} handler - The API route handler
 * @returns {Function} Wrapped handler with error handling
 */
const apiHandler = (handler) => async (req, res) => {
  try {
    // Log the incoming request
    logger.http(`[${req.method}] ${req.url}`, {
      body: req.body,
      query: req.query,
      params: req.params,
    });

    // Call the handler
    await handler(req, res);

    // If headers were already sent, don't send another response
    if (!res.writableEnded) {
      res.status(200).json({ success: true });
    }
  } catch (error) {
    // Log the error
    logger.error(`API Error: ${error.message}`, {
      statusCode: error.statusCode || 500,
      stack: error.stack,
      request: {
        method: req.method,
        url: req.url,
        body: req.body,
        query: req.query,
      },
    });

    // Set default status code if not set
    const statusCode = error.statusCode || 500;
    const message = statusCode === 500 ? 'Internal Server Error' : error.message;

    // Send error response
    res.status(statusCode).json({
      success: false,
      error: message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
      ...(error.errors && { errors: error.errors }),
    });
  }
};

module.exports = apiHandler;
