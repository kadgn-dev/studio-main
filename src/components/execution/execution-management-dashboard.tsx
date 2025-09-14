/**
 * Execution Management Dashboard
 * 
 * Comprehensive dashboard for managing execution components including
 * configuration management, batch processing, and real-time monitoring.
 */

"use client";

import React, { useState, useEffect } from 'react';

import { 
  Settings, 
  Play, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Activity, 
  BarChart3, 
  Clock, 
  Zap,
  Network,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  executionManagementService 
} from '@/services/execution-management-service';

import type { 
  ExecutionConfig, 
  ExecutionMetrics, 
  BatchOrderRequest, 
  ExecutionMode, 
  ConfigChange, 
  BatchResult, 
  ExecutionHealth 
} from '@/services/execution-management-service';

interface ExecutionManagementDashboardProps {
  className?: string;
}

export default function ExecutionManagementDashboard({ 
  className 
}: ExecutionManagementDashboardProps) {
  // State management
  const [config, setConfig] = useState<ExecutionConfig | null>(null);
  const [metrics, setMetrics] = useState<ExecutionMetrics | null>(null);
  const [health, setHealth] = useState<ExecutionHealth | null>(null);
  const [modes, setModes] = useState<Record<string, ExecutionMode>>({});
  const [configHistory, setConfigHistory] = useState<ConfigChange[]>([]);
  const [batchHistory, setBatchHistory] = useState<BatchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  // Form states
  const [configUpdates, setConfigUpdates] = useState<Record<string, any>>({});
  const [newOrder, setNewOrder] = useState<BatchOrderRequest>({
    symbol: 'EURUSD',
    side: 'buy',
    volume: 0.01,
    order_type: 'market',
    priority: 'normal'
  });

  // Initialize dashboard
  useEffect(() => {
    initializeDashboard();
    connectWebSocket();
    
    return () => {
      executionManagementService.disconnect();
    };
  }, []);

  const initializeDashboard = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load initial data
      const [configData, metricsData, healthData, modesData] = await Promise.all([
        executionManagementService.getExecutionConfig(),
        executionManagementService.getBatchMetrics(),
        executionManagementService.getExecutionHealth(),
        executionManagementService.getAvailableModes()
      ]);
      
      setConfig(configData);
      setMetrics(metricsData);
      setHealth(healthData);
      setModes(modesData);
      
      // Load history
      const [configHist, batchHist] = await Promise.all([
        executionManagementService.getConfigHistory(50),
        executionManagementService.getBatchHistory(50)
      ]);
      
      setConfigHistory(configHist);
      setBatchHistory(batchHist);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load execution data');
    } finally {
      setLoading(false);
    }
  };

  const connectWebSocket = () => {
    executionManagementService.connectWebSocket('execution-dashboard');
    
    // Subscribe to real-time updates
    executionManagementService.subscribe('metrics_update', (data) => {
      if (data.batch_processing) {
        setMetrics(data.batch_processing);
      }
      if (data.health) {
        setHealth(prev => ({ ...prev, ...data.health }));
      }
    });
    
    executionManagementService.subscribe('config_update', () => {
      // Refresh config when changes are made
      executionManagementService.getExecutionConfig().then(setConfig);
    });
    
    executionManagementService.subscribe('batch_update', (data) => {
      setBatchHistory(prev => [data, ...prev.slice(0, 49)]);
    });
    
    // Check connection status
    setWsConnected(executionManagementService.isConnected());
    
    // Monitor connection status
    const interval = setInterval(() => {
      setWsConnected(executionManagementService.isConnected());
    }, 1000);
    
    return () => clearInterval(interval);
  };

  const handleConfigUpdate = async () => {
    if (Object.keys(configUpdates).length === 0) return;
    
    setLoading(true);
    try {
      const success = await executionManagementService.updateExecutionConfig(
        configUpdates,
        'dashboard',
        'Configuration update from dashboard'
      );
      
      if (success) {
        setConfigUpdates({});
        await initializeDashboard();
      } else {
        setError('Failed to update configuration');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOrder = async () => {
    setLoading(true);
    try {
      const result = await executionManagementService.submitBatchOrder(newOrder);
      console.log('Order submitted:', result);
      
      // Reset form
      setNewOrder({
        symbol: 'EURUSD',
        side: 'buy',
        volume: 0.01,
        order_type: 'market',
        priority: 'normal'
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit order');
    } finally {
      setLoading(false);
    }
  };

  const handleFlushOrders = async () => {
    setLoading(true);
    try {
      const result = await executionManagementService.flushPendingOrders();
      console.log('Orders flushed:', result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to flush orders');
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-500';
      case 'degraded': return 'text-yellow-500';
      case 'unhealthy': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getHealthIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4" />;
      case 'degraded': return <AlertTriangle className="h-4 w-4" />;
      case 'unhealthy': return <XCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  if (loading && !config) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading execution dashboard...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Execution Management</h2>
          <p className="text-muted-foreground">
            Manage execution configuration, batch processing, and real-time monitoring
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={wsConnected ? "default" : "destructive"}>
            {wsConnected ? "Connected" : "Disconnected"}
          </Badge>
          <Button onClick={initializeDashboard} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Health Status */}
      {health && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {getHealthIcon(health.status)}
              <span>System Health</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-medium">Overall Status</Label>
                <div className={`flex items-center space-x-2 ${getHealthColor(health.status)}`}>
                  <span className="font-semibold capitalize">{health.status}</span>
                  <span className="text-sm">({health.health_score}/100)</span>
                </div>
                <Progress value={health.health_score} className="mt-2" />
              </div>
              <div>
                <Label className="text-sm font-medium">Configuration</Label>
                <div className="flex items-center space-x-2">
                  {health.config_healthy ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span className="text-sm">
                    {health.config_healthy ? 'Healthy' : 'Issues Found'}
                  </span>
                </div>
                {health.config_issues.length > 0 && (
                  <div className="text-xs text-red-500 mt-1">
                    {health.config_issues.length} issue(s)
                  </div>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Connection</Label>
                <div className="flex items-center space-x-2">
                  {wsConnected ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span className="text-sm">
                    {wsConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="batch-processing">Batch Processing</TabsTrigger>
          <TabsTrigger value="execution-modes">Execution Modes</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metrics Cards */}
            {metrics && (
              <>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metrics.total_orders}</div>
                    <p className="text-xs text-muted-foreground">
                      {metrics.successful_orders} successful
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {(metrics.success_rate * 100).toFixed(1)}%
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {metrics.failed_orders} failed
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Execution Time</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {metrics.average_execution_time.toFixed(2)}s
                    </div>
                    <p className="text-xs text-muted-foreground">
                      per batch
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Batch Size</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {metrics.average_batch_size.toFixed(1)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      orders per batch
                    </p>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {batchHistory.slice(0, 5).map((batch, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center space-x-2">
                      {batch.success ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span className="text-sm font-medium">{batch.batch_id}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {batch.successful_orders}/{batch.processed_orders} orders
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Configuration Tab */}
        <TabsContent value="configuration" className="space-y-4">
          {config && (
            <Card>
              <CardHeader>
                <CardTitle>Execution Configuration</CardTitle>
                <CardDescription>
                  Current execution settings and parameters
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="mode">Execution Mode</Label>
                    <Select
                      value={configUpdates.mode || config.mode}
                      onValueChange={(value) => setConfigUpdates(prev => ({ ...prev, mode: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="file">File</SelectItem>
                        <SelectItem value="direct">Direct API</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                        <SelectItem value="adaptive">Adaptive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="default_lot_size">Default Lot Size</Label>
                    <Input
                      id="default_lot_size"
                      type="number"
                      step="0.01"
                      value={configUpdates.default_lot_size || config.default_lot_size}
                      onChange={(e) => setConfigUpdates(prev => ({ 
                        ...prev, 
                        default_lot_size: parseFloat(e.target.value) 
                      }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="max_retries">Max Retries</Label>
                    <Input
                      id="max_retries"
                      type="number"
                      value={configUpdates.max_retries || config.max_retries}
                      onChange={(e) => setConfigUpdates(prev => ({ 
                        ...prev, 
                        max_retries: parseInt(e.target.value) 
                      }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="execution_timeout">Execution Timeout (s)</Label>
                    <Input
                      id="execution_timeout"
                      type="number"
                      value={configUpdates.execution_timeout || config.execution_timeout}
                      onChange={(e) => setConfigUpdates(prev => ({ 
                        ...prev, 
                        execution_timeout: parseInt(e.target.value) 
                      }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="batch_size">Batch Size</Label>
                    <Input
                      id="batch_size"
                      type="number"
                      value={configUpdates.batch_size || config.batch_size}
                      onChange={(e) => setConfigUpdates(prev => ({ 
                        ...prev, 
                        batch_size: parseInt(e.target.value) 
                      }))}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="async_execution"
                      checked={configUpdates.async_execution !== undefined ? configUpdates.async_execution : config.async_execution}
                      onCheckedChange={(checked) => setConfigUpdates(prev => ({ 
                        ...prev, 
                        async_execution: checked 
                      }))}
                    />
                    <Label htmlFor="async_execution">Async Execution</Label>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setConfigUpdates({})}
                    disabled={Object.keys(configUpdates).length === 0}
                  >
                    Reset
                  </Button>
                  <Button 
                    onClick={handleConfigUpdate}
                    disabled={Object.keys(configUpdates).length === 0 || loading}
                  >
                    {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Settings className="h-4 w-4 mr-2" />}
                    Update Configuration
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Configuration History */}
          <Card>
            <CardHeader>
              <CardTitle>Configuration History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Field</TableHead>
                    <TableHead>Old Value</TableHead>
                    <TableHead>New Value</TableHead>
                    <TableHead>Changed By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {configHistory.slice(0, 10).map((change, index) => (
                    <TableRow key={index}>
                      <TableCell className="text-sm">
                        {new Date(change.timestamp).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-medium">{change.field}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {String(change.old_value)}
                      </TableCell>
                      <TableCell>{String(change.new_value)}</TableCell>
                      <TableCell>{change.changed_by}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Batch Processing Tab */}
        <TabsContent value="batch-processing" className="space-y-4">
          {/* Submit Order */}
          <Card>
            <CardHeader>
              <CardTitle>Submit Order</CardTitle>
              <CardDescription>
                Submit a new order for batch processing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="symbol">Symbol</Label>
                  <Input
                    id="symbol"
                    value={newOrder.symbol}
                    onChange={(e) => setNewOrder(prev => ({ ...prev, symbol: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="side">Side</Label>
                  <Select
                    value={newOrder.side}
                    onValueChange={(value: 'buy' | 'sell') => setNewOrder(prev => ({ ...prev, side: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buy">Buy</SelectItem>
                      <SelectItem value="sell">Sell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="volume">Volume</Label>
                  <Input
                    id="volume"
                    type="number"
                    step="0.01"
                    value={newOrder.volume}
                    onChange={(e) => setNewOrder(prev => ({ ...prev, volume: parseFloat(e.target.value) }))}
                  />
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={newOrder.priority}
                    onValueChange={(value: 'low' | 'normal' | 'high' | 'urgent') => setNewOrder(prev => ({ ...prev, priority: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button onClick={handleSubmitOrder} disabled={loading}>
                  {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Play className="h-4 w-4 mr-2" />}
                  Submit Order
                </Button>
                <Button variant="outline" onClick={handleFlushOrders} disabled={loading}>
                  <Zap className="h-4 w-4 mr-2" />
                  Flush Orders
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Batch History */}
          <Card>
            <CardHeader>
              <CardTitle>Batch History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Execution Time</TableHead>
                    <TableHead>Errors</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batchHistory.slice(0, 20).map((batch, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{batch.batch_id}</TableCell>
                      <TableCell>
                        <Badge variant={batch.success ? "default" : "destructive"}>
                          {batch.success ? "Success" : "Failed"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {batch.successful_orders}/{batch.processed_orders}
                      </TableCell>
                      <TableCell>{batch.execution_time.toFixed(2)}s</TableCell>
                      <TableCell>
                        {batch.errors.length > 0 ? (
                          <Badge variant="destructive">{batch.errors.length}</Badge>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Execution Modes Tab */}
        <TabsContent value="execution-modes" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(modes).map(([key, mode]) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Network className="h-5 w-5" />
                    <span>{mode.name}</span>
                  </CardTitle>
                  <CardDescription>{mode.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Batch Support:</span>
                      <Badge variant={mode.capabilities.supports_batch ? "default" : "secondary"}>
                        {mode.capabilities.supports_batch ? "Yes" : "No"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Real-time:</span>
                      <Badge variant={mode.capabilities.supports_real_time ? "default" : "secondary"}>
                        {mode.capabilities.supports_real_time ? "Yes" : "No"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Latency:</span>
                      <Badge variant="outline">{mode.capabilities.latency}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Reliability:</span>
                      <Badge variant="outline">{mode.capabilities.reliability}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Throughput:</span>
                      <Badge variant="outline">{mode.capabilities.throughput}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Monitoring Tab */}
        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>WebSocket Connection:</span>
                    <Badge variant={wsConnected ? "default" : "destructive"}>
                      {wsConnected ? "Connected" : "Disconnected"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Configuration Health:</span>
                    <Badge variant={health?.config_healthy ? "default" : "destructive"}>
                      {health?.config_healthy ? "Healthy" : "Issues"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Batch Processing:</span>
                    <Badge variant="default">Active</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                {metrics && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Success Rate</span>
                        <span>{(metrics.success_rate * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={metrics.success_rate * 100} className="mt-1" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Error Rate</span>
                        <span>{(metrics.error_rate * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={metrics.error_rate * 100} className="mt-1" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
