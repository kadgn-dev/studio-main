/**
 * Unified Bot Communication Service
 * 
 * This service provides a generic facade between the API layer and service layer,
 * delegating requests to appropriate services and handling the unified communication flow.
 * 
 * ARCHITECTURE:
 * - Generic service facade (not just status)
 * - Delegates requests to appropriate services
 * - Handles service discovery and routing
 * - Provides unified error handling and logging
 * - Supports both HTTP and WebSocket communication
 */

import { APIService } from '@/lib/api';

// ============================================================================
// Types and Interfaces
// ============================================================================

export interface UnifiedRequest {
  event: string;
  version: string;
  payload: Record<string, any>;
  request_id?: string;
  timestamp?: string;
  user_id?: string;
  session_id?: string;
  correlation_id?: string;
}

export interface UnifiedResponse {
  success: boolean;
  data?: Record<string, any>;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  request_id: string;
  timestamp: string;
  version: string;
  execution_time_ms: number;
}

export interface ServiceHealth {
  service: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  last_check: string;
  response_time_ms: number;
  error_rate: number;
}

export interface GatewayHealth {
  gateway: {
    status: string;
    active_requests: number;
    registered_services: number;
  };
  services: Record<string, boolean>;
  circuit_breakers: Record<string, {
    state: string;
    failure_count: number;
  }>;
  timestamp: string;
}

// ============================================================================
// Service Registry
// ============================================================================

class ServiceRegistry {
  private services: Map<string, string> = new Map();
  private healthCache: Map<string, ServiceHealth> = new Map();
  private lastHealthCheck: number = 0;
  private healthCheckInterval: number = 30000; // 30 seconds

  register(eventType: string, serviceName: string): void {
    this.services.set(eventType, serviceName);
  }

  getService(eventType: string): string | undefined {
    return this.services.get(eventType);
  }

  listServices(): Record<string, string> {
    return Object.fromEntries(this.services);
  }

  async checkServiceHealth(serviceName: string): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      // Check service health via API
      const response = await APIService.get(`unified/health/${serviceName}`);
      const responseTime = Date.now() - startTime;
      
      const health: ServiceHealth = {
        service: serviceName,
        status: response.data?.status || 'unhealthy',
        last_check: new Date().toISOString(),
        response_time_ms: responseTime,
        error_rate: response.data?.error_rate || 0
      };
      
      this.healthCache.set(serviceName, health);
      return health;
    } catch {
      const health: ServiceHealth = {
        service: serviceName,
        status: 'unhealthy',
        last_check: new Date().toISOString(),
        response_time_ms: Date.now() - startTime,
        error_rate: 1.0
      };
      
      this.healthCache.set(serviceName, health);
      return health;
    }
  }

  async checkAllServices(): Promise<Record<string, boolean>> {
    const now = Date.now();
    
    // Use cached health if recent
    if (now - this.lastHealthCheck < this.healthCheckInterval) {
      const results: Record<string, boolean> = {};
      for (const [serviceName, health] of this.healthCache) {
        results[serviceName] = health.status === 'healthy';
      }
      return results;
    }

    // Check all services
    const results: Record<string, boolean> = {};
    const promises = Array.from(this.services.values()).map(async (serviceName) => {
      const health = await this.checkServiceHealth(serviceName);
      results[serviceName] = health.status === 'healthy';
    });

    await Promise.all(promises);
    this.lastHealthCheck = now;
    
    return results;
  }

  getCachedHealth(serviceName: string): ServiceHealth | undefined {
    return this.healthCache.get(serviceName);
  }
}

// ============================================================================
// Circuit Breaker
// ============================================================================

enum CircuitState {
  CLOSED = 'closed',
  OPEN = 'open',
  HALF_OPEN = 'half_open'
}

class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private lastFailureTime: number = 0;
  private readonly failureThreshold: number;
  private readonly timeout: number;

  constructor(failureThreshold: number = 5, timeout: number = 60000) {
    this.failureThreshold = failureThreshold;
    this.timeout = timeout;
  }

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (this.shouldAttemptReset()) {
        this.state = CircuitState.HALF_OPEN;
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private shouldAttemptReset(): boolean {
    return Date.now() - this.lastFailureTime >= this.timeout;
  }

  private onSuccess(): void {
    this.failureCount = 0;
    this.state = CircuitState.CLOSED;
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    
    if (this.failureCount >= this.failureThreshold) {
      this.state = CircuitState.OPEN;
    }
  }

  getState(): CircuitState {
    return this.state;
  }

  getFailureCount(): number {
    return this.failureCount;
  }
}

