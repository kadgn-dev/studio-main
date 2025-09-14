import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Enable Turbopack (stable in Next.js 15+)
  turbopack: {
    resolveAlias: {
      // Add any necessary aliases here
    }
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
  typescript: {
    // Enable type checking in production
    ignoreBuildErrors: false,
    // Consider enabling this for stricter type checking
    // tsconfigPath: './tsconfig.build.json'
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  httpAgentOptions: {
    keepAlive: true,
  },
  // Security headers are now handled by middleware.ts
  // This ensures consistent nonce generation per request
  // Optimize for development and production consistency
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // Security middleware is handled by src/middleware/security.ts file
  // (Next.js automatically detects middleware.ts files)
  
  // Configuration for consistent rendering
  // Output configuration for Docker
  output: 'standalone',
  // Performance optimizations (swcMinify is deprecated in Next.js 15+)
  // swcMinify: true,
  // Disable minification temporarily for debugging if needed
  // swcMinify: false,
  // Turbopack handles polyfills automatically
  // No need for webpack configuration
};

export default nextConfig;
