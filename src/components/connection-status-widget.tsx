"use client"

import React from 'react';

import { Wifi, WifiOff, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/app-context';
import { API_CONFIG } from '@/lib/api-config';

export const ConnectionStatusWidget: React.FC = () => {
  const { 
    state, 
    connectionError, 
    reconnectAttempts, 
    isReconnecting, 
    forceReconnect 
  } = useAppContext();

  const { connectionStatus } = state;

  const getConnectionIcon = () => {
    if (isReconnecting) {
      return <RefreshCw className="h-5 w-5 animate-spin text-yellow-500" />;
    }
    
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'connecting':
        return <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />;
      case 'disconnected':
        return <WifiOff className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getConnectionColor = () => {
    if (isReconnecting) return 'bg-yellow-500';
    
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-500';
      case 'connecting':
        return 'bg-blue-500';
      case 'disconnected':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    if (isReconnecting) {
      return `Reconnecting... (attempt ${reconnectAttempts + 1})`;
    }
    
    switch (connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'disconnected':
        return reconnectAttempts > 0 ? `Disconnected (attempt ${reconnectAttempts})` : 'Disconnected';
      default:
        return 'Unknown';
    }
  };

  const getNextRetryDelay = () => {
    if (!isReconnecting && connectionStatus === 'disconnected' && reconnectAttempts > 0) {
      // Calculate next retry delay using exponential backoff
      const baseDelay = 1000;
      const maxDelay = 10000;
      const delay = Math.min(maxDelay, baseDelay * Math.pow(2, reconnectAttempts));
      return Math.round(delay / 1000);
    }
    return null;
  };

  const nextRetryDelay = getNextRetryDelay();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wifi className="h-5 w-5" />
          Connection Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getConnectionIcon()}
            <div>
              <div className="font-medium">{getStatusText()}</div>
              {connectionError && (
                <div className="text-sm text-muted-foreground">
                  {connectionError}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getConnectionColor()}`} />
            <Badge 
              variant={
                connectionStatus === 'connected' ? 'default' : 
                connectionStatus === 'connecting' || isReconnecting ? 'secondary' : 
                'destructive'
              }
            >
              {connectionStatus.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Reconnection Info */}
        {reconnectAttempts > 0 && (
          <div className="p-3 bg-muted rounded-md">
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span>Reconnection Attempts:</span>
                <span className="font-medium">{reconnectAttempts}</span>
              </div>
              {nextRetryDelay && (
                <div className="flex justify-between">
                  <span>Next Retry In:</span>
                  <span className="font-medium">{nextRetryDelay}s</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Backoff Strategy:</span>
                <span className="font-medium">Exponential</span>
              </div>
            </div>
          </div>
        )}

        {/* Manual Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={forceReconnect}
            disabled={isReconnecting}
            className="flex-1"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isReconnecting ? 'animate-spin' : ''}`} />
            {isReconnecting ? 'Reconnecting...' : 'Force Reconnect'}
          </Button>
        </div>

        {/* Connection Details */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div>WebSocket URL: {API_CONFIG.BOT_WEBSOCKET_URL}</div>
          <div>Auto-reconnect: Enabled</div>
          <div>Max Retry Delay: 10s</div>
        </div>
      </CardContent>
    </Card>
  );
};
