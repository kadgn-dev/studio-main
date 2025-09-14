"use client"

import React, { useState, useMemo } from 'react';

import { 
  Activity, 
  Cpu, 
  HardDrive, 
  Wifi, 
  Zap, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  BarChart3,
  RefreshCw,
  Download
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, LineChart } from 'recharts';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import type { ChartConfig} from '@/components/ui/chart';

export interface PerformanceMetrics {
  timestamp: string;
  cpu: {
    usage: number;
    cores: number;
    temperature?: number;
  };
  memory: {
    used: number;
    total: number;
    usage: number;
  };
  network: {
    latency: number;
    throughput: number;
    connections: number;
  };
  trading: {
    executionTime: number;
    ordersPerSecond: number;
    errorRate: number;
  };
  system: {
    uptime: number;
    loadAverage: number;
    diskUsage: number;
  };
}

interface PerformanceDashboardProps {
  metrics: PerformanceMetrics[];
  onRefresh: () => void;
  onExport: () => void;
}

const chartConfig = {
  cpu: {
    label: "CPU Usage (%)",
    color: "hsl(var(--chart-1))",
  },
  memory: {
    label: "Memory Usage (%)",
    color: "hsl(var(--chart-2))",
  },
  latency: {
    label: "Latency (ms)",
    color: "hsl(var(--chart-3))",
  },
  executionTime: {
    label: "Execution Time (ms)",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig;

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({
  metrics,
  onRefresh,
  onExport
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'system' | 'trading' | 'network'>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('1h');

  const currentMetrics = useMemo(() => {
    return metrics[metrics.length - 1] || null;
  }, [metrics]);

  const filteredMetrics = useMemo(() => {
    if (!metrics || metrics.length === 0) return [];
    
    const now = new Date();
    const timeRanges = {
      '1h': 60 * 60 * 1000,
      '6h': 6 * 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000
    };
    
    const cutoffTime = now.getTime() - timeRanges[timeRange];
    
    return metrics.filter(metric => {
      const metricTime = new Date(metric.timestamp).getTime();
      return metricTime >= cutoffTime;
    });
  }, [metrics, timeRange]);

  const handleRefresh = async () => {
    try {
      setIsLoading(true);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh data');
    } finally {
      setIsLoading(false);
    }
  };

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

  const formatBytes = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  if (!currentMetrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No Performance Data</p>
            <p className="text-sm">Performance metrics will appear here once data is available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Performance
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                {(['1h', '6h', '24h', '7d'] as const).map((range) => (
                  <Button
                    key={range}
                    variant={timeRange === range ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange(range)}
                  >
                    {range}
                  </Button>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        {error && (
          <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4 mx-6 mb-4">
            <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium">Error</span>
            </div>
            <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
          </div>
        )}
        <CardContent>
          {!currentMetrics ? (
            <div className="text-center py-12">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Performance Data</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Performance metrics are not available. This may be because the bot engine is offline or monitoring is not active.
              </p>
              <Button variant="outline" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Data
              </Button>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'overview' | 'system' | 'trading' | 'network')}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="system">System</TabsTrigger>
                <TabsTrigger value="trading">Trading</TabsTrigger>
                <TabsTrigger value="network">Network</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">CPU Usage</p>
                        <p className={`text-2xl font-bold ${getStatusColor(currentMetrics.cpu.usage, { warning: 70, critical: 90 })}`}>
                          {currentMetrics.cpu.usage.toFixed(1)}%
                        </p>
                      </div>
                      <Cpu className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <Progress 
                      value={currentMetrics.cpu.usage} 
                      className="mt-2"
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Memory Usage</p>
                        <p className={`text-2xl font-bold ${getStatusColor(currentMetrics.memory.usage, { warning: 80, critical: 95 })}`}>
                          {currentMetrics.memory.usage.toFixed(1)}%
                        </p>
                      </div>
                      <HardDrive className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <Progress 
                      value={currentMetrics.memory.usage} 
                      className="mt-2"
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Network Latency</p>
                        <p className={`text-2xl font-bold ${getStatusColor(currentMetrics.network.latency, { warning: 100, critical: 200 })}`}>
                          {currentMetrics.network.latency.toFixed(2)}ms
                        </p>
                      </div>
                      <Wifi className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <Badge variant={getStatusBadge(currentMetrics.network.latency, { warning: 100, critical: 200 })}>
                      {currentMetrics.network.latency < 50 ? 'Excellent' : 
                       currentMetrics.network.latency < 100 ? 'Good' : 
                       currentMetrics.network.latency < 200 ? 'Fair' : 'Poor'}
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Trade Execution</p>
                        <p className={`text-2xl font-bold ${getStatusColor(currentMetrics.trading.executionTime, { warning: 200, critical: 500 })}`}>
                          {currentMetrics.trading.executionTime.toFixed(2)}ms
                        </p>
                      </div>
                      <Zap className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <Badge variant={getStatusBadge(currentMetrics.trading.executionTime, { warning: 200, critical: 500 })}>
                      {currentMetrics.trading.executionTime < 100 ? 'Fast' : 
                       currentMetrics.trading.executionTime < 200 ? 'Good' : 
                       currentMetrics.trading.executionTime < 500 ? 'Slow' : 'Very Slow'}
                    </Badge>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">CPU & Memory Usage</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[200px] w-full">
                      <AreaChart data={filteredMetrics}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="timestamp" 
                          tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        />
                        <YAxis />
                        <Tooltip content={<ChartTooltipContent />} />
                        <Area 
                          type="monotone" 
                          dataKey="cpu.usage" 
                          stackId="1" 
                          stroke="var(--color-cpu)" 
                          fill="var(--color-cpu)" 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="memory.usage" 
                          stackId="2" 
                          stroke="var(--color-memory)" 
                          fill="var(--color-memory)" 
                        />
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Network & Trading Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[200px] w-full">
                      <LineChart data={filteredMetrics}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="timestamp" 
                          tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        />
                        <YAxis />
                        <Tooltip content={<ChartTooltipContent />} />
                        <Line 
                          type="monotone" 
                          dataKey="network.latency" 
                          stroke="var(--color-latency)" 
                          strokeWidth={2}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="trading.executionTime" 
                          stroke="var(--color-executionTime)" 
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="system" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Cpu className="h-5 w-5" />
                      CPU Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Usage</span>
                      <span className={`font-medium ${getStatusColor(currentMetrics.cpu.usage, { warning: 70, critical: 90 })}`}>
                        {currentMetrics.cpu.usage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={currentMetrics.cpu.usage} />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Cores</span>
                      <span className="font-medium">{currentMetrics.cpu.cores}</span>
                    </div>
                    
                    {currentMetrics.cpu.temperature && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Temperature</span>
                        <span className={`font-medium ${getStatusColor(currentMetrics.cpu.temperature, { warning: 70, critical: 85 })}`}>
                          {currentMetrics.cpu.temperature.toFixed(2)}°C
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <HardDrive className="h-5 w-5" />
                      Memory & Storage
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Memory Usage</span>
                      <span className={`font-medium ${getStatusColor(currentMetrics.memory.usage, { warning: 80, critical: 95 })}`}>
                        {currentMetrics.memory.usage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={currentMetrics.memory.usage} />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Used</span>
                      <span className="font-medium">{formatBytes(currentMetrics.memory.used)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total</span>
                      <span className="font-medium">{formatBytes(currentMetrics.memory.total)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Disk Usage</span>
                      <span className={`font-medium ${getStatusColor(currentMetrics.system.diskUsage, { warning: 80, critical: 95 })}`}>
                        {currentMetrics.system.diskUsage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={currentMetrics.system.diskUsage} />
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    System Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {formatUptime(currentMetrics.system.uptime)}
                      </div>
                      <div className="text-sm text-muted-foreground">System Uptime</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {currentMetrics.system.loadAverage.toFixed(2)}
                      </div>
                      <div className="text-sm text-muted-foreground">Load Average</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {currentMetrics.cpu.cores}
                      </div>
                      <div className="text-sm text-muted-foreground">CPU Cores</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="trading" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Execution Time</p>
                        <p className={`text-2xl font-bold ${getStatusColor(currentMetrics.trading.executionTime, { warning: 200, critical: 500 })}`}>
                          {currentMetrics.trading.executionTime.toFixed(2)}ms
                        </p>
                      </div>
                      <Zap className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Orders/Second</p>
                        <p className="text-2xl font-bold text-primary">
                          {currentMetrics.trading.ordersPerSecond.toFixed(1)}
                        </p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Error Rate</p>
                        <p className={`text-2xl font-bold ${getStatusColor(currentMetrics.trading.errorRate, { warning: 5, critical: 10 })}`}>
                          {currentMetrics.trading.errorRate.toFixed(2)}%
                        </p>
                      </div>
                      <AlertTriangle className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Trading Performance Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <LineChart data={filteredMetrics}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="timestamp" 
                        tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                      />
                      <YAxis />
                      <Tooltip content={<ChartTooltipContent />} />
                      <Line 
                        type="monotone" 
                        dataKey="trading.executionTime" 
                        stroke="var(--color-executionTime)" 
                        strokeWidth={2}
                        name="Execution Time (ms)"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="trading.ordersPerSecond" 
                        stroke="var(--color-cpu)" 
                        strokeWidth={2}
                        name="Orders/Second"
                      />
                    </LineChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="network" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Latency</p>
                        <p className={`text-2xl font-bold ${getStatusColor(currentMetrics.network.latency, { warning: 100, critical: 200 })}`}>
                          {currentMetrics.network.latency.toFixed(2)}ms
                        </p>
                      </div>
                      <Wifi className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Throughput</p>
                        <p className="text-2xl font-bold text-primary">
                          {currentMetrics.network.throughput.toFixed(1)} MB/s
                        </p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Connections</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {currentMetrics.network.connections}
                        </p>
                      </div>
                      <Activity className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Network Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <AreaChart data={filteredMetrics}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="timestamp" 
                        tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                      />
                      <YAxis />
                      <Tooltip content={<ChartTooltipContent />} />
                      <Area 
                        type="monotone" 
                        dataKey="network.latency" 
                        stroke="var(--color-latency)" 
                        fill="var(--color-latency)" 
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
