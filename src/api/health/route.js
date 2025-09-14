import { NextResponse } from 'next/server';

import db from '@/db/config';
import redis from '@/utils/redis';
import logger from '@/utils/logger';

// Cache health check results for 30 seconds
const CACHE_TTL = 30 * 1000; // 30 seconds in milliseconds
let lastCheck = 0;
let cachedStatus = null;

async function checkDatabase() {
  try {
    await db.query('SELECT 1');
    return { status: 'ok', message: 'Database connection is healthy' };
  } catch (error) {
    logger.error('Database health check failed:', error);
    return { status: 'error', message: 'Database connection failed', error: error.message };
  }
}

async function checkRedis() {
  try {
    await redis.ping();
    return { status: 'ok', message: 'Redis connection is healthy' };
  } catch (error) {
    logger.error('Redis health check failed:', error);
    return { status: 'error', message: 'Redis connection failed', error: error.message };
  }
}

async function checkExternalServices() {
  const services = [];
  
  // Example: Check external API
  try {
    const response = await fetch('https://api.neuracore.com/health', { timeout: 5000 });
    services.push({
      name: 'NeuraCore API',
      status: response.ok ? 'ok' : 'error',
      message: response.ok ? 'Service is healthy' : `Status: ${response.status}`
    });
  } catch (error) {
    services.push({
      name: 'NeuraCore API',
      status: 'error',
      message: 'Service unavailable',
      error: error.message
    });
  }

  return services;
}

export async function GET() {
  try {
    const now = Date.now();
    
    // Return cached result if still valid
    if (cachedStatus && now - lastCheck < CACHE_TTL) {
      return NextResponse.json({
        ...cachedStatus,
        cached: true,
        timestamp: new Date().toISOString(),
      });
    }

    // Run health checks in parallel
    const [database, cache, externalServices] = await Promise.all([
      checkDatabase(),
      checkRedis(),
      checkExternalServices(),
    ]);

    // Determine overall status
    const allServices = [database, cache, ...externalServices];
    const isHealthy = allServices.every(service => service.status === 'ok');

    // Prepare response
    const status = {
      status: isHealthy ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || 'unknown',
      environment: process.env.NODE_ENV || 'development',
      services: {
        database,
        cache,
        external: externalServices,
      },
    };

    // Cache the result
    cachedStatus = status;
    lastCheck = now;

    return NextResponse.json(status);
  } catch (error) {
    logger.error('Health check failed:', error);
    return NextResponse.json(
      {
        status: 'error',
        message: 'Health check failed',
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}

// Add endpoint to clear health check cache
export async function POST() {
  lastCheck = 0;
  cachedStatus = null;
  return NextResponse.json({
    status: 'ok',
    message: 'Health check cache cleared',
    timestamp: new Date().toISOString(),
  });
}
