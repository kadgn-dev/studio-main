/**
 * Execution Management Service
 * 
 * Provides comprehensive service for managing execution components,
 * including configuration management, batch processing, and real-time monitoring.
 */

import { APIService } from '@/lib/api';
import { websocketManager, connectExecutionWebSocket } from '@/lib/websocket-manager';

export interface ExecutionConfig {
  mode: string;
  signal_path: string;
  ack_dir: string;
  default_lot_size: number;
  max_retries: number;
  execution_timeout: number;
  batch_size: number;
  async_execution: boolean;
  enable_metrics: boolean;
  version: string;
  created_at: string;
  updated_at: string;
}

export interface ExecutionMetrics {
  total_batches: number;
  successful_batches: number;
  failed_batches: number;
  total_orders: number;
  successful_orders: number;
  failed_orders: number;
  average_batch_size: number;
  average_execution_time: number;
  netting_efficiency: number;
  success_rate: number;
  error_rate: number;
}

export interface BatchOrderRequest {
  symbol: string;
  side: 'buy' | 'sell';
  volume: number;
  order_type?: 'market' | 'limit';
  price?: number;
  stop_loss?: number;
  take_profit?: number;
  comment?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

export interface ExecutionMode {
  name: string;
  description: string;
  capabilities: {
    supports_batch: boolean;
    supports_real_time: boolean;
    latency: string;
    reliability: string;
    throughput: string;
    fallback_enabled?: boolean;
    adaptive_selection?: boolean;
  };
}

export interface ConfigChange {
  timestamp: string;
  field: string;
  old_value: any;
  new_value: any;
  changed_by: string;
  reason: string;
}

export interface BatchResult {
  batch_id: string;
  success: boolean;
  processed_orders: number;
  successful_orders: number;
  failed_orders: number;
  execution_time: number;
  errors: string[];
}

export interface ExecutionHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  health_score: number;
  config_healthy: boolean;
  config_issues: string[];
  batch_metrics: ExecutionMetrics;
  timestamp: string;
}

export class ExecutionManagementService {
  private apiService: APIService;
  private connectionId: string = 'execution-management';
  private unsubscribeFunctions: Map<string, () => void> = new Map();

  constructor() {
    this.apiService = new APIService();
  }

  // Configuration Management
  async getExecutionConfig(): Promise<ExecutionConfig> {
    try {
      const response = await this.apiService.get('/execution/config');
      return response.data;
    } catch (error) {
      console.error('Failed to get execution config:', error);
      throw error;
    }
  }

  async updateExecutionConfig(
    updates: Record<string, any>,
    changedBy: string = 'dashboard',
    reason: string = ''
  ): Promise<boolean> {
    try {
      const response = await this.apiService.post('/execution/config/update', {
        updates,
        changed_by: changedBy,
        reason
      });
      return response.success;
    } catch (error) {
      console.error('Failed to update execution config:', error);
      throw error;
    }
  }

