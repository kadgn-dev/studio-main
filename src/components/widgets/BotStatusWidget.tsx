"use client";

import React from 'react';

import { 
  RefreshCw, 
  Users, 
  BarChart3, 
  Activity, 
  RotateCcw, 
  Cpu, 
  MemoryStick, 
  HardDrive,
  Wifi,
  WifiOff
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBotStatus } from '@/hooks/useBotStatus';

export const BotStatusWidget: React.FC = () => {
  const botStatusData = useBotStatus();
  const botStatus = botStatusData?.status;
  const isOnline = botStatus === 'running';
  const isOffline = botStatus === 'stopped';
  const isConnecting = botStatus === 'idle';
  const hasError = botStatus === 'unknown';
  const lastUpdated = botStatusData?.lastUpdated;
  const error = botStatusData?.error;
  const retryCount = 0;
  const nextRetryIn = 0;
  const forceRefresh = () => {};

  const formatMetric = (value: number | undefined): string => {
    if (value === undefined) return '--';
    return `${Number(value).toFixed(2)}%`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-green-500';
      case 'idle':
        return 'bg-yellow-500';
      case 'stopped':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return 'Running';
      case 'idle':
        return 'Idle';
      case 'stopped':
        return 'Stopped';
      default:
        return 'Unknown';
    }
  };

  // Ensure botStatus is always an object with proper structure
  const safeBotStatus = (botStatus && typeof botStatus === 'object' && botStatus !== null) ? {
    ...(botStatus as Record<string, unknown>),
    // Ensure performance_metrics is always an object
    performance_metrics: (botStatus as Record<string, unknown>).performance_metrics || {
      cpu_usage: 0,
      memory_usage: 0,
      cache_hit_rate: 0
    }
  } : {
    status: 'unknown' as const,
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

  // Debug logging
  console.log('BotStatusWidget render:', { 
    botStatus, 
    isOnline, 
    isOffline, 
    isConnecting, 
    hasError, 
    error, 
    retryCount,
    safeBotStatus
  });

  // Show offline banner but still display components
  const showOfflineBanner = isOffline || hasError;

  // If we're in an unknown state, show a loading/connecting state
  if (!isOnline && !isOffline && !hasError) {
    return (
      <Card className="w-full border-yellow-500/50 bg-yellow-500/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-yellow-500 animate-spin" />
              <CardTitle className="text-lg text-yellow-600">Bot Status</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={forceRefresh}
              disabled={isConnecting}
              title="Refresh Status"
            >
              <RefreshCw className={`h-4 w-4 ${isConnecting ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-center py-4">
            <div className="text-yellow-600 font-medium mb-2">Connecting...</div>
            <p className="text-sm text-muted-foreground">
              Attempting to connect to bot engine
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`w-full ${showOfflineBanner ? 'border-destructive/50 bg-destructive/5' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {showOfflineBanner ? (
              <WifiOff className="h-4 w-4 text-destructive" />
            ) : (
              <Wifi className="h-4 w-4 text-green-500" />
            )}
            <CardTitle className={`text-lg ${showOfflineBanner ? 'text-destructive' : ''}`}>
              Bot Status
            </CardTitle>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={forceRefresh}
            disabled={isConnecting}
            title="Refresh Status"
          >
            <RefreshCw className={`h-4 w-4 ${isConnecting ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        {showOfflineBanner && (
          <div className="mt-2 p-2 bg-destructive/10 border border-destructive/20 rounded-md">
            <div className="text-destructive font-medium text-sm mb-1">Bot Offline</div>
            <p className="text-xs text-muted-foreground">
              {error || 'Unable to connect to bot engine'}
            </p>
            {retryCount > 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                Retry {retryCount}/8
                {nextRetryIn && ` • Next retry in ${nextRetryIn}s`}
              </div>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Bot Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Status:</span>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${showOfflineBanner ? 'bg-red-500' : getStatusColor(botStatus || 'unknown')}`} />
            <Badge variant="outline">
              {showOfflineBanner ? 'Offline' : getStatusText(botStatus || 'unknown')}
            </Badge>
            {!showOfflineBanner && isOnline && (
              <Badge variant="secondary" className="text-xs">
                Active
              </Badge>
            )}
          </div>
        </div>

        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Connection:</span>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${showOfflineBanner ? 'bg-red-500' : (isOnline ? 'bg-green-500' : 'bg-red-500')}`} />
            <span className="text-xs text-muted-foreground">
              {showOfflineBanner ? 'Disconnected' : (isOnline ? 'Connected' : 'Disconnected')}
            </span>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="space-y-2">
          <div className="text-sm font-medium text-muted-foreground">Performance Metrics:</div>
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="text-center">
              <div className="font-medium flex items-center justify-center gap-1">
                <Cpu className="h-3 w-3" />
                CPU
              </div>
              <div className="text-muted-foreground">
                {formatMetric(botStatusData?.performance_metrics?.cpu_usage)}
              </div>
            </div>
            <div className="text-center">
              <div className="font-medium flex items-center justify-center gap-1">
                <MemoryStick className="h-3 w-3" />
                Memory
              </div>
              <div className="text-muted-foreground">
                {formatMetric(botStatusData?.performance_metrics?.memory_usage)}
              </div>
            </div>
            <div className="text-center">
              <div className="font-medium flex items-center justify-center gap-1">
                <HardDrive className="h-3 w-3" />
                Cache
              </div>
              <div className="text-muted-foreground">
                {formatMetric(botStatusData?.performance_metrics?.cache_hit_rate)}
              </div>
            </div>
          </div>
        </div>

        {/* Operational Metrics */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Cycles:</span>
            <span className="ml-1 font-medium">{safeBotStatus.cycle_count || 0}</span>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Signals:</span>
            <span className="ml-1 font-medium">{safeBotStatus.signals_count || 0}</span>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Trades:</span>
            <span className="ml-1 font-medium">{safeBotStatus.trades_count || 0}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Clients:</span>
            <span className="ml-1 font-medium">{safeBotStatus.websocket_clients || 0}</span>
          </div>
        </div>

        {/* Trading Account moved to its own card */}

        {/* Last Event */}
        <div className="text-center text-xs text-muted-foreground">
          {lastUpdated ? (
            <>Last update: {new Date(lastUpdated).toLocaleTimeString()}</>
          ) : (
            'No recent updates'
          )}
        </div>
      </CardContent>
    </Card>
  );
};
