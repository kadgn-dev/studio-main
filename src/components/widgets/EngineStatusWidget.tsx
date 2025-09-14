"use client";

import React from 'react';

import { RefreshCw, Cpu, Activity, AlertTriangle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEngineStatus } from '@/hooks/useEngineStatus';

export const EngineStatusWidget: React.FC = () => {
  const { 
    status, 
    isOffline, 
    isConnecting, 
    hasError, 
    lastUpdated, 
    error, 
    retryCount, 
    nextRetryIn, 
    forceRefresh 
  } = useEngineStatus();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-green-500';
      case 'paused':
        return 'bg-yellow-500';
      case 'stopped':
        return 'bg-red-500';
      case 'idle':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return 'Running';
      case 'paused':
        return 'Paused';
      case 'stopped':
        return 'Stopped';
      case 'idle':
        return 'Idle';
      default:
        return 'Unknown';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Activity className="h-4 w-4 text-green-500" />;
      case 'paused':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'stopped':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'idle':
        return <Cpu className="h-4 w-4 text-gray-500" />;
      default:
        return <Cpu className="h-4 w-4 text-gray-500" />;
    }
  };

  if (isOffline || hasError) {
    return (
      <Card className="w-full border-destructive/50 bg-destructive/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-destructive" />
              <CardTitle className="text-lg text-destructive">Engine Status</CardTitle>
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
            <div className="text-destructive font-medium mb-2">Offline</div>
            <p className="text-sm text-muted-foreground">
              Unable to connect to engine
            </p>
            {error && (
              <p className="text-xs text-muted-foreground mt-2">
                {error}
              </p>
            )}
            {retryCount > 0 && (
              <div className="text-xs text-muted-foreground mt-2">
                Retry {retryCount}/5
                {nextRetryIn && ` • Next retry in ${nextRetryIn}s`}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon(status)}
            <CardTitle className="text-lg">Engine Status</CardTitle>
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
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Status:</span>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getStatusColor(status)}`} />
            <Badge variant="outline">
              {getStatusText(status)}
            </Badge>
          </div>
        </div>

        <div className="text-center text-xs text-muted-foreground">
          {lastUpdated ? (
            <>Last updated: {new Date(lastUpdated).toLocaleTimeString()}</>
          ) : (
            'No recent updates'
          )}
        </div>
      </CardContent>
    </Card>
  );
};