// ============================================================================
// Unified Bot Communication Service
// ============================================================================

class UnifiedBotCommunicationService {
  private static instance: UnifiedBotCommunicationService;
  private serviceRegistry: ServiceRegistry;
  private circuitBreakers: Map<string, CircuitBreaker> = new Map();
  private requestCache: Map<string, { response: UnifiedResponse; timestamp: number }> = new Map();
  private readonly cacheTimeout: number = 5000; // 5 seconds
  private readonly maxCacheSize: number = 1000;

  private constructor() {
    this.serviceRegistry = new ServiceRegistry();
    this.initializeServices();
    this.initializeCircuitBreakers();
  }

  public static getInstance(): UnifiedBotCommunicationService {
    if (!UnifiedBotCommunicationService.instance) {
      UnifiedBotCommunicationService.instance = new UnifiedBotCommunicationService();
    }
    return UnifiedBotCommunicationService.instance;
  }

  private initializeServices(): void {
    // Register services for different event types
    this.serviceRegistry.register('get_status', 'StatusService');
    this.serviceRegistry.register('update_status', 'StatusService');
    this.serviceRegistry.register('calculate_risk', 'RiskService');
    this.serviceRegistry.register('update_risk_limits', 'RiskService');
    this.serviceRegistry.register('get_risk_metrics', 'RiskService');
    this.serviceRegistry.register('generate_signal', 'SignalService');
    this.serviceRegistry.register('get_signals', 'SignalService');
    this.serviceRegistry.register('update_signal_config', 'SignalService');
    this.serviceRegistry.register('execute_trade', 'ExecutionService');
    this.serviceRegistry.register('get_trades', 'ExecutionService');
    this.serviceRegistry.register('cancel_trade', 'ExecutionService');
    this.serviceRegistry.register('get_ml_status', 'MLService');
    this.serviceRegistry.register('update_ml_model', 'MLService');
    this.serviceRegistry.register('get_ml_predictions', 'MLService');
    this.serviceRegistry.register('get_market_data', 'DataService');
    this.serviceRegistry.register('subscribe_data', 'DataService');
    this.serviceRegistry.register('unsubscribe_data', 'DataService');
  }

  private initializeCircuitBreakers(): void {
    const services = this.serviceRegistry.listServices();
    for (const serviceName of Object.values(services)) {
      this.circuitBreakers.set(serviceName, new CircuitBreaker(5, 60000));
    }
  }

  /**
   * Send a unified request to the appropriate service
   */
  public async sendRequest(request: UnifiedRequest): Promise<UnifiedResponse> {
    const startTime = Date.now();
    
    try {
      // Generate request ID if not provided
      if (!request.request_id) {
        request.request_id = this.generateRequestId();
      }

      // Set timestamp if not provided
      if (!request.timestamp) {
        request.timestamp = new Date().toISOString();
      }

      // Check cache first
      const cacheKey = this.getCacheKey(request);
      const cached = this.requestCache.get(cacheKey);
      if (cached && this.isCacheValid(cached.timestamp)) {
        return cached.response;
      }

      // Get service for this event type
      const serviceName = this.serviceRegistry.getService(request.event);
      if (!serviceName) {
        return this.createErrorResponse(
          request.request_id,
          'SERVICE_NOT_FOUND',
          `No service registered for event: ${request.event}`,
          { event: request.event }
        );
      }

      // Get circuit breaker for the service
      const circuitBreaker = this.circuitBreakers.get(serviceName);
      if (!circuitBreaker) {
        return this.createErrorResponse(
          request.request_id,
          'CIRCUIT_BREAKER_NOT_FOUND',
          `No circuit breaker found for service: ${serviceName}`,
          { service: serviceName }
        );
      }

      // Execute request with circuit breaker protection
      const response = await circuitBreaker.execute(async () => {
        return await this.executeRequest(request);
      });

      // Cache successful response
      if (response.success) {
        this.cacheResponse(cacheKey, response);
      }

      // Update execution time
      response.execution_time_ms = Date.now() - startTime;

      return response;

    } catch (error) {
      const executionTime = Date.now() - startTime;
      
      console.error('Unified request failed:', error);
      
      return this.createErrorResponse(
        request.request_id || this.generateRequestId(),
        'REQUEST_FAILED',
        error instanceof Error ? error.message : 'Unknown error',
        { event: request.event },
        executionTime
      );
    }
  }

