/**
 * Rate Limiter for API Endpoints
 * Implements token bucket algorithm for production rate limiting
 */

interface RateLimitConfig {
  max: number;
  window: number; // in milliseconds
  message?: string;
}

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

class RateLimiter {
  private buckets: Map<string, TokenBucket> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = {
      max: config.max,
      window: config.window,
      message: config.message || 'Rate limit exceeded. Please try again later.'
    };
  }

  private getBucketKey(identifier: string): string {
    return identifier;
  }

  private refillBucket(bucket: TokenBucket): void {
    const now = Date.now();
    const timePassed = now - bucket.lastRefill;
    const tokensToAdd = Math.floor((timePassed / this.config.window) * this.config.max);
    
    if (tokensToAdd > 0) {
      bucket.tokens = Math.min(this.config.max, bucket.tokens + tokensToAdd);
      bucket.lastRefill = now;
    }
  }

  public isAllowed(identifier: string): { allowed: boolean; remaining: number; resetTime: number } {
    const key = this.getBucketKey(identifier);
    let bucket = this.buckets.get(key);

    if (!bucket) {
      bucket = {
        tokens: this.config.max - 1, // Start with one token used
        lastRefill: Date.now()
      };
      this.buckets.set(key, bucket);
    } else {
      this.refillBucket(bucket);
    }

    const allowed = bucket.tokens > 0;
    
    if (allowed) {
      bucket.tokens--;
    }

    const resetTime = bucket.lastRefill + this.config.window;

    return {
      allowed,
      remaining: Math.max(0, bucket.tokens),
      resetTime
    };
  }

  public getHeaders(identifier: string): Record<string, string> {
    const result = this.isAllowed(identifier);
    
    return {
      'X-RateLimit-Limit': this.config.max.toString(),
      'X-RateLimit-Remaining': result.remaining.toString(),
      'X-RateLimit-Reset': Math.ceil(result.resetTime / 1000).toString(),
      'X-RateLimit-Window': this.config.window.toString()
    };
  }

  public cleanup(): void {
    const now = Date.now();
    const maxAge = this.config.window * 2; // Keep buckets for 2x the window
    
    for (const [key, bucket] of this.buckets.entries()) {
      if (now - bucket.lastRefill > maxAge) {
        this.buckets.delete(key);
      }
    }
  }
}

// Pre-configured rate limiters for different endpoints
export const rateLimiters = {
  // General API endpoints
  general: new RateLimiter({
    max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
    window: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
    message: 'Too many requests. Please try again later.'
  }),

  // Bot status endpoints (higher limit for real-time monitoring)
  botStatus: new RateLimiter({
    max: 200,
    window: 60000, // 1 minute
    message: 'Bot status rate limit exceeded.'
  }),

  // Market data endpoints (very high limit for real-time data)
  marketData: new RateLimiter({
    max: 500,
    window: 60000, // 1 minute
    message: 'Market data rate limit exceeded.'
  }),

  // Authentication endpoints (lower limit for security)
  auth: new RateLimiter({
    max: 10,
    window: 300000, // 5 minutes
    message: 'Authentication rate limit exceeded. Please try again later.'
  }),

  // WebSocket connection attempts
  websocket: new RateLimiter({
    max: 20,
    window: 300000, // 5 minutes
    message: 'WebSocket connection rate limit exceeded.'
  })
};

// Cleanup old buckets every 5 minutes
setInterval(() => {
  Object.values(rateLimiters).forEach(limiter => limiter.cleanup());
}, 5 * 60 * 1000);

export default rateLimiters;
