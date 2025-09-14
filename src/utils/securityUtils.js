const crypto = require('crypto');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const config = require('../../utils/config');
const logger = require('../../utils/logger');

// Generate a cryptographically secure random string
exports.generateRandomString = (length = 32) => {
  return crypto.randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length);
};

// Hash a password using bcrypt
exports.hashPassword = async (password) => {
  const saltRounds = 10;
  try {
    return await bcrypt.hash(password, saltRounds);
  } catch (error) {
    logger.error('Error hashing password:', error);
    throw new Error('Error hashing password');
  }
};

// Verify a password against a hash
exports.verifyPassword = async (password, hash) => {
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    logger.error('Error verifying password:', error);
    throw new Error('Error verifying password');
  }
};

// Generate JWT token
exports.generateToken = (payload, expiresIn = '1d') => {
  return jwt.sign(
    payload,
    config.JWT_SECRET,
    { expiresIn }
  );
};

// Verify JWT token
exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, config.JWT_SECRET);
  } catch (error) {
    logger.error('Token verification failed:', error.message);
    throw new Error('Invalid or expired token');
  }
};

// Generate a secure random token for password reset, email verification, etc.
exports.generateSecureToken = (length = 64) => {
  return new Promise((resolve, reject) => {
    crypto.randomBytes(length, (err, buffer) => {
      if (err) {
        logger.error('Error generating secure token:', err);
        return reject(new Error('Error generating secure token'));
      }
      resolve(buffer.toString('hex'));
    });
  });
};

// Encrypt sensitive data
exports.encryptData = (data, secret = config.ENCRYPTION_SECRET) => {
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(secret, 'hex'),
      iv
    );
    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (error) {
    logger.error('Error encrypting data:', error);
    throw new Error('Error encrypting data');
  }
};

// Decrypt sensitive data
exports.decryptData = (encryptedData, secret = config.ENCRYPTION_SECRET) => {
  try {
    const [ivHex, encrypted] = encryptedData.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from(secret, 'hex'),
      iv
    );
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
  } catch (error) {
    logger.error('Error decrypting data:', error);
    throw new Error('Error decrypting data');
  }
};

// Sanitize user input to prevent XSS
exports.sanitizeInput = (input) => {
  if (!input) return '';
  
  // Convert to string if not already
  const str = String(input);
  
  // Remove any HTML tags
  return str.replace(/<[^>]*>/g, '');
};

// Validate password strength
exports.validatePasswordStrength = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return {
    isValid: (
      password.length >= minLength &&
      hasUpperCase &&
      hasLowerCase &&
      hasNumbers &&
      hasSpecialChar
    ),
    requirements: {
      minLength: password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar,
    },
  };
};
