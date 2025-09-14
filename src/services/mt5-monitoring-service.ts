/**
 * MT5 Monitoring Service
 * 
 * Real-time data service that connects the Enhanced EA Adapter with the dashboard.
 * Provides live updates for MT5 health, account, and performance metrics.
 */

import type { MT5MonitoringData, MT5HealthStatus, MT5AccountInfo, MT5PerformanceMetrics } from '../components/mt5-monitoring-widget';

export interface MT5MonitoringServiceConfig {
  updateInterval: number; // milliseconds
  retryInterval: number;  // milliseconds
  maxRetries: number;
  endpoint: string;
}

export class MT5MonitoringService {
  private config: MT5MonitoringServiceConfig;
  private updateTimer: NodeJS.Timeout | null = null;
  private retryCount = 0;
  private isConnected = false;
  private listeners: Set<(data: MT5MonitoringData) => void> = new Set();
  private lastData: MT5MonitoringData | null = null;

  constructor(config: Partial<MT5MonitoringServiceConfig> = {}) {
    this.config = {
      updateInterval: 5000, // 5 seconds
      retryInterval: 10000, // 10 seconds
      maxRetries: 3,
      endpoint: '/api/mt5/monitoring',
      ...config
    };
  }

  /**
   * Start the monitoring service
   */
  async start(): Promise<void> {
    console.log('🚀 Starting MT5 Monitoring Service...');
    
    try {
      // Initial data fetch
      await this.fetchData();
      
      // Start periodic updates
      this.startPeriodicUpdates();
      
      this.isConnected = true;
      console.log('✅ MT5 Monitoring Service started successfully');
      
    } catch (error) {
      console.error('❌ Failed to start MT5 Monitoring Service:', error);
      this.scheduleRetry();
    }
  }

  /**
   * Stop the monitoring service
   */
  stop(): void {
    console.log('🛑 Stopping MT5 Monitoring Service...');
    
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
    
    this.isConnected = false;
    this.retryCount = 0;
    console.log('✅ MT5 Monitoring Service stopped');
  }

  /**
   * Subscribe to data updates
   */
  subscribe(callback: (data: MT5MonitoringData) => void): () => void {
    this.listeners.add(callback);
    
    // Send current data immediately if available
    if (this.lastData) {
      callback(this.lastData);
    }
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Manually refresh data
   */
  async refresh(): Promise<MT5MonitoringData | null> {
    try {
      const data = await this.fetchData();
      return data;
    } catch (error) {
      console.error('❌ Failed to refresh MT5 data:', error);
      return null;
    }
  }

  /**
   * Attempt to reconnect to MT5
   */
  async reconnect(): Promise<boolean> {
    console.log('🔄 Attempting to reconnect to MT5...');
    
    try {
      const response = await fetch(`${this.config.endpoint}/reconnect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ MT5 reconnection successful:', result);
        
        // Refresh data after reconnection
        await this.fetchData();
        return true;
      } else {
        console.error('❌ MT5 reconnection failed:', response.statusText);
        return false;
      }
    } catch (error) {
      console.error('❌ MT5 reconnection error:', error);
      return false;
    }
  }

  /**
   * Get current connection status
   */
  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Fetch data from the MT5 monitoring API
   */
  private async fetchData(): Promise<MT5MonitoringData> {
    try {
      const response = await fetch(this.config.endpoint, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: MT5MonitoringData = await response.json();
      
      // Validate data structure
      this.validateData(data);
      
      // Update last data and notify listeners
      this.lastData = data;
      this.notifyListeners(data);
      
      // Reset retry count on successful fetch
      this.retryCount = 0;
      
      return data;
      
    } catch (error) {
      console.error('❌ Failed to fetch MT5 data:', error);
      this.retryCount++;
      
      if (this.retryCount >= this.config.maxRetries) {
        console.error('❌ Max retries reached, stopping service');
        this.stop();
      }
      
      throw error;
    }
  }

  /**
   * Start periodic data updates
   */
  private startPeriodicUpdates(): void {
    this.updateTimer = setInterval(async () => {
      try {
        await this.fetchData();
      } catch (error) {
        console.error('❌ Periodic update failed:', error);
        this.scheduleRetry();
      }
    }, this.config.updateInterval);
  }

  /**
   * Schedule a retry attempt
   */
  private scheduleRetry(): void {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
    }
    
    this.updateTimer = setTimeout(async () => {
      try {
        await this.fetchData();
        this.startPeriodicUpdates(); // Resume normal updates
      } catch (error) {
        console.error('❌ Retry failed:', error);
        this.scheduleRetry(); // Try again
      }
    }, this.config.retryInterval);
  }

  /**
   * Notify all listeners of data updates
   */
  private notifyListeners(data: MT5MonitoringData): void {
    this.listeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('❌ Error in listener callback:', error);
      }
    });
  }

  /**
   * Validate data structure
   */
  private validateData(data: Record<string, unknown>): void {
    const requiredFields = ['health', 'account', 'performance'];
    
    for (const field of requiredFields) {
      if (!data[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate health status
    const health = data.health as MT5HealthStatus;
    if (typeof health.connected !== 'boolean') {
      throw new Error('Invalid health.connected field');
    }

    // Validate account info
    const account = data.account as MT5AccountInfo;
    if (typeof account.balance !== 'number') {
      throw new Error('Invalid account.balance field');
    }

    // Validate performance metrics
    const performance = data.performance as MT5PerformanceMetrics;
    if (typeof performance.total_trades !== 'number') {
      throw new Error('Invalid performance.total_trades field');
    }
  }

  /**
   * Get service statistics
   */
  getStats(): {
    isConnected: boolean;
    retryCount: number;
    listenerCount: number;
    lastUpdate: Date | null;
  } {
    return {
      isConnected: this.isConnected,
      retryCount: this.retryCount,
      listenerCount: this.listeners.size,
      lastUpdate: this.lastData ? new Date() : null,
    };
  }
}

// Create a singleton instance
export const mt5MonitoringService = new MT5MonitoringService();

// Export default instance for easy import
export default mt5MonitoringService;
