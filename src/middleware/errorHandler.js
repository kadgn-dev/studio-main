const { ValidationError } = require('joi');
const { JsonWebTokenError, TokenExpiredError } = require('jsonwebtoken');

const logger = require('../../utils/logger');

/**
 * Custom error class for API errors
 */
class APIError extends Error {
  constructor(message, statusCode = 500, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Error handler middleware for Express/Next.js
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.stack = err.stack;

  // Log the error
  logger.error(`[${req.method}] ${req.originalUrl} - ${error.message}`, {
    statusCode: error.statusCode || 500,
    stack: error.stack,
    body: req.body,
    params: req.params,
    query: req.query,
    user: req.user ? req.user.id : 'unauthenticated',
  });

  // Handle specific error types
  if (err instanceof ValidationError) {
    // Joi validation error
    error = new APIError('Validation Error', 400);
    error.errors = err.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  } else if (err.name === 'CastError') {
    // MongoDB CastError
    const message = `Resource not found with id of ${err.value}`;
    error = new APIError(message, 404);
  } else if (err.code === 11000) {
    // MongoDB duplicate key
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate field value: ${field}. Please use another value.`;
    error = new APIError(message, 400);
  } else if (err instanceof JsonWebTokenError) {
    // JWT error
    error = new APIError('Invalid token. Please log in again!', 401);
  } else if (err instanceof TokenExpiredError) {
    // JWT expired
    error = new APIError('Your token has expired. Please log in again!', 401);
  } else if (!error.statusCode) {
    // Unhandled errors
    error = new APIError('Internal Server Error', 500);
  }

  // Send error response
  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    ...(error.errors && { errors: error.errors }),
  });
};

/**
 * 404 handler middleware
 */
const notFound = (req, res, next) => {
  const error = new APIError(`Not Found - ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Async handler to wrap async/await routes
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = {
  APIError,
  errorHandler,
  notFound,
  asyncHandler,
};
