"use client";

import React, { useEffect, useMemo, useCallback, useState } from 'react';

import { debounce } from 'lodash-es';
import { RefreshCw, Users, BarChart3, Activity, RotateCcw, Cpu, MemoryStick, HardDrive } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useBotWebSocket } from '@/hooks/use-bot-websocket';
import { useConnectionStatus } from '@/hooks/use-connection-status';

import { ConnectionIndicator } from './connection-indicator';


// Types for better type safety
interface PerformanceMetrics {
  cpu_usage: number;
  memory_usage: number;
  cache_hit_rate: number;
}

interface BotStatusData {
  status: string;
  cycle_count: number;
  signals_count: number;
  trades_count: number;
  websocket_clients: number;
  performance_metrics?: PerformanceMetrics;
  account_balance?: number;
  account_equity?: number;
  open_positions?: number;
  daily_pnl?: number;
  mt5_connected?: boolean;
  timestamp?: string;
}

interface ConnectionInfo {
  isConnected: boolean;
  isConnecting: boolean;
  isDisconnected: boolean;
  connectionHealth: string;
  retryInfo: {
    attempts: number;
    nextDelay?: number;
  };
}

// Memoized components for better performance
const PerformanceMetricsDisplay = React.memo<{ metrics: PerformanceMetrics }>(({ metrics }) => {
  const formatMetric = useCallback((value: number | undefined): string => {
    if (value === undefined) return '--';
    return `${Number(value).toFixed(2)}%`;
  }, []);

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-muted-foreground">Performance Metrics:</div>
      <div className="grid grid-cols-3 gap-4 text-xs">
        <div className="text-center">
          <div className="font-medium flex items-center justify-center gap-1">
            <Cpu className="h-3 w-3" />
            CPU
          </div>
          <div className="text-muted-foreground">
            {formatMetric(metrics.cpu_usage)}
          </div>
        </div>
        <div className="text-center">
          <div className="font-medium flex items-center justify-center gap-1">
            <MemoryStick className="h-3 w-3" />
            Memory
          </div>
          <div className="text-muted-foreground">
            {formatMetric(metrics.memory_usage)}
          </div>
        </div>
        <div className="text-center">
          <div className="font-medium flex items-center justify-center gap-1">
            <HardDrive className="h-3 w-3" />
            Cache
          </div>
          <div className="text-muted-foreground">
            {formatMetric(metrics.cache_hit_rate)}
          </div>
        </div>
      </div>
    </div>
  );
});

PerformanceMetricsDisplay.displayName = 'PerformanceMetricsDisplay';

const OperationalMetricsDisplay = React.memo<{ botStatus: BotStatusData }>(({ botStatus }) => (
  <div className="grid grid-cols-2 gap-4 text-xs">
    <div className="flex items-center gap-2">
      <RotateCcw className="h-3 w-3 text-muted-foreground" />
      <span className="text-muted-foreground">Cycles:</span>
      <span className="ml-1 font-medium">{botStatus.cycle_count || 0}</span>
    </div>
    <div className="flex items-center gap-2">
      <Activity className="h-3 w-3 text-muted-foreground" />
      <span className="text-muted-foreground">Signals:</span>
      <span className="ml-1 font-medium">{botStatus.signals_count || 0}</span>
    </div>
    <div className="flex items-center gap-2">
      <BarChart3 className="h-3 w-3 text-muted-foreground" />
      <span className="text-muted-foreground">Trades:</span>
      <span className="ml-1 font-medium">{botStatus.trades_count || 0}</span>
    </div>
    <div className="flex items-center gap-2">
      <Users className="h-3 w-3 text-muted-foreground" />
      <span className="text-muted-foreground">Clients:</span>
      <span className="ml-1 font-medium">{botStatus.websocket_clients || 0}</span>
    </div>
  </div>
));

OperationalMetricsDisplay.displayName = 'OperationalMetricsDisplay';