  /**
   * Execute the actual request
   */
  private async executeRequest(request: UnifiedRequest): Promise<UnifiedResponse> {
    try {
      const response = await APIService.post('api/unified/request', request);
      
      if (response?.data) {
        return response.data as UnifiedResponse;
      }
      
      throw new Error('No response data received');
    } catch (error) {
      throw new Error(`Request execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get bot status (convenience method)
   */
  public async getBotStatus(): Promise<UnifiedResponse> {
    return this.sendRequest({
      event: 'get_status',
      version: 'v1',
      payload: {}
    });
  }

  /**
   * Calculate risk (convenience method)
   */
  public async calculateRisk(symbol: string, positionSize: number, accountBalance: number): Promise<UnifiedResponse> {
    return this.sendRequest({
      event: 'calculate_risk',
      version: 'v1',
      payload: {
        symbol,
        position_size: positionSize,
        account_balance: accountBalance
      }
    });
  }

  /**
   * Generate signal (convenience method)
   */
  public async generateSignal(symbol: string, strategy: string = 'ICT_SMC'): Promise<UnifiedResponse> {
    return this.sendRequest({
      event: 'generate_signal',
      version: 'v1',
      payload: {
        symbol,
        strategy
      }
    });
  }

  /**
   * Execute trade (convenience method)
   */
  public async executeTrade(signalId: string, symbol: string, action: string, size: number, price: number): Promise<UnifiedResponse> {
    return this.sendRequest({
      event: 'execute_trade',
      version: 'v1',
      payload: {
        signal_id: signalId,
        symbol,
        action,
        size,
        price
      }
    });
  }

  /**
   * Get gateway health status
   */
  public async getGatewayHealth(): Promise<GatewayHealth> {
    try {
      const response = await APIService.get('unified/health');
      return response.data as GatewayHealth;
    } catch (error) {
      console.error('Failed to get gateway health:', error);
      throw error;
    }
  }

  /**
   * Get service metrics
   */
  public async getMetrics(): Promise<Record<string, any>> {
    try {
      const response = await APIService.get('unified/metrics');
      return response.data;
    } catch (error) {
      console.error('Failed to get metrics:', error);
      throw error;
    }
  }

  /**
   * List all registered services
   */
  public async listServices(): Promise<Record<string, string>> {
    try {
      const response = await APIService.get('unified/services');
      return response.data.services;
    } catch (error) {
      console.error('Failed to list services:', error);
      throw error;
    }
  }

  /**
   * Check health of a specific service
   */
  public async checkServiceHealth(serviceName: string): Promise<ServiceHealth> {
    return this.serviceRegistry.checkServiceHealth(serviceName);
  }

  /**
   * Check health of all services
   */
  public async checkAllServicesHealth(): Promise<Record<string, boolean>> {
    return this.serviceRegistry.checkAllServices();
  }

  /**
   * Get circuit breaker status for all services
   */
  public getCircuitBreakerStatus(): Record<string, { state: string; failure_count: number }> {
    const status: Record<string, { state: string; failure_count: number }> = {};
    
    for (const [serviceName, circuitBreaker] of this.circuitBreakers) {
      status[serviceName] = {
        state: circuitBreaker.getState(),
        failure_count: circuitBreaker.getFailureCount()
      };
    }
    
    return status;
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getCacheKey(request: UnifiedRequest): string {
    return `${request.event}_${JSON.stringify(request.payload)}`;
  }

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheTimeout;
  }

  private cacheResponse(key: string, response: UnifiedResponse): void {
    // Remove oldest entries if cache is full
    if (this.requestCache.size >= this.maxCacheSize) {
      const oldestKey = this.requestCache.keys().next().value;
      this.requestCache.delete(oldestKey);
    }
    
    this.requestCache.set(key, {
      response,
      timestamp: Date.now()
    });
  }

  private createErrorResponse(
    requestId: string,
    code: string,
    message: string,
    details?: Record<string, any>,
    executionTime: number = 0
  ): UnifiedResponse {
    return {
      success: false,
      error: {
        code,
        message,
        details
      },
      request_id: requestId,
      timestamp: new Date().toISOString(),
      version: 'v1',
      execution_time_ms: executionTime
    };
  }

  /**
   * Clear request cache
   */
  public clearCache(): void {
    this.requestCache.clear();
  }

  /**
   * Get cache statistics
   */
  public getCacheStats(): { size: number; max_size: number; hit_rate: number } {
    return {
      size: this.requestCache.size,
      max_size: this.maxCacheSize,
      hit_rate: 0 // TODO: Implement hit rate tracking
    };
  }
}

// ============================================================================
// Export
// ============================================================================

export const unifiedBotCommunicationService = UnifiedBotCommunicationService.getInstance();
export default unifiedBotCommunicationService;
