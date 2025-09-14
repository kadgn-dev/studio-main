/**
 * Unified API Client for NeuraTradic Bot Engine
 * 
 * Centralized client for all API calls to the bot engine.
 * Replaces scattered service calls with single, consistent interface.
 */

import { API_CONFIG } from './api-config';

export interface UnifiedRequest {
  event: string;
  version?: string;
  payload?: Record<string, any>;
  request_id?: string;
  timestamp?: string;
  user_id?: string;
  session_id?: string;
  correlation_id?: string;
}

export interface UnifiedResponse {
  success: boolean;
  data?: any;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  request_id: string;
  timestamp: string;
  version: string;
  execution_time_ms: number;
}

export interface WebSocketMessage {
  type: string;
  event?: string;
  data?: any;
  timestamp: string;
  client_id?: string;
}

export class UnifiedAPIClient {
  private baseURL: string;
  private wsConnection: WebSocket | null = null;
  private wsClientId: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageHandlers: Map<string, (data: any) => void> = new Map();
  private isConnected = false;
  private lastStatusUpdate: number = 0;

  constructor(baseURL: string = API_CONFIG.BOT_ENGINE_URL) {
    this.baseURL = baseURL;
    this.wsClientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Make a unified API request
   */
  async request(request: UnifiedRequest): Promise<UnifiedResponse> {
    try {
      const response = await fetch(`${this.baseURL}/api/unified/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...request,
          request_id: request.request_id || this.generateRequestId(),
          timestamp: request.timestamp || new Date().toISOString(),
          version: request.version || 'v1'
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result: UnifiedResponse = await response.json();
      return result;
    } catch (error) {
      console.error('Unified API request failed:', error);
      throw error;
    }
  }

  /**
   * Get bot status
   */
  async getBotStatus(): Promise<UnifiedResponse> {
    return this.request({
      event: 'GET_STATUS',
      payload: {}
    });
  }

  /**
   * Update bot status
   */
  async updateBotStatus(status: Record<string, any>): Promise<UnifiedResponse> {
    return this.request({
      event: 'UPDATE_STATUS',
      payload: { status }
    });
  }

  /**
   * Execute a trade
   */
  async executeTrade(trade: Record<string, any>): Promise<UnifiedResponse> {
    return this.request({
      event: 'EXECUTE_TRADE',
      payload: { trade }
    });
  }

  /**
   * Get health status
   */
  async getHealthStatus(): Promise<UnifiedResponse> {
    return this.request({
      event: 'GET_STATUS',
      payload: { health_check: true }
    });
  }

  /**
   * Subscribe to data updates
   */
  async subscribeToData(events: string[]): Promise<UnifiedResponse> {
    return this.request({
      event: 'SUBSCRIBE_DATA',
      payload: { 
        client_id: this.wsClientId,
        events 
      }
    });
  }

  /**
   * Unsubscribe from data updates
   */
  async unsubscribeFromData(events: string[]): Promise<UnifiedResponse> {
    return this.request({
      event: 'UNSUBSCRIBE_DATA',
      payload: { 
        client_id: this.wsClientId,
        events 
      }
    });
  }

  /**
   * Connect to WebSocket
   */
  connectWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const wsUrl = `${this.baseURL.replace('http', 'ws')}/ws/unified/${this.wsClientId}`;
        this.wsConnection = new WebSocket(wsUrl);

        this.wsConnection.onopen = () => {
          console.log('✅ WebSocket connected:', wsUrl);
          this.isConnected = true;
          this.reconnectAttempts = 0;
          resolve();
        };

        this.wsConnection.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleWebSocketMessage(message);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.wsConnection.onclose = (event) => {
          console.log('❌ WebSocket closed:', event.code, event.reason);
          this.isConnected = false;
          this.handleReconnect();
        };

        this.wsConnection.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          reject(error);
        };

      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect WebSocket
   */
  disconnectWebSocket(): void {
    if (this.wsConnection) {
      this.wsConnection.close(1000, 'Client disconnect');
      this.wsConnection = null;
      this.isConnected = false;
    }
  }

  /**
   * Send WebSocket message
   */
  sendWebSocketMessage(message: Partial<WebSocketMessage>): void {
    if (this.wsConnection && this.isConnected) {
      const fullMessage: WebSocketMessage = {
        type: message.type || 'message',
        event: message.event,
        data: message.data,
        timestamp: new Date().toISOString(),
        client_id: this.wsClientId,
        ...message
      };

      this.wsConnection.send(JSON.stringify(fullMessage));
    } else {
      console.warn('WebSocket not connected, cannot send message');
    }
  }

  /**
   * Subscribe to specific events via WebSocket
   */
  subscribeToEvents(events: string[]): void {
    this.sendWebSocketMessage({
      type: 'subscribe',
      data: { events }
    });
  }

  /**
   * Unsubscribe from specific events via WebSocket
   */
  unsubscribeFromEvents(events: string[]): void {
    this.sendWebSocketMessage({
      type: 'unsubscribe',
      data: { events }
    });
  }

  /**
   * Send ping to WebSocket
   */
  ping(): void {
    this.sendWebSocketMessage({
      type: 'ping'
    });
  }

  /**
   * Register message handler
   */
  onMessage(type: string, handler: (data: any) => void): void {
    this.messageHandlers.set(type, handler);
  }

  /**
   * Remove message handler
   */
  offMessage(type: string): void {
    this.messageHandlers.delete(type);
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): { isConnected: boolean; clientId: string } {
    return {
      isConnected: this.isConnected,
      clientId: this.wsClientId
    };
  }

  /**
   * Handle WebSocket message with throttling
   */
  private handleWebSocketMessage(message: WebSocketMessage): void {
    console.debug('WebSocket message received:', message.type, message);

    // Throttle rapid status updates to prevent performance issues
    if (message.type === 'BOT_STATUS_UPDATE') {
      const now = Date.now();
      if (this.lastStatusUpdate && (now - this.lastStatusUpdate) < 100) {
        return; // Skip if less than 100ms since last status update
      }
      this.lastStatusUpdate = now;
    }

    // Call registered handlers
    const handler = this.messageHandlers.get(message.type);
    if (handler) {
      try {
        handler(message.data);
      } catch (error) {
        console.error('Error in message handler:', error);
      }
    }

    // Handle specific message types
    switch (message.type) {
      case 'BOT_STATUS_UPDATE':
        const statusHandler = this.messageHandlers.get('status');
        if (statusHandler) {
          try {
            statusHandler(message.data);
          } catch (error) {
            console.error('Error in status handler:', error);
          }
        }
        break;
      
      case 'connection_established':
        console.log('✅ WebSocket connection established');
        break;
      
      case 'pong':
        console.debug('💓 Pong received');
        break;
      
      case 'error':
        console.error('❌ WebSocket error:', message.data);
        break;
      
      default:
        console.debug('ℹ️ Unhandled WebSocket message type:', message.type);
        break;
    }
  }

  /**
   * Handle WebSocket reconnection
   */
  private handleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`🔄 Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connectWebSocket().catch(error => {
          console.error('Reconnection failed:', error);
        });
      }, delay);
    } else {
      console.error('❌ Max reconnection attempts reached');
    }
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Create singleton instance
export const unifiedAPIClient = new UnifiedAPIClient();

// Export convenience functions
export const getBotStatus = () => unifiedAPIClient.getBotStatus();
export const updateBotStatus = (status: Record<string, any>) => unifiedAPIClient.updateBotStatus(status);
export const executeTrade = (trade: Record<string, any>) => unifiedAPIClient.executeTrade(trade);
export const getHealthStatus = () => unifiedAPIClient.getHealthStatus();
export const connectWebSocket = () => unifiedAPIClient.connectWebSocket();
export const disconnectWebSocket = () => unifiedAPIClient.disconnectWebSocket();
export const subscribeToEvents = (events: string[]) => unifiedAPIClient.subscribeToEvents(events);
export const unsubscribeFromEvents = (events: string[]) => unifiedAPIClient.unsubscribeFromEvents(events);
export const onMessage = (type: string, handler: (data: any) => void) => unifiedAPIClient.onMessage(type, handler);
export const offMessage = (type: string) => unifiedAPIClient.offMessage(type);
export const getConnectionStatus = () => unifiedAPIClient.getConnectionStatus();

export default unifiedAPIClient;
