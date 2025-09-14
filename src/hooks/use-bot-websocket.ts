/**
 * React Hook for NeuraTradic Bot WebSocket Integration
 * 
 * Provides real-time connection to the bot with automatic reconnection,
 * status updates, and event handling using the unified API client.
 */

import { useState, useEffect, useCallback, useRef } from 'react';

import { debounce } from 'lodash-es';

import { unifiedAPIClient, getConnectionStatus } from '../lib/unified-api-client';

import type { NormalizedBotStatus } from '../types/bot-engine';

export const useBotWebSocket = () => {
  const [connectionStatus, setConnectionStatus] = useState({
    isConnected: false,
    isConnecting: false,
    reconnectAttempts: 0,
  });
  const [botStatus, setBotStatus] = useState<NormalizedBotStatus | null>(null);
  const isConnectingRef = useRef(false);

  const debouncedSetStatus = useRef(
    debounce((data: NormalizedBotStatus) => {
      setBotStatus(data);
    }, 500) // Increased debounce time to 500ms
  ).current;

  const connect = useCallback(async () => {
    // Disable WebSocket in development mode when bot engine is not available
    if (process.env.NODE_ENV === 'development' && !process.env.NEXT_PUBLIC_BOT_ENGINE_WS_URL) {
      console.log('🔌 WebSocket disabled in development mode - bot engine not available');
      setConnectionStatus(prev => ({ 
        ...prev, 
        isConnected: false, 
        isConnecting: false,
        reconnectAttempts: 0
      }));
      setBotStatus(null);
      return;
    }

    // Use ref to prevent race conditions
    if (isConnectingRef.current || connectionStatus.isConnected) {
      console.log('⚠️ Already connecting or connected, skipping duplicate connection attempt');
      return;
    }

    isConnectingRef.current = true;
    setConnectionStatus(prev => ({ ...prev, isConnecting: true }));

    try {
      console.log('🔌 Attempting WebSocket connection via unified API client...');
      
      // Connect using unified API client
      await unifiedAPIClient.connectWebSocket();
      
      isConnectingRef.current = false;
      setConnectionStatus(prev => ({ 
        ...prev, 
        isConnected: true, 
        isConnecting: false, 
        reconnectAttempts: 0 
      }));
      
      console.log('✅ WebSocket connected successfully via unified API client');
      
      // Subscribe to required events
      const events = ['BOT_STATUS_UPDATE', 'SIGNALS_UPDATE', 'TRADES_UPDATE', 'ACCOUNT_UPDATE'];
      unifiedAPIClient.subscribeToEvents(events);
      console.log('📡 Subscribed to events:', events);
      
      // Set up message handlers
      unifiedAPIClient.onMessage('BOT_STATUS_UPDATE', (data) => {
        const normalized = {
          ...data,
          status: data.status || data.bot_status || 'unknown',
          websocket_clients: data.websocket_clients || data.connected_clients || 0,
        };
        console.log('📊 Bot status update received:', normalized);
        debouncedSetStatus(normalized);
      });
      
      unifiedAPIClient.onMessage('connection_established', (data) => {
        console.log('✅ WebSocket connection established:', data);
      });
      
      unifiedAPIClient.onMessage('error', (data) => {
        console.error('❌ WebSocket error:', data);
      });
      
    } catch (err) {
      console.error('❌ Failed to connect WebSocket:', err);
      isConnectingRef.current = false;
      setConnectionStatus(prev => ({ 
        ...prev, 
        isConnecting: false,
        reconnectAttempts: prev.reconnectAttempts + 1
      }));
    }
  }, [debouncedSetStatus]); // Remove connectionStatus.isConnected from dependencies

  const disconnect = useCallback(() => {
    console.log('🔌 Manually disconnecting WebSocket...');
    
    // Disconnect using unified API client
    unifiedAPIClient.disconnectWebSocket();
    
    // Reset connection state
    isConnectingRef.current = false;
    setConnectionStatus(prev => ({ 
      ...prev, 
      isConnected: false, 
      isConnecting: false, 
      reconnectAttempts: 0 
    }));
  }, []);

  const sendBotCommand = useCallback((command: string, payload?: Record<string, unknown>) => {
    unifiedAPIClient.sendWebSocketMessage({
      type: 'command',
      data: { command, payload }
    });
  }, []);

  const sendCommand = useCallback(async (action: 'start' | 'stop') => {
    try {
      // Use unified API client for commands
      const response = await unifiedAPIClient.request({
        event: 'EXECUTE_TRADE',
        payload: { action, command: action }
      });
      
      if (response.success) {
        console.log(`📤 Sent command: ${action}`);
        return true;
      } else {
        console.warn('⚠️ Command failed:', response.error);
        return false;
      }
    } catch (error) {
      console.error('❌ Failed to send command:', error);
      return false;
    }
  }, []);

  const forceRefreshStatus = useCallback(async () => {
    try {
      // Use unified API client to get fresh status
      const response = await unifiedAPIClient.getBotStatus();
      if (response.success && response.data) {
        const normalized = {
          ...response.data,
          status: response.data.status || response.data.bot_status || 'unknown',
          websocket_clients: response.data.websocket_clients || 0,
        };
        debouncedSetStatus(normalized);
        console.log('🔄 Force refreshed bot status');
      }
    } catch (error) {
      console.error('❌ Failed to refresh status:', error);
    }
  }, [debouncedSetStatus]);

  const requestStatus = forceRefreshStatus;

  useEffect(() => {
    console.log('🚀 useBotWebSocket hook initialized, attempting connection...');
    
    // Only attempt connection if not in development mode without bot engine
    if (!(process.env.NODE_ENV === 'development' && !process.env.NEXT_PUBLIC_BOT_ENGINE_WS_URL)) {
      connect();
    } else {
      console.log('🔌 Skipping WebSocket connection in development mode without bot engine');
    }
    
    return () => {
      console.log('🧹 useBotWebSocket hook cleanup...');
      debouncedSetStatus.cancel();
      disconnect();
    };
  }, []); // Empty dependency array - only run once on mount

  // Update connection status from unified API client
  useEffect(() => {
    const status = getConnectionStatus();
    setConnectionStatus(prev => ({
      ...prev,
      isConnected: status.isConnected
    }));
  }, []);

  return {
    connectionStatus,
    botStatus,
    connect,
    disconnect,
    sendCommand,
    sendBotCommand,
    requestStatus,
    forceRefreshStatus,
    getCurrentBotStatus: () => botStatus,
    isConnected: connectionStatus.isConnected,
    isConnecting: connectionStatus.isConnecting,
  };
};
