import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';

interface HealthCheck {
  service: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  responseTime: number;
  lastChecked: string;
  details?: Record<string, unknown>;
}

interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  checks: HealthCheck[];
  performance: {
    memory: {
      used: number;
      total: number;
      percentage: number;
    };
    cpu: {
      usage: number;
    };
  };
}

export async function GET() {
  const startTime = Date.now();

  try {
    const healthChecks: HealthCheck[] = [];
    let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

    // Check Bot Engine connectivity
    const botEngineCheck = await checkBotEngine();
    healthChecks.push(botEngineCheck);
    if (botEngineCheck.status === 'unhealthy') {
      overallStatus = 'unhealthy';
    } else if (botEngineCheck.status === 'degraded' && overallStatus === 'healthy') {
      overallStatus = 'degraded';
    }

    // Check database connectivity (if applicable)
    const dbCheck = await checkDatabase();
    healthChecks.push(dbCheck);
    if (dbCheck.status === 'unhealthy') {
      overallStatus = 'unhealthy';
    } else if (dbCheck.status === 'degraded' && overallStatus === 'healthy') {
      overallStatus = 'degraded';
    }

    // Check Redis connectivity (if applicable)
    const redisCheck = await checkRedis();
    healthChecks.push(redisCheck);
    if (redisCheck.status === 'unhealthy') {
      overallStatus = 'unhealthy';
    } else if (redisCheck.status === 'degraded' && overallStatus === 'healthy') {
      overallStatus = 'degraded';
    }

    // Check external services
    const externalCheck = await checkExternalServices();
    healthChecks.push(externalCheck);
    if (externalCheck.status === 'unhealthy') {
      overallStatus = 'unhealthy';
    } else if (externalCheck.status === 'degraded' && overallStatus === 'healthy') {
      overallStatus = 'degraded';
    }

    // Get system performance metrics
    const performance = await getSystemPerformance();

    const health: SystemHealth = {
      overall: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      checks: healthChecks,
      performance
    };

    const responseTime = Date.now() - startTime;
    const statusCode = overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 200 : 503;

    return NextResponse.json(health, {
      status: statusCode,
      headers: {
        'Content-Type': 'application/json',
        'X-Response-Time': `${responseTime}ms`,
        'X-Health-Status': overallStatus
      }
    });

  } catch (error) {
    console.error('Health check failed:', error);
    
    return NextResponse.json(
      {
        overall: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { 
        status: 503,
        headers: {
          'Content-Type': 'application/json',
          'X-Health-Status': 'unhealthy'
        }
      }
    );
  }
}

async function checkBotEngine(): Promise<HealthCheck> {
  const startTime = Date.now();
  
  try {
    const botEngineUrl = API_CONFIG.BOT_ENGINE_URL;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${botEngineUrl}/api/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;
    
    if (response.ok) {
      const data = await response.json();
      return {
        service: 'bot-engine',
        status: 'healthy',
        responseTime,
        lastChecked: new Date().toISOString(),
        details: { status: data.overall || 'healthy' }
      };
    } else {
      return {
        service: 'bot-engine',
        status: 'degraded',
        responseTime,
        lastChecked: new Date().toISOString(),
        details: { status: response.status, statusText: response.statusText }
      };
    }
  } catch (error) {
    return {
      service: 'bot-engine',
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      lastChecked: new Date().toISOString(),
      details: { error: error instanceof Error ? error.message : 'Unknown error' }
    };
  }
}

async function checkDatabase(): Promise<HealthCheck> {
  const startTime = Date.now();
  
  try {
    // If using external database, implement actual check here
    // For now, return healthy as we're using in-memory storage
    return {
      service: 'database',
      status: 'healthy',
      responseTime: Date.now() - startTime,
      lastChecked: new Date().toISOString(),
      details: { type: 'in-memory', note: 'Using in-memory storage' }
    };
  } catch (error) {
    return {
      service: 'database',
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      lastChecked: new Date().toISOString(),
      details: { error: error instanceof Error ? error.message : 'Unknown error' }
    };
  }
}

async function checkRedis(): Promise<HealthCheck> {
  const startTime = Date.now();
  
  try {
    // If using Redis, implement actual check here
    // For now, return healthy as we're not using Redis yet
    return {
      service: 'redis',
      status: 'healthy',
      responseTime: Date.now() - startTime,
      lastChecked: new Date().toISOString(),
      details: { type: 'not-configured', note: 'Redis not configured' }
    };
  } catch (error) {
    return {
      service: 'redis',
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      lastChecked: new Date().toISOString(),
      details: { error: error instanceof Error ? error.message : 'Unknown error' }
    };
  }
}

async function checkExternalServices(): Promise<HealthCheck> {
  const startTime = Date.now();
  
  try {
    // Check external services like MT5, market data providers, etc.
    const services = ['mt5', 'market-data'];
    const results: Record<string, boolean> = {};
    
    for (const service of services) {
      try {
        // Implement actual service checks here
        results[service] = true; // Mock successful check
      } catch {
        results[service] = false;
      }
    }
    
    const allHealthy = Object.values(results).every(status => status);
    const someHealthy = Object.values(results).some(status => status);
    
    return {
      service: 'external-services',
      status: allHealthy ? 'healthy' : someHealthy ? 'degraded' : 'unhealthy',
      responseTime: Date.now() - startTime,
      lastChecked: new Date().toISOString(),
      details: { services: results }
    };
  } catch (error) {
    return {
      service: 'external-services',
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      lastChecked: new Date().toISOString(),
      details: { error: error instanceof Error ? error.message : 'Unknown error' }
    };
  }
}

async function getSystemPerformance(): Promise<SystemHealth['performance']> {
  try {
    const memUsage = process.memoryUsage();
    const totalMemory = memUsage.heapTotal + memUsage.external;
    const usedMemory = memUsage.heapUsed;
    
    return {
      memory: {
        used: Math.round(usedMemory / 1024 / 1024), // MB
        total: Math.round(totalMemory / 1024 / 1024), // MB
        percentage: Math.round((usedMemory / totalMemory) * 100)
      },
      cpu: {
        usage: 0 // CPU usage requires additional monitoring library
      }
    };
  } catch {
    return {
      memory: { used: 0, total: 0, percentage: 0 },
      cpu: { usage: 0 }
    };
  }
}