const AccountInfoDisplay = React.memo<{ botStatus: BotStatusData }>(({ botStatus }) => (
  <div className="space-y-2">
    <div className="text-sm font-medium text-center">Synthetic Trading Account</div>
    <div className="grid grid-cols-2 gap-4 text-xs">
      <div className="text-center">
        <div className="text-muted-foreground">Balance</div>
        <div className="font-medium">${botStatus.account_balance?.toFixed(2) || '0.00'}</div>
      </div>
      <div className="text-center">
        <div className="text-muted-foreground">Equity</div>
        <div className="font-medium">${botStatus.account_equity?.toFixed(2) || '0.00'}</div>
      </div>
      <div className="text-center">
        <div className="text-muted-foreground">Open Positions</div>
        <div className="font-medium">{botStatus.open_positions || 0}</div>
      </div>
      <div className="text-center">
        <div className="text-muted-foreground">Daily P&L</div>
        <div className={`font-medium ${(botStatus.daily_pnl || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          ${botStatus.daily_pnl?.toFixed(2) || '0.00'}
        </div>
      </div>
    </div>
  </div>
));

AccountInfoDisplay.displayName = 'AccountInfoDisplay';

const ConnectionHealthDisplay = React.memo<{ 
  wsDisconnected: boolean; 
  retryInfo: ConnectionInfo['retryInfo']; 
  connectionHealth: string; 
}>(({ wsDisconnected, retryInfo, connectionHealth }) => {
  if (!wsDisconnected || retryInfo.attempts <= 0) return null;

  return (
    <div className="p-2 bg-muted rounded-md">
      <div className="text-xs space-y-1">
        <div className="flex justify-between">
          <span>Reconnection Attempts:</span>
          <span className="font-medium">{retryInfo.attempts}</span>
        </div>
        {retryInfo.nextDelay && (
          <div className="flex justify-between">
            <span>Next Retry In:</span>
            <span className="font-medium">{retryInfo.nextDelay}s</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Connection Health:</span>
          <span className={`font-medium ${
            connectionHealth === 'healthy' ? 'text-green-600' :
            connectionHealth === 'warning' ? 'text-yellow-600' :
            'text-red-600'
          }`}>
            {connectionHealth.toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );
});

ConnectionHealthDisplay.displayName = 'ConnectionHealthDisplay';

export const BotStatusWidget: React.FC = React.memo(() => {
  const { connectionStatus, botStatus, forceRefreshStatus } = useBotWebSocket();
  const { isConnecting } = connectionStatus;
  const { 
    isConnected: wsConnected, 
    isDisconnected: wsDisconnected,
    connectionHealth,
    retryInfo
  } = useConnectionStatus();

  // State for debounced updates
  const [debouncedBotStatus, setDebouncedBotStatus] = useState<BotStatusData | null>(null);
  const [lastUpdateTime, setLastUpdateTime] = useState<number>(0);

  // Debounced update function (1 second debounce)
  const debouncedUpdate = useCallback(
    debounce((newStatus: BotStatusData | null) => {
      setDebouncedBotStatus(newStatus);
      setLastUpdateTime(Date.now());
    }, 1000),
    []
  );

  // State diffing and debouncing
  useEffect(() => {
    if (botStatus) {
      // Only update if the data has actually changed
      const currentTime = Date.now();
      const timeSinceLastUpdate = currentTime - lastUpdateTime;
      
      // Force update if it's been more than 5 seconds since last update
      if (timeSinceLastUpdate > 5000) {
        setDebouncedBotStatus(botStatus);
        setLastUpdateTime(currentTime);
      } else {
        // Use debounced update for frequent changes
        debouncedUpdate(botStatus);
      }
    } else {
      setDebouncedBotStatus(null);
    }
  }, [botStatus, debouncedUpdate, lastUpdateTime]);

  // Memoized status functions
  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'running': return 'bg-green-500';
      case 'idle': return 'bg-yellow-500';
      case 'stopped': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  }, []);

  const getStatusText = useCallback((status: string) => {
    switch (status) {
      case 'running': return 'Running';
      case 'idle': return 'Idle';
      case 'stopped': return 'Stopped';
      default: return 'Unknown';
    }
  }, []);

  // Memoized performance metrics check
  const hasPerformanceMetrics = useMemo(() => {
    return debouncedBotStatus?.performance_metrics?.cpu_usage !== undefined &&
           debouncedBotStatus.performance_metrics.memory_usage !== undefined &&
           debouncedBotStatus.performance_metrics.cache_hit_rate !== undefined;
  }, [debouncedBotStatus?.performance_metrics]);

  // Memoized account info check
  const hasAccountInfo = useMemo(() => {
    return debouncedBotStatus?.mt5_connected && 
           debouncedBotStatus.account_balance !== undefined;
  }, [debouncedBotStatus?.mt5_connected, debouncedBotStatus?.account_balance]);

  // Debug logging (only when data actually changes)
  useEffect(() => {
    if (debouncedBotStatus?.performance_metrics) {
      console.log('📊 Performance metrics updated:', {
        cpu_usage: debouncedBotStatus.performance_metrics.cpu_usage,
        memory_usage: debouncedBotStatus.performance_metrics.memory_usage,
        cache_hit_rate: debouncedBotStatus.performance_metrics.cache_hit_rate,
        timestamp: new Date().toISOString()
      });
    }
  }, [debouncedBotStatus?.performance_metrics]);

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">System Status</CardTitle>
            <CardDescription>Real-time system performance, bot status, and operational metrics</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={forceRefreshStatus}
            disabled={!wsConnected}
            title="Refresh Status"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Enhanced Connection Status */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">WebSocket Connection:</span>
            <ConnectionIndicator variant="badge" size="sm" />
          </div>
          
          <ConnectionHealthDisplay 
            wsDisconnected={wsDisconnected}
            retryInfo={{
              ...retryInfo,
              nextDelay: retryInfo.nextDelay ?? undefined
            }}
            connectionHealth={connectionHealth}
          />
        </div>

        {/* Bot Status */}
        {debouncedBotStatus && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status:</span>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${getStatusColor(debouncedBotStatus.status)}`} />
                <Badge variant="outline">
                  {getStatusText(debouncedBotStatus.status)}
                </Badge>
              </div>
            </div>

            {/* Performance Metrics */}
            {hasPerformanceMetrics && (
              <PerformanceMetricsDisplay metrics={debouncedBotStatus.performance_metrics!} />
            )}

            {/* Operational Metrics */}
            <OperationalMetricsDisplay botStatus={debouncedBotStatus} />

            {/* Account Information */}
            {hasAccountInfo && (
              <AccountInfoDisplay botStatus={debouncedBotStatus} />
            )}

            {/* Last Event */}
            <div className="text-center text-xs text-muted-foreground">
              Last update: {debouncedBotStatus.timestamp ? new Date(debouncedBotStatus.timestamp).toLocaleTimeString() : 'Never'}
            </div>
          </>
        )}

        {/* No Status Available */}
        {!debouncedBotStatus && (
          <div className="text-center py-4 text-muted-foreground">
            {isConnecting ? 'Connecting to bot...' : 'No status available'}
          </div>
        )}
      </CardContent>
    </Card>
  );
});

BotStatusWidget.displayName = 'BotStatusWidget';