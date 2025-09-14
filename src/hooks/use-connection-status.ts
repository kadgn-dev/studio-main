"use client"

import { useAppContext } from '@/context/app-context';

export const useConnectionStatus = () => {
  const { 
    state, 
    connectionError, 
    reconnectAttempts, 
    isReconnecting, 
    forceReconnect,
    connectWebSocket
  } = useAppContext();

  const { connectionStatus } = state;

  const isConnected = connectionStatus === 'connected';
  const isConnecting = connectionStatus === 'connecting' || isReconnecting;
  const isDisconnected = connectionStatus === 'disconnected';

  const getNextRetryDelay = (): number | null => {
    if (!isReconnecting && isDisconnected && reconnectAttempts > 0) {
      // Calculate next retry delay using exponential backoff
      const baseDelay = 1000;
      const maxDelay = 10000;
      const delay = Math.min(maxDelay, baseDelay * Math.pow(2, reconnectAttempts));
      return Math.round(delay / 1000);
    }
    return null;
  };

  const getConnectionHealth = (): 'healthy' | 'warning' | 'critical' => {
    if (isConnected) return 'healthy';
    if (isConnecting || reconnectAttempts <= 3) return 'warning';
    return 'critical';
  };

  const getStatusMessage = (): string => {
    if (isReconnecting) {
      return `Reconnecting... (attempt ${reconnectAttempts + 1})`;
    }
    
    switch (connectionStatus) {
      case 'connected':
        return 'Connected to bot engine';
      case 'connecting':
        return 'Connecting to bot engine...';
      case 'disconnected':
        return reconnectAttempts > 0 
          ? `Connection lost (attempt ${reconnectAttempts})` 
          : 'Disconnected from bot engine';
      default:
        return 'Unknown connection status';
    }
  };

  const getRetryInfo = () => {
    const nextDelay = getNextRetryDelay();
    return {
      attempts: reconnectAttempts,
      nextDelay,
      isRetrying: isReconnecting,
      backoffStrategy: 'exponential' as const,
      maxDelay: 10, // seconds
    };
  };

  return {
    // Status
    connectionStatus,
    isConnected,
    isConnecting,
    isDisconnected,
    isReconnecting,
    
    // Error info
    connectionError,
    reconnectAttempts,
    
    // Computed values
    connectionHealth: getConnectionHealth(),
    statusMessage: getStatusMessage(),
    retryInfo: getRetryInfo(),
    
    // Actions
    forceReconnect,
    connectWebSocket,
  };
};
