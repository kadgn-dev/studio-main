/**
 * API Logging Service
 * Provides structured logging for API calls, errors, and performance metrics
 */

export interface ApiLogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  service: string;
  endpoint: string;
  method: string;
  statusCode?: number;
  duration?: number;
  error?: string;
  metadata?: Record<string, any>;
}

class ApiLogger {
  private isDevelopment = process.env.NODE_ENV === 'development';
  private isProduction = process.env.NODE_ENV === 'production';

  /**
   * Log API call start
   */
  logApiStart(service: string, endpoint: string, method: string, metadata?: Record<string, any>) {
    const logEntry: ApiLogEntry = {
      timestamp: new Date().toISOString(),
      level: 'info',
      service,
      endpoint,
      method,
      metadata
    };

    if (this.isDevelopment) {
      console.log(`🚀 API Call: ${method} ${endpoint}`, logEntry);
    }

    // In production, you might want to send to a monitoring service
    if (this.isProduction) {
      // TODO: Send to monitoring service (Sentry, LogRocket, etc.)
      this.sendToMonitoringService(logEntry);
    }
  }

  /**
   * Log API call success
   */
  logApiSuccess(
    service: string, 
    endpoint: string, 
    method: string, 
    statusCode: number, 
    duration: number,
    metadata?: Record<string, any>
  ) {
    const logEntry: ApiLogEntry = {
      timestamp: new Date().toISOString(),
      level: 'info',
      service,
      endpoint,
      method,
      statusCode,
      duration,
      metadata
    };

    if (this.isDevelopment) {
      console.log(`✅ API Success: ${method} ${endpoint} (${statusCode}) - ${duration}ms`, logEntry);
    }

    if (this.isProduction) {
      this.sendToMonitoringService(logEntry);
    }
  }

  /**
   * Log API call error
   */
  logApiError(
    service: string, 
    endpoint: string, 
    method: string, 
    error: Error | string, 
    duration?: number,
    metadata?: Record<string, any>
  ) {
    const logEntry: ApiLogEntry = {
      timestamp: new Date().toISOString(),
      level: 'error',
      service,
      endpoint,
      method,
      error: error instanceof Error ? error.message : error,
      duration,
      metadata
    };

    if (this.isDevelopment) {
      console.error(`❌ API Error: ${method} ${endpoint}`, logEntry);
    }

    if (this.isProduction) {
      this.sendToMonitoringService(logEntry);
    }
  }

  /**
   * Log API call warning
   */
  logApiWarning(
    service: string, 
    endpoint: string, 
    method: string, 
    message: string, 
    metadata?: Record<string, any>
  ) {
    const logEntry: ApiLogEntry = {
      timestamp: new Date().toISOString(),
      level: 'warn',
      service,
      endpoint,
      method,
      metadata: { ...metadata, warning: message }
    };

    if (this.isDevelopment) {
      console.warn(`⚠️ API Warning: ${method} ${endpoint} - ${message}`, logEntry);
    }

    if (this.isProduction) {
      this.sendToMonitoringService(logEntry);
    }
  }

  /**
   * Log performance metrics
   */
  logPerformance(
    service: string, 
    operation: string, 
    duration: number, 
    metadata?: Record<string, any>
  ) {
    const logEntry: ApiLogEntry = {
      timestamp: new Date().toISOString(),
      level: 'info',
      service,
      endpoint: operation,
      method: 'PERFORMANCE',
      duration,
      metadata
    };

    if (this.isDevelopment) {
      console.log(`📊 Performance: ${operation} - ${duration}ms`, logEntry);
    }

    if (this.isProduction) {
      this.sendToMonitoringService(logEntry);
    }
  }

  /**
   * Send logs to monitoring service (placeholder for production)
   */
  private sendToMonitoringService(logEntry: ApiLogEntry) {
    // TODO: Implement actual monitoring service integration
    // Examples:
    // - Sentry.captureMessage(logEntry)
    // - LogRocket.captureMessage(logEntry)
    // - Custom analytics service
    
    // For now, just log to console in production
    console.log('Production API Log:', logEntry);
  }

  /**
   * Create a logger for a specific service
   */
  createServiceLogger(serviceName: string) {
    return {
      logStart: (endpoint: string, method: string, metadata?: Record<string, any>) => 
        this.logApiStart(serviceName, endpoint, method, metadata),
      
      logSuccess: (endpoint: string, method: string, statusCode: number, duration: number, metadata?: Record<string, any>) => 
        this.logApiSuccess(serviceName, endpoint, method, statusCode, duration, metadata),
      
      logError: (endpoint: string, method: string, error: Error | string, duration?: number, metadata?: Record<string, any>) => 
        this.logApiError(serviceName, endpoint, method, error, duration, metadata),
      
      logWarning: (endpoint: string, method: string, message: string, metadata?: Record<string, any>) => 
        this.logApiWarning(serviceName, endpoint, method, message, metadata),
      
      logPerformance: (operation: string, duration: number, metadata?: Record<string, any>) => 
        this.logPerformance(serviceName, operation, duration, metadata)
    };
  }
}

// Export singleton instance
export const apiLogger = new ApiLogger();

// Export service-specific loggers
export const botEngineLogger = apiLogger.createServiceLogger('bot-engine');
export const dashboardLogger = apiLogger.createServiceLogger('dashboard');
export const websocketLogger = apiLogger.createServiceLogger('websocket');

export default apiLogger;
