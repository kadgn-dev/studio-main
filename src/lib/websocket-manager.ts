/**
 * Centralized WebSocket Manager
 * 
 * This module provides a single point of WebSocket management for the entire application.
 * All WebSocket connections must go through this manager to prevent memory leaks and
 * ensure proper connection lifecycle management.
 */

import { API_CONFIG } from './api-config';

export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp?: string;
}

export interface WebSocketConnection {
  id: string;
  url: string;
  ws: WebSocket;
  isConnected: boolean;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  reconnectInterval: number;
  listeners: Map<string, Set<(data: any) => void>>;
  lastHeartbeat: number;
  heartbeatInterval: number;
}

class WebSocketManager {
  private static instance: WebSocketManager;
  private connections: Map<string, WebSocketConnection> = new Map();
  private reconnectTimeouts: Map<string, NodeJS.Timeout> = new Map();
  private heartbeatIntervals: Map<string, NodeJS.Timeout> = new Map();
  private readonly defaultMaxReconnectAttempts = 5;
  private readonly defaultReconnectInterval = 5000; // 5 seconds
  private readonly defaultHeartbeatInterval = 30000; // 30 seconds

  private constructor() {
    // Cleanup on page unload
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.disconnectAll();
      });
    }
  }

  public static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager();
    }
    return WebSocketManager.instance;
  }

  /**
   * Create or get an existing WebSocket connection
   */
  public connect(
    id: string,
    url: string,
    options: {
      maxReconnectAttempts?: number;
      reconnectInterval?: number;
      heartbeatInterval?: number;
    } = {}
  ): Promise<WebSocketConnection> {
    return new Promise((resolve, reject) => {
      // Return existing connection if available and connected
      const existing = this.connections.get(id);
      if (existing && existing.isConnected) {
        resolve(existing);
        return;
      }

      // Clean up existing connection if disconnected
      if (existing) {
        this.disconnect(id);
      }

      try {
        const ws = new WebSocket(url);
        const connection: WebSocketConnection = {
          id,
          url,
          ws,
          isConnected: false,
          reconnectAttempts: 0,
          maxReconnectAttempts: options.maxReconnectAttempts || this.defaultMaxReconnectAttempts,
          reconnectInterval: options.reconnectInterval || this.defaultReconnectInterval,
          heartbeatInterval: options.heartbeatInterval || this.defaultHeartbeatInterval,
          listeners: new Map(),
          lastHeartbeat: Date.now(),
        };

        this.connections.set(id, connection);

        ws.onopen = () => {
          console.log(`✅ WebSocket connected: ${id}`);
          connection.isConnected = true;
          connection.reconnectAttempts = 0;
          this.startHeartbeat(id);
          resolve(connection);
        };

        ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(id, message);
          } catch (error) {
            console.error(`❌ Failed to parse WebSocket message for ${id}:`, error);
          }
        };

        ws.onclose = (event) => {
          console.log(`🔌 WebSocket disconnected: ${id}`, event.code, event.reason);
          connection.isConnected = false;
          this.stopHeartbeat(id);
          this.attemptReconnect(id);
        };

        ws.onerror = (error) => {
          console.error(`❌ WebSocket error for ${id}:`, error);
          reject(error);
        };

      } catch (error) {
        console.error(`❌ Failed to create WebSocket connection for ${id}:`, error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect a specific WebSocket connection
   */
  public disconnect(id: string): void {
    const connection = this.connections.get(id);
    if (!connection) return;

    console.log(`🔌 Disconnecting WebSocket: ${id}`);
    
    // Clear timeouts
    const reconnectTimeout = this.reconnectTimeouts.get(id);
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout);
      this.reconnectTimeouts.delete(id);
    }

    // Stop heartbeat
    this.stopHeartbeat(id);

    // Close WebSocket
    if (connection.ws.readyState === WebSocket.OPEN || connection.ws.readyState === WebSocket.CONNECTING) {
      connection.ws.close(1000, 'Manual disconnect');
    }

    // Remove from connections
    this.connections.delete(id);
  }

  /**
   * Disconnect all WebSocket connections
   */
  public disconnectAll(): void {
    console.log('🔌 Disconnecting all WebSocket connections...');
    for (const id of this.connections.keys()) {
      this.disconnect(id);
    }
  }

  /**
   * Subscribe to messages for a specific connection
   */
  public subscribe(
    connectionId: string,
    messageType: string,
    callback: (data: any) => void
  ): () => void {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      console.warn(`⚠️ Connection ${connectionId} not found for subscription`);
      return () => {};
    }

    if (!connection.listeners.has(messageType)) {
      connection.listeners.set(messageType, new Set());
    }
    connection.listeners.get(messageType)!.add(callback);

    // Return unsubscribe function
    return () => {
      const listeners = connection.listeners.get(messageType);
      if (listeners) {
        listeners.delete(callback);
        if (listeners.size === 0) {
          connection.listeners.delete(messageType);
        }
      }
    };
  }

  /**
   * Send a message through a specific connection
   */
  public send(connectionId: string, message: WebSocketMessage): boolean {
    const connection = this.connections.get(connectionId);
    if (!connection || !connection.isConnected) {
      console.warn(`⚠️ Connection ${connectionId} not available for sending message`);
      return false;
    }

    try {
      connection.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error(`❌ Failed to send message through ${connectionId}:`, error);
      return false;
    }
  }

  /**
   * Get connection status
   */
  public getConnectionStatus(connectionId: string): { isConnected: boolean; reconnectAttempts: number } | null {
    const connection = this.connections.get(connectionId);
    if (!connection) return null;

    return {
      isConnected: connection.isConnected,
      reconnectAttempts: connection.reconnectAttempts,
    };
  }

  /**
   * Get all connection statuses
   */
  public getAllConnectionStatuses(): Record<string, { isConnected: boolean; reconnectAttempts: number }> {
    const statuses: Record<string, { isConnected: boolean; reconnectAttempts: number }> = {};
    for (const [id, connection] of this.connections) {
      statuses[id] = {
        isConnected: connection.isConnected,
        reconnectAttempts: connection.reconnectAttempts,
      };
    }
    return statuses;
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(connectionId: string, message: WebSocketMessage): void {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    // Update last heartbeat
    connection.lastHeartbeat = Date.now();

    // Notify listeners
    const listeners = connection.listeners.get(message.type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(message.data);
        } catch (error) {
          console.error(`❌ Error in WebSocket listener for ${connectionId}:`, error);
        }
      });
    }
  }

  /**
   * Attempt to reconnect a WebSocket connection
   */
  private attemptReconnect(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    if (connection.reconnectAttempts >= connection.maxReconnectAttempts) {
      console.error(`❌ Max reconnection attempts reached for ${connectionId}`);
      this.connections.delete(connectionId);
      return;
    }

    connection.reconnectAttempts++;
    console.log(`🔄 Attempting reconnection ${connection.reconnectAttempts}/${connection.maxReconnectAttempts} for ${connectionId}`);

    const timeout = setTimeout(() => {
      this.connect(connectionId, connection.url, {
        maxReconnectAttempts: connection.maxReconnectAttempts,
        reconnectInterval: connection.reconnectInterval,
        heartbeatInterval: connection.heartbeatInterval,
      }).catch(error => {
        console.error(`❌ Reconnection failed for ${connectionId}:`, error);
      });
    }, connection.reconnectInterval);

    this.reconnectTimeouts.set(connectionId, timeout);
  }

  /**
   * Start heartbeat for a connection
   */
  private startHeartbeat(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    const interval = setInterval(() => {
      if (!connection.isConnected) {
        clearInterval(interval);
        return;
      }

      const now = Date.now();
      if (now - connection.lastHeartbeat > connection.heartbeatInterval * 2) {
        console.warn(`⚠️ Heartbeat timeout for ${connectionId}, reconnecting...`);
        connection.ws.close();
        return;
      }

      // Send ping
      this.send(connectionId, { type: 'ping', data: { timestamp: now } });
    }, connection.heartbeatInterval);

    this.heartbeatIntervals.set(connectionId, interval);
  }

  /**
   * Stop heartbeat for a connection
   */
  private stopHeartbeat(connectionId: string): void {
    const interval = this.heartbeatIntervals.get(connectionId);
    if (interval) {
      clearInterval(interval);
      this.heartbeatIntervals.delete(connectionId);
    }
  }
}

