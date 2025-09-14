/**
 * Data Acquisition Service
 * 
 * Provides comprehensive service for managing data acquisition components,
 * including data source management, streaming configuration, and real-time monitoring.
 */

import { APIService } from '@/lib/api';

export interface DataSource {
  name: string;
  type: string;
  status: 'connected' | 'disconnected' | 'connecting' | 'error';
  capabilities: string[];
  latency: string;
  reliability: string;
}

export interface StreamingConfig {
  symbols: string[];
  timeframes: string[];
  update_interval_ms: number;
  buffer_size: number;
  enable_validation: boolean;
  active_connections: number;
  total_ticks_processed: number;
  average_latency_ms: number;
}

export interface DataQualityConfig {
  enable_duplicate_detection: boolean;
  duplicate_window_seconds: number;
  enable_price_validation: boolean;
  max_price_deviation: number;
  enable_volume_validation: boolean;
  min_volume: number;
  max_volume: number;
}

export interface DataAcquisitionMetrics {
  total_ticks_received: number;
  total_ticks_processed: number;
  total_ticks_failed: number;
  average_latency_ms: number;
  max_latency_ms: number;
  min_latency_ms: number;
  connection_uptime_seconds: number;
  error_rate: number;
  data_quality_score: number;
  active_connections: number;
  throughput_per_second?: number;
  buffer_utilization?: number;
}

export interface LiveDataPoint {
  symbol: string;
  timeframe?: string;
  bid: number;
  ask: number;
  last: number;
  volume: number;
  timestamp: string;
  source: string;
  spread?: number;
}

export interface HistoricalDataPoint {
  symbol: string;
  timeframe: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: string;
}

export interface DataAcquisitionHealth {
  overall_status: 'healthy' | 'degraded' | 'unhealthy';
  data_sources: {
    connected: number;
    total_available: number;
    status: string;
  };
  streaming: {
    active: boolean;
    symbols_count: number;
    timeframes_count: number;
  };
  data_quality: {
    score: number;
    validation_enabled: boolean;
    duplicate_detection_enabled: boolean;
  };
  performance: {
    average_latency_ms: number;
    error_rate: number;
    throughput_per_second: number;
  };
  timestamp: string;
}

export class DataAcquisitionService {
  private apiService: APIService;
  private websocket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  constructor() {
    this.apiService = new APIService();
  }

  // Data Source Management
  async getDataSources(): Promise<Record<string, DataSource>> {
    try {
      const response = await this.apiService.get('/data-acquisition/sources');
      return response.data;
    } catch (error) {
      console.error('Failed to get data sources:', error);
      throw error;
    }
  }

  async connectDataSource(
    sourceType: string,
    config: Record<string, any>,
    enabled: boolean = true
  ): Promise<{ source_id: string; status: string; connected_at: string }> {
    try {
      const response = await this.apiService.post('/data-acquisition/sources/connect', {
        source_type: sourceType,
        config,
        enabled
      });
      return response.data;
    } catch (error) {
      console.error('Failed to connect data source:', error);
      throw error;
    }
  }

  async disconnectDataSource(sourceId: string): Promise<boolean> {
    try {
      const response = await this.apiService.post(`/data-acquisition/sources/${sourceId}/disconnect`);
      return response.success;
    } catch (error) {
      console.error('Failed to disconnect data source:', error);
      throw error;
    }
  }

  async testConnection(sourceType: string, config: Record<string, any>): Promise<{
    success: boolean;
    latency_ms: number;
    error_message?: string;
  }> {
    try {
      const response = await this.apiService.post('/data-acquisition/sources/test-connection', {
        source_type: sourceType,
        config
      });
      return response.data;
    } catch (error) {
      console.error('Failed to test connection:', error);
      throw error;
    }
  }

  // Streaming Configuration
  async getStreamingConfig(): Promise<StreamingConfig> {
    try {
      const response = await this.apiService.get('/data-acquisition/streaming/config');
      return response.data;
    } catch (error) {
      console.error('Failed to get streaming config:', error);
      throw error;
    }
  }

  async updateStreamingConfig(config: Partial<StreamingConfig>): Promise<StreamingConfig> {
    try {
      const response = await this.apiService.post('/data-acquisition/streaming/config', config);
      return response.data;
    } catch (error) {
      console.error('Failed to update streaming config:', error);
      throw error;
    }
  }

  async startStreaming(symbols: string[], timeframes: string[]): Promise<boolean> {
    try {
      const response = await this.apiService.post('/data-acquisition/streaming/start', null, {
        params: {
          symbols: symbols.join(','),
          timeframes: timeframes.join(',')
        }
      });
      return response.success;
    } catch (error) {
      console.error('Failed to start streaming:', error);
      throw error;
    }
  }

