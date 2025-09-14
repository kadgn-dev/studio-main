"use client";

import { useCallback, useMemo } from 'react';

import { API_CONFIG } from '@/lib/api-config';
import { unifiedBotCommunicationService } from '@/services/unified-bot-communication-service';

import { useBotWebSocket } from './use-bot-websocket';
import { useServiceStatus } from './useServiceStatus';

import type { ServiceStatusOptions } from './useServiceStatus';


export interface BotStatusData {
  status: 'running' | 'idle' | 'stopped' | 'unknown';
  performance_metrics?: {
    cpu_usage?: number;
    memory_usage?: number;
    cache_hit_rate?: number;
  };
  cycle_count?: number;
  signals_count?: number;
  trades_count?: number;
  websocket_clients?: number;
  account_balance?: number;
  account_equity?: number;
  open_positions?: number;
  daily_pnl?: number;
  mt5_connected?: boolean;
  timestamp?: string;
  lastUpdated?: string;
  uptime?: number; // Uptime in seconds
  error?: string;
}

export const useBotStatus = (options?: ServiceStatusOptions) => {
  const { botStatus, isConnected } = useBotWebSocket();
  
  // Check if we're in development mode without bot engine
  const isDevelopmentWithoutBot = process.env.NODE_ENV === 'development' && 
    !process.env.NEXT_PUBLIC_BOT_ENGINE_WS_URL;

  // Helper function to calculate uptime
  const calculateUptime = (lastUpdated: string) => {
    const now = new Date();
    const lastUpdate = new Date(lastUpdated);
    const diffInSeconds = Math.floor((now.getTime() - lastUpdate.getTime()) / 1000);
    return Math.max(0, diffInSeconds);
  };

  // Use direct API call instead of unified service to avoid complexity
  const checkBotStatus = useCallback(async (): Promise<BotStatusData> => {
    try {
      // Use direct API call to bot status endpoint
      const response = await fetch('/api/bot/status');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const botStatus = await response.json();
      
      const lastUpdated = botStatus.timestamp || new Date().toISOString();
      return {
        status: (botStatus.status as 'running' | 'idle' | 'stopped' | 'unknown') || 'unknown',
        cycle_count: botStatus.cycle_count || 0,
        signals_count: botStatus.signals_count || 0,
        trades_count: botStatus.trades_count || 0,
        websocket_clients: botStatus.websocket_clients || 0,
        account_balance: botStatus.account_balance || 0,
        account_equity: botStatus.account_equity || 0,
        open_positions: botStatus.open_positions || 0,
        daily_pnl: botStatus.daily_pnl || 0,
        mt5_connected: botStatus.mt5_connected || false,
        lastUpdated,
        uptime: calculateUptime(lastUpdated),
        performance_metrics: {
          cpu_usage: botStatus.performance_metrics?.cpu_usage || 0,
          memory_usage: botStatus.performance_metrics?.memory_usage || 0,
          cache_hit_rate: botStatus.performance_metrics?.cache_hit_rate || 0
        }
      };
    } catch (error) {
      console.error('Bot status fetch error:', error);
      throw new Error(`Failed to fetch bot status: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, []); // Empty dependency array to prevent infinite loops

  const serviceStatus = useServiceStatus('Bot', checkBotStatus as () => Promise<Record<string, unknown>>, {
    pollInterval: API_CONFIG.DEFAULT_POLL_INTERVAL, // Align with default and reduce overlap with WS
    maxRetries: 8,
    retryDelay: 1500,
    ...options
  });

  // Use useMemo to prevent unnecessary re-renders
  const botStatusData = useMemo(() => {
    // If WebSocket is connected and we have bot status, use it directly
    if (isConnected && botStatus && typeof botStatus === 'object') {
      // Temporarily stop polling to avoid redundant updates while WS is healthy
      serviceStatus.stopPolling?.();
      const lastUpdated = new Date().toISOString();
      return {
        status: (botStatus.status as 'running' | 'idle' | 'stopped' | 'unknown') || 'unknown',
        cycle_count: botStatus.cycle_count || 0,
        signals_count: botStatus.signals_count || 0,
        trades_count: botStatus.trades_count || 0,
        websocket_clients: botStatus.websocket_clients || 0,
        account_balance: botStatus.account_balance || 0,
        account_equity: botStatus.account_equity || 0,
        open_positions: botStatus.open_positions || 0,
        daily_pnl: botStatus.daily_pnl || 0,
        mt5_connected: botStatus.mt5_connected || false,
        lastUpdated,
        uptime: calculateUptime(lastUpdated),
        error: undefined,
        retryCount: 0,
        isOnline: true,
        isOffline: false,
        isConnecting: false,
        hasError: false,
        forceRefresh: serviceStatus.forceRefresh,
        performance_metrics: {
          cpu_usage: botStatus.performance_metrics?.cpu_usage || 0,
          memory_usage: botStatus.performance_metrics?.memory_usage || 0,
          cache_hit_rate: botStatus.performance_metrics?.cache_hit_rate || 0
        }
      };
    }

    // If WebSocket is not connected, return a stable offline state
    if (!isConnected) {
      // Ensure polling is running while WS is offline
      serviceStatus.startPolling?.();
      const errorMessage = isDevelopmentWithoutBot 
        ? 'Bot engine not available in development mode'
        : 'WebSocket connection lost';
        
      return {
        status: 'offline' as const,
        lastUpdated: new Date().toISOString(),
        error: errorMessage,
        retryCount: 0,
        isOnline: false,
        isOffline: true,
        isConnecting: false,
        hasError: true,
        forceRefresh: serviceStatus.forceRefresh,
        performance_metrics: {
          cpu_usage: 0,
          memory_usage: 0,
          cache_hit_rate: 0
        },
        cycle_count: 0,
        signals_count: 0,
        trades_count: 0,
        websocket_clients: 0,
        account_balance: 0,
        account_equity: 0,
        open_positions: 0,
        daily_pnl: 0,
        mt5_connected: false
      };
    }

    // Return service status with proper bot status data structure
    return {
      ...serviceStatus,
      status: serviceStatus.status === 'online' ? 'running' : 
              serviceStatus.status === 'offline' ? 'offline' :
              serviceStatus.status === 'connecting' ? 'idle' :
              serviceStatus.status === 'error' ? 'stopped' : 'unknown',
      performance_metrics: {
        cpu_usage: 0,
        memory_usage: 0,
        cache_hit_rate: 0
      },
      cycle_count: 0,
      signals_count: 0,
      trades_count: 0,
      websocket_clients: 0,
      account_balance: 0,
      account_equity: 0,
      open_positions: 0,
      daily_pnl: 0,
      mt5_connected: false
    };
  }, [isConnected, botStatus, isDevelopmentWithoutBot]); // Remove serviceStatus from dependencies

  return botStatusData;
};