// Export singleton instance
export const websocketManager = WebSocketManager.getInstance();

// Convenience functions for common connections
export const connectBotWebSocket = (clientId: string = 'dashboard') => {
  const url = `${API_CONFIG.BOT_WEBSOCKET_URL}/ws/bot/${clientId}`;
  return websocketManager.connect(`bot-${clientId}`, url);
};

export const connectRiskWebSocket = (clientId: string = 'dashboard') => {
  const url = `${API_CONFIG.BOT_WEBSOCKET_URL}/ws/risk-management/${clientId}`;
  return websocketManager.connect(`risk-${clientId}`, url);
};

export const connectExecutionWebSocket = (clientId: string = 'dashboard') => {
  const url = `${API_CONFIG.BOT_WEBSOCKET_URL}/ws/execution/${clientId}`;
  return websocketManager.connect(`execution-${clientId}`, url);
};

export const connectDataAcquisitionWebSocket = (clientId: string = 'dashboard') => {
  const url = `${API_CONFIG.BOT_WEBSOCKET_URL}/ws/data-acquisition/${clientId}`;
  return websocketManager.connect(`data-${clientId}`, url);
};

export const connectCollaborationWebSocket = (clientId: string = 'dashboard') => {
  const url = `${API_CONFIG.COLLABORATION_WS_URL}/ws/collaboration/${clientId}`;
  return websocketManager.connect(`collaboration-${clientId}`, url);
};

export default websocketManager;
