
"use client";

import React, { useState, useEffect } from 'react';

import { Database, Zap, Clock, Shield, Activity } from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { useBotWebSocket } from "@/hooks/use-bot-websocket";
import { performanceService } from "@/services/performance-service";

import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";


export interface ConnectionStatusProps { 
  service: string; 
  status: 'online' | 'offline' | 'degraded';
  icon: React.ElementType;
  details?: string;
}

export const ConnectionStatus = ({ service, status, icon: Icon, details }: ConnectionStatusProps) => {
  const statusConfig = {
    online: { color: "bg-green-500", label: "Online" },
    offline: { color: "bg-red-500", label: "Offline" },
    degraded: { color: "bg-yellow-500", label: "Degraded" },
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
          <span className="hidden sm:inline text-sm text-muted-foreground">{service}</span>
          <div className={`h-2.5 w-2.5 rounded-full ${statusConfig[status].color}`} />
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>{service}: {statusConfig[status].label}</p>
        {details && <p className="text-xs text-muted-foreground">{details}</p>}
      </TooltipContent>
    </Tooltip>
  );
};

const HealthMetric = ({ icon: Icon, label, value, unit, progress }: { icon: React.ElementType, label: string, value: string | number, unit?: string, progress?: number }) => (
    <div className="flex items-center gap-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
        <div className="w-full">
            <div className="flex justify-between">
                <p className="text-sm font-medium">{label}</p>
                <p className="text-sm text-muted-foreground">{value} {unit}</p>
            </div>
            {progress !== undefined && <Progress value={progress} className="h-2 mt-1" />}
        </div>
    </div>
);

interface PerformanceMetrics {
  network: { latency: number };
  trading: { executionTime: number; errorRate: number; ordersPerSecond: number };
  cpu: { usage: number };
  memory: { usage: number };
}

export function SystemHealthWidget() {
  const { connectionStatus } = useBotWebSocket();
  const { } = connectionStatus;
  const [currentMetrics, setCurrentMetrics] = useState<PerformanceMetrics | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    const unsubscribe = performanceService.subscribe((metrics) => {
      if (metrics.length > 0) {
        setCurrentMetrics(metrics[metrics.length - 1]);
      }
    });

    // Start monitoring if not already active
    if (!performanceService.isMonitoringActive()) {
      performanceService.startMonitoring(5000);
      setIsMonitoring(true);
    }

    return unsubscribe;
  }, []);

  const getStatusColor = (value: number, thresholds: { warning: number; critical: number }) => {
    if (value >= thresholds.critical) return 'text-red-500';
    if (value >= thresholds.warning) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getStatusBadge = (value: number, thresholds: { warning: number; critical: number }) => {
    if (value >= thresholds.critical) return 'destructive';
    if (value >= thresholds.warning) return 'secondary';
    return 'default';
  };

  const toggleMonitoring = () => {
    if (isMonitoring) {
      performanceService.stopMonitoring();
      setIsMonitoring(false);
    } else {
      performanceService.startMonitoring(5000);
      setIsMonitoring(true);
    }
  };

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Health
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={isMonitoring ? 'default' : 'outline'}>
                {isMonitoring ? 'Monitoring' : 'Stopped'}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleMonitoring}
              >
                {isMonitoring ? 'Stop' : 'Start'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentMetrics ? (
            <div className="grid md:grid-cols-2 gap-8 pt-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">API Latency</span>
                  </div>
                  <Badge variant={getStatusBadge(currentMetrics.network.latency, { warning: 100, critical: 200 })}>
                    {currentMetrics.network.latency}ms
                  </Badge>
                </div>
                <Progress 
                  value={Math.min((currentMetrics.network.latency / 200) * 100, 100)} 
                  className="h-2"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Database Queries</span>
                  </div>
                  <span className="text-sm text-muted-foreground">32 q/s</span>
                </div>
                <Progress value={32} className="h-2" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Trade Execution</span>
                  </div>
                  <Badge variant={getStatusBadge(currentMetrics.trading.executionTime, { warning: 200, critical: 500 })}>
                    {currentMetrics.trading.executionTime}ms
                  </Badge>
                </div>
                <Progress 
                  value={Math.min((currentMetrics.trading.executionTime / 500) * 100, 100)} 
                  className="h-2"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Risk Rules</span>
                  </div>
                  <span className="text-sm text-muted-foreground">512 /min</span>
                </div>
                <Progress value={85} className="h-2" />
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 pt-4">
              <HealthMetric icon={Zap} label="API Latency" value="--" unit="ms" progress={0}/>
              <HealthMetric icon={Database} label="Database Queries" value="--" unit="q/s" />
              <HealthMetric icon={Clock} label="Average Trade Execution" value="--" unit="ms" progress={0}/>
              <HealthMetric icon={Shield} label="Risk Rules Processed" value="--" unit="/min" />
            </div>
          )}

          {/* Performance Summary */}
          {currentMetrics && (
            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className={`text-lg font-bold ${getStatusColor(currentMetrics.cpu.usage, { warning: 70, critical: 90 })}`}>
                    {currentMetrics.cpu.usage.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">CPU Usage</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold ${getStatusColor(currentMetrics.memory.usage, { warning: 80, critical: 95 })}`}>
                    {currentMetrics.memory.usage.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Memory Usage</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold ${getStatusColor(currentMetrics.trading.errorRate, { warning: 5, critical: 10 })}`}>
                    {currentMetrics.trading.errorRate.toFixed(2)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Error Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    {currentMetrics.trading.ordersPerSecond.toFixed(1)}
                  </div>
                  <div className="text-xs text-muted-foreground">Orders/sec</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}

export default SystemHealthWidget;
