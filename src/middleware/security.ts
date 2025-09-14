import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Security headers middleware
export function securityHeaders() {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'unsafe-eval' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https: http:",
    "font-src 'self' data:",
    `connect-src 'self' ws://localhost:3000 ws://localhost:3001 ws://localhost:9003 http://localhost:9003 https://localhost:9003`,
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'"
  ].join('; ');

  const headers = new Headers();
  
  // Security Headers
  headers.set('Content-Security-Policy', csp);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('X-XSS-Protection', '1; mode=block');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // Rate limiting (basic implementation)
  
  // You would typically use a proper rate limiter like `@upstash/ratelimit` in production
  // This is a simplified example
  const rateLimit = {
    count: 0,
    reset: Date.now() + (parseInt(process.env.RATE_LIMIT_WINDOW || '900000', 10)),
    limit: parseInt(process.env.RATE_LIMIT_MAX || '100', 10)
  };

  if (rateLimit.count > rateLimit.limit && Date.now() < rateLimit.reset) {
    return new NextResponse('Too Many Requests', {
      status: 429,
      headers: {
        'Retry-After': String(Math.ceil((rateLimit.reset - Date.now()) / 1000)),
        ...Object.fromEntries(headers)
      }
    });
  }

  // Add nonce to response headers for use in pages
  headers.set('X-Nonce', nonce);
  
  return { headers, nonce };
}

// Request validation middleware
export function validateRequest(req: NextRequest) {
  // Validate content type for POST, PUT, PATCH requests
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return new NextResponse('Unsupported Media Type', { status: 415 });
    }
  }
  
  // Validate API key if required
  const apiKey = req.headers.get('x-api-key');
  if (process.env.API_KEY_REQUIRED === 'true' && !apiKey) {
    return new NextResponse('API key required', { status: 401 });
  }
  
  return null;
}

// Main middleware handler
export async function securityMiddleware(req: NextRequest) {
  // Skip middleware for static files and API routes
  if (req.nextUrl.pathname.startsWith('/_next') || 
      req.nextUrl.pathname.startsWith('/api/') ||
      req.nextUrl.pathname.startsWith('/static/')) {
    return NextResponse.next();
  }

  // Apply security headers
  const security = securityHeaders(req);
  if (security instanceof NextResponse) return security;
  
  // Validate request
  const validation = validateRequest(req);
  if (validation) return validation;

  // Continue with the request
  const response = NextResponse.next();
  
  // Set security headers on the response
  for (const [key, value] of Object.entries(security.headers)) {
    response.headers.set(key, value);
  }
  
  return response;
}

export default securityMiddleware;
