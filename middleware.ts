import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Generate a consistent nonce for the request using Web Crypto API (Edge Runtime compatible)
function generateNonce(): string {
  // Use Web Crypto API which is available in Edge Runtime
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array));
}

// Request logging utility (Edge Runtime compatible)
function logRequest(request: NextRequest, startTime: number) {
  const { method, url } = request;
  const duration = Date.now() - startTime;
  
  // Log to console in development, could be extended to send to logging service
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${new Date().toISOString()}] ${method} ${url} - ${duration}ms`);
  }
}

export function middleware(request: NextRequest) {
  const startTime = Date.now();
  
  // Skip middleware for static files and Next.js internals (but keep API routes)
  if (
    request.nextUrl.pathname.startsWith('/_next') ||
    request.nextUrl.pathname.startsWith('/static/') ||
    request.nextUrl.pathname.startsWith('/favicon.ico') ||
    request.nextUrl.pathname.startsWith('/manifest.json') ||
    request.nextUrl.pathname.startsWith('/icons/')
  ) {
    return NextResponse.next();
  }

  // Handle CORS preflight requests (migrated from server.js)
  if (request.method === 'OPTIONS') {
    const response = new NextResponse(null, { status: 200 });
    
    // Set CORS headers
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Nonce');
    
    return response;
  }

  // Generate nonce for this request
  const nonce = generateNonce();
  
  // Create response
  const response = NextResponse.next();
  
  // Set CORS headers for all responses (migrated from server.js)
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Nonce');
  
  // Set security headers
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // Enhanced CSP with better security (migrated and improved from server.js)
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com`,
    `style-src 'self' 'nonce-${nonce}' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net`,
    "img-src 'self' data: blob: https: *.tile.openstreetmap.org https://via.placeholder.com",
    "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net",
    "connect-src 'self' ws: wss: http://localhost:3000 ws://localhost:3000 http://localhost:9003 ws://localhost:9003 https://localhost:9003 https://*.tile.openstreetmap.org https://api.mapbox.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "worker-src 'self' blob:",
    "child-src 'self' blob:"
  ].join('; ');
  
  response.headers.set('Content-Security-Policy', csp);
  
  // Set nonce in response headers for use in components
  response.headers.set('X-Nonce', nonce);
  
  // Log request (migrated from server.js)
  logRequest(request, startTime);
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - manifest.json (PWA manifest)
     * - icons/ (PWA icons)
     */
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|icons/).*)',
  ],
};