  async getConfigHistory(limit: number = 100): Promise<ConfigChange[]> {
    try {
      const response = await this.apiService.get(`/execution/config/history?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get config history:', error);
      throw error;
    }
  }

  async rollbackConfig(steps: number = 1, changedBy: string = 'dashboard'): Promise<boolean> {
    try {
      const response = await this.apiService.post('/execution/config/rollback', {
        steps,
        changed_by: changedBy
      });
      return response.success;
    } catch (error) {
      console.error('Failed to rollback config:', error);
      throw error;
    }
  }

  async validateConfig(): Promise<{ valid: boolean; issues: string[] }> {
    try {
      const response = await this.apiService.get('/execution/config/validate');
      return response.data;
    } catch (error) {
      console.error('Failed to validate config:', error);
      throw error;
    }
  }

  // Batch Processing
  async submitBatchOrder(order: BatchOrderRequest): Promise<{ order_id: string; status: string }> {
    try {
      const response = await this.apiService.post('/execution/batch/submit', order);
      return response.data;
    } catch (error) {
      console.error('Failed to submit batch order:', error);
      throw error;
    }
  }

  async flushPendingOrders(): Promise<{ processed_orders: number }> {
    try {
      const response = await this.apiService.post('/execution/batch/flush');
      return response.data;
    } catch (error) {
      console.error('Failed to flush pending orders:', error);
      throw error;
    }
  }

  async getBatchMetrics(): Promise<ExecutionMetrics> {
    try {
      const response = await this.apiService.get('/execution/batch/metrics');
      return response.data;
    } catch (error) {
      console.error('Failed to get batch metrics:', error);
      throw error;
    }
  }

  async getBatchHistory(limit: number = 100): Promise<BatchResult[]> {
    try {
      const response = await this.apiService.get(`/execution/batch/history?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get batch history:', error);
      throw error;
    }
  }

  // Execution Modes
  async getAvailableModes(): Promise<Record<string, ExecutionMode>> {
    try {
      const response = await this.apiService.get('/execution/modes');
      return response.data;
    } catch (error) {
      console.error('Failed to get available modes:', error);
      throw error;
    }
  }

  async testExecutionMode(
    mode: string,
    strategy?: string,
    config: Record<string, any> = {}
  ): Promise<any> {
    try {
      const response = await this.apiService.post('/execution/modes/test', {
        mode,
        strategy,
        config
      });
      return response.data;
    } catch (error) {
      console.error('Failed to test execution mode:', error);
      throw error;
    }
  }

  // Health and Status
  async getExecutionHealth(): Promise<ExecutionHealth> {
    try {
      const response = await this.apiService.get('/execution/health');
      return response.data;
    } catch (error) {
      console.error('Failed to get execution health:', error);
      throw error;
    }
  }

  async getExecutionStatus(): Promise<any> {
    try {
      const response = await this.apiService.get('/execution/status');
      return response.data;
    } catch (error) {
      console.error('Failed to get execution status:', error);
      throw error;
    }
  }

  // WebSocket Connection Management
  async connectWebSocket(clientId: string = 'dashboard'): Promise<void> {
    try {
      await connectExecutionWebSocket(clientId);
      console.log('Execution WebSocket connected via centralized manager');
      
      // Subscribe to required events
      this.subscribe('metrics');
      this.subscribe('batch_updates');
      this.subscribe('config_updates');
    } catch (error) {
      console.error('Failed to connect Execution WebSocket:', error);
    }
  }

  private attemptReconnect(clientId: string): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
      
      setTimeout(() => {
        this.connectWebSocket(clientId);
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  private handleWebSocketMessage(message: any): void {
    const { type, data } = message;
    
    // Notify listeners based on message type
    const listeners = this.listeners.get(type);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          console.error('Error in WebSocket listener:', error);
        }
      });
    }
  }

  subscribe(eventType: string, callback: (data: any) => void): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);

    // Send subscription message to WebSocket
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'subscribe',
        subscription_type: eventType
      }));
    }
  }

  unsubscribe(eventType: string, callback: (data: any) => void): void {
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.delete(callback);
      if (listeners.size === 0) {
        this.listeners.delete(eventType);
      }
    }

    // Send unsubscription message to WebSocket
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'unsubscribe',
        subscription_type: eventType
      }));
    }
  }

  // WebSocket specific methods
  async getBatchMetricsViaWebSocket(): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'get_batch_metrics'
      }));
    }
  }

  async getBatchHistoryViaWebSocket(limit: number = 100): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'get_batch_history',
        limit
      }));
    }
  }

  async flushOrdersViaWebSocket(): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'flush_orders'
      }));
    }
  }

  async getConfigViaWebSocket(): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'get_config'
      }));
    }
  }

  async getConfigHistoryViaWebSocket(limit: number = 100): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'get_config_history',
        limit
      }));
    }
  }

  async validateConfigViaWebSocket(): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'validate_config'
      }));
    }
  }

  disconnect(): void {
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }
    this.listeners.clear();
  }

  // Utility methods
  isConnected(): boolean {
    return this.websocket !== null && this.websocket.readyState === WebSocket.OPEN;
  }

  getConnectionState(): string {
    if (!this.websocket) return 'disconnected';
    
    switch (this.websocket.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      case WebSocket.CLOSING:
        return 'closing';
      case WebSocket.CLOSED:
        return 'closed';
      default:
        return 'unknown';
    }
  }
}

// Export singleton instance
export const executionManagementService = new ExecutionManagementService();