  async stopStreaming(): Promise<boolean> {
    try {
      const response = await this.apiService.post('/data-acquisition/streaming/stop');
      return response.success;
    } catch (error) {
      console.error('Failed to stop streaming:', error);
      throw error;
    }
  }

  // Data Quality Management
  async getDataQualityConfig(): Promise<DataQualityConfig> {
    try {
      const response = await this.apiService.get('/data-acquisition/quality/config');
      return response.data;
    } catch (error) {
      console.error('Failed to get data quality config:', error);
      throw error;
    }
  }

  async updateDataQualityConfig(config: Partial<DataQualityConfig>): Promise<DataQualityConfig> {
    try {
      const response = await this.apiService.post('/data-acquisition/quality/config', config);
      return response.data;
    } catch (error) {
      console.error('Failed to update data quality config:', error);
      throw error;
    }
  }

  // Monitoring and Metrics
  async getMetrics(): Promise<DataAcquisitionMetrics> {
    try {
      const response = await this.apiService.get('/data-acquisition/metrics');
      return response.data;
    } catch (error) {
      console.error('Failed to get metrics:', error);
      throw error;
    }
  }

  async getHealth(): Promise<DataAcquisitionHealth> {
    try {
      const response = await this.apiService.get('/data-acquisition/health');
      return response.data;
    } catch (error) {
      console.error('Failed to get health status:', error);
      throw error;
    }
  }

  // Real-time Data
  async getLiveData(symbols?: string[], timeframes?: string[]): Promise<LiveDataPoint[]> {
    try {
      const params = new URLSearchParams();
      if (symbols) params.append('symbols', symbols.join(','));
      if (timeframes) params.append('timeframes', timeframes.join(','));
      
      const response = await this.apiService.get(`/data-acquisition/data/live?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get live data:', error);
      throw error;
    }
  }

  async getHistoricalData(
    symbol: string,
    timeframe: string = '1m',
    count: number = 100,
    startTime?: string,
    endTime?: string
  ): Promise<HistoricalDataPoint[]> {
    try {
      const params = new URLSearchParams({
        symbol,
        timeframe,
        count: count.toString()
      });
      if (startTime) params.append('start_time', startTime);
      if (endTime) params.append('end_time', endTime);
      
      const response = await this.apiService.get(`/data-acquisition/data/history?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get historical data:', error);
      throw error;
    }
  }

  // Configuration Management
  async getConfig(): Promise<Record<string, any>> {
    try {
      const response = await this.apiService.get('/data-acquisition/config');
      return response.data;
    } catch (error) {
      console.error('Failed to get configuration:', error);
      throw error;
    }
  }

  async updateConfig(config: Record<string, any>): Promise<Record<string, any>> {
    try {
      const response = await this.apiService.post('/data-acquisition/config', config);
      return response.data;
    } catch (error) {
      console.error('Failed to update configuration:', error);
      throw error;
    }
  }

  // WebSocket Connection Management
  connectWebSocket(clientId: string = 'dashboard'): void {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      return;
    }

    const wsUrl = `${process.env.NEXT_PUBLIC_BOT_WEBSOCKET_URL || 'ws://localhost:9003'}/ws/data-acquisition/${clientId}`;
    this.websocket = new WebSocket(wsUrl);

    this.websocket.onopen = () => {
      console.log('Data Acquisition WebSocket connected');
      this.reconnectAttempts = 0;
      this.subscribe('metrics');
      this.subscribe('live_data');
      this.subscribe('connections');
    };

    this.websocket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleWebSocketMessage(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    this.websocket.onclose = () => {
      console.log('Data Acquisition WebSocket disconnected');
      this.websocket = null;
      this.attemptReconnect(clientId);
    };

    this.websocket.onerror = (error) => {
      console.error('Data Acquisition WebSocket error:', error);
    };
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
  async startStreamingViaWebSocket(symbols: string[], timeframes: string[]): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'start_streaming',
        symbols,
        timeframes
      }));
    }
  }

  async stopStreamingViaWebSocket(): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'stop_streaming'
      }));
    }
  }

  async subscribeToSymbols(symbols: string[], timeframes: string[]): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'subscribe_symbols',
        symbols,
        timeframes
      }));
    }
  }

  async getLiveDataViaWebSocket(symbols: string[]): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'get_live_data',
        symbols
      }));
    }
  }

  async getMetricsViaWebSocket(): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'get_metrics'
      }));
    }
  }

  async getHealthViaWebSocket(): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'get_health'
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
export const dataAcquisitionService = new DataAcquisitionService();
