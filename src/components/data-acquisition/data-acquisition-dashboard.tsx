/**
 * Data Acquisition Management Dashboard
 * 
 * Comprehensive dashboard for managing data acquisition components,
 * including data source management, streaming configuration, and real-time monitoring.
 */

import React, { useState, useEffect } from 'react';

import { 
  Activity, 
  Database, 
  Wifi, 
  WifiOff, 
  Play, 
  Pause, 
  RefreshCw,
  AlertTriangle,
  Clock,
  Shield
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  dataAcquisitionService
} from '@/services/data-acquisition-service';

import type {
  DataSource,
  StreamingConfig,
  DataQualityConfig,
  DataAcquisitionMetrics,
  LiveDataPoint,
  DataAcquisitionHealth
} from '@/services/data-acquisition-service';

interface DataAcquisitionDashboardProps {
  className?: string;
}

export default function DataAcquisitionDashboard({ 
  className 
}: DataAcquisitionDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [dataSources, setDataSources] = useState<Record<string, DataSource>>({});
  const [streamingConfig, setStreamingConfig] = useState<StreamingConfig | null>(null);
  const [dataQualityConfig, setDataQualityConfig] = useState<DataQualityConfig | null>(null);
  const [metrics, setMetrics] = useState<DataAcquisitionMetrics | null>(null);
  const [health, setHealth] = useState<DataAcquisitionHealth | null>(null);
  const [liveData, setLiveData] = useState<LiveDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // WebSocket connection
  useEffect(() => {
    dataAcquisitionService.connectWebSocket('dashboard');
    
    // Subscribe to real-time updates
    dataAcquisitionService.subscribe('metrics', (data) => {
      setMetrics(data);
    });

    dataAcquisitionService.subscribe('live_data', (data) => {
      if (data.symbol) {
        setLiveData(prev => {
          const existing = prev.find(item => item.symbol === data.symbol);
          if (existing) {
            return prev.map(item => 
              item.symbol === data.symbol ? { ...item, ...data } : item
            );
          } else {
            return [...prev, data];
          }
        });
      }
    });

    dataAcquisitionService.subscribe('connection_update', (data) => {
      setDataSources(prev => ({
        ...prev,
        [data.source]: {
          ...prev[data.source],
          status: data.status === 'connected' ? 'connected' : 'disconnected'
        }
      }));
    });

    dataAcquisitionService.subscribe('streaming_started', (data) => {
      console.log('Streaming started:', data);
    });

    dataAcquisitionService.subscribe('streaming_stopped', (data) => {
      console.log('Streaming stopped:', data);
    });

    // Check connection status
    const checkConnection = () => {
      setWsConnected(dataAcquisitionService.isConnected());
    };

    const interval = setInterval(checkConnection, 1000);
    checkConnection();

    return () => {
      clearInterval(interval);
      dataAcquisitionService.disconnect();
    };
  }, []);

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      if (activeTab === 'overview') {
        loadHealth();
        loadMetrics();
      } else if (activeTab === 'live-data') {
        loadLiveData();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [activeTab, autoRefresh]);

  const loadInitialData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [
        sources,
        streaming,
        quality,
        healthData,
        metricsData
      ] = await Promise.all([
        dataAcquisitionService.getDataSources(),
        dataAcquisitionService.getStreamingConfig(),
        dataAcquisitionService.getDataQualityConfig(),
        dataAcquisitionService.getHealth(),
        dataAcquisitionService.getMetrics()
      ]);

      setDataSources(sources);
      setStreamingConfig(streaming);
      setDataQualityConfig(quality);
      setHealth(healthData);
      setMetrics(metricsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadHealth = async () => {
    try {
      const healthData = await dataAcquisitionService.getHealth();
      setHealth(healthData);
    } catch (err) {
      console.error('Failed to load health:', err);
    }
  };

  const loadMetrics = async () => {
    try {
      const metricsData = await dataAcquisitionService.getMetrics();
      setMetrics(metricsData);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    }
  };

  const loadLiveData = async () => {
    try {
      const liveData = await dataAcquisitionService.getLiveData(['EURUSD', 'GBPUSD', 'USDJPY']);
      setLiveData(liveData);
    } catch (err) {
      console.error('Failed to load live data:', err);
    }
  };

  const handleConnectDataSource = async (sourceType: string) => {
    try {
      const config = getDefaultConfig(sourceType);
      await dataAcquisitionService.connectDataSource(sourceType, config);
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect data source');
    }
  };

  const handleDisconnectDataSource = async (sourceType: string) => {
    try {
      await dataAcquisitionService.disconnectDataSource(sourceType);
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disconnect data source');
    }
  };

  const handleTestConnection = async (sourceType: string) => {
    try {
      const config = getDefaultConfig(sourceType);
      const result = await dataAcquisitionService.testConnection(sourceType, config);
      
      if (result.success) {
        setError(null);
      } else {
        setError(result.error_message || 'Connection test failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection test failed');
    }
  };

  const handleStartStreaming = async () => {
    try {
      await dataAcquisitionService.startStreaming(['EURUSD', 'GBPUSD'], ['1m', '5m']);
      await dataAcquisitionService.startStreamingViaWebSocket(['EURUSD', 'GBPUSD'], ['1m', '5m']);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start streaming');
    }
  };

  const handleStopStreaming = async () => {
    try {
      await dataAcquisitionService.stopStreaming();
      await dataAcquisitionService.stopStreamingViaWebSocket();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stop streaming');
    }
  };

  const getDefaultConfig = (sourceType: string): Record<string, any> => {
    switch (sourceType) {
      case 'mt5':
        return {
          login: 123456,
          password: 'password',
          server: 'Demo-Server'
        };
      case 'deriv':
        return {
          app_id: 'your_app_id',
          api_token: 'your_api_token'
        };
      case 'simulation':
        return {
          symbols: ['EURUSD', 'GBPUSD'],
          volatility: 0.001
        };
      default:
        return {};
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-500';
      case 'disconnected':
        return 'bg-red-500';
      case 'connecting':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading data acquisition dashboard...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Acquisition Management</h1>
          <p className="text-muted-foreground">
            Manage data sources, streaming configuration, and real-time monitoring
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Label htmlFor="auto-refresh">Auto Refresh</Label>
            <Switch
              id="auto-refresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
            />
          </div>
          <Button onClick={loadInitialData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Connection Status */}
      <Alert className={wsConnected ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
        <div className="flex items-center">
          {wsConnected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          <AlertDescription className="ml-2">
            WebSocket {wsConnected ? 'Connected' : 'Disconnected'} - 
            Real-time updates {wsConnected ? 'enabled' : 'disabled'}
          </AlertDescription>
        </div>
      </Alert>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sources">Data Sources</TabsTrigger>
          <TabsTrigger value="streaming">Streaming</TabsTrigger>
          <TabsTrigger value="quality">Data Quality</TabsTrigger>
          <TabsTrigger value="live-data">Live Data</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Health Status */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Health</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {health?.overall_status || 'Unknown'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {health?.data_sources.connected || 0} of {health?.data_sources.total_available || 0} sources connected
                </p>
              </CardContent>
            </Card>

            {/* Total Ticks Processed */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ticks Processed</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metrics?.total_ticks_processed?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {metrics?.total_ticks_failed || 0} failed
                </p>
              </CardContent>
            </Card>

            {/* Average Latency */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Latency</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metrics?.average_latency_ms?.toFixed(1) || '0.0'}ms
                </div>
                <p className="text-xs text-muted-foreground">
                  Max: {metrics?.max_latency_ms?.toFixed(1) || '0.0'}ms
                </p>
              </CardContent>
            </Card>

            {/* Data Quality Score */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Data Quality</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {((metrics?.data_quality_score || 0) * 100).toFixed(1)}%
                </div>
                <Progress 
                  value={(metrics?.data_quality_score || 0) * 100} 
                  className="mt-2"
                />
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common data acquisition operations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleStartStreaming} size="sm">
                  <Play className="h-4 w-4 mr-2" />
                  Start Streaming
                </Button>
                <Button onClick={handleStopStreaming} variant="outline" size="sm">
                  <Pause className="h-4 w-4 mr-2" />
                  Stop Streaming
                </Button>
                <Button onClick={loadLiveData} variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Live Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Sources Tab */}
        <TabsContent value="sources" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Sources</CardTitle>
              <CardDescription>Manage connections to various data providers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(dataSources).map(([key, source]) => (
                  <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(source.status)}`} />
                      <div>
                        <h3 className="font-medium">{source.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {source.capabilities.join(', ')} • {source.latency} latency • {source.reliability} reliability
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={source.status === 'connected' ? 'default' : 'secondary'}>
                        {source.status}
                      </Badge>
                      <Button
                        onClick={() => handleTestConnection(key)}
                        variant="outline"
                        size="sm"
                      >
                        Test
                      </Button>
                      {source.status === 'connected' ? (
                        <Button
                          onClick={() => handleDisconnectDataSource(key)}
                          variant="destructive"
                          size="sm"
                        >
                          Disconnect
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleConnectDataSource(key)}
                          size="sm"
                        >
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Streaming Tab */}
        <TabsContent value="streaming" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Streaming Configuration</CardTitle>
              <CardDescription>Configure real-time data streaming parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {streamingConfig && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Symbols</Label>
                    <Input 
                      value={streamingConfig.symbols.join(', ')} 
                      readOnly 
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Timeframes</Label>
                    <Input 
                      value={streamingConfig.timeframes.join(', ')} 
                      readOnly 
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Update Interval (ms)</Label>
                    <Input 
                      value={streamingConfig.update_interval_ms} 
                      readOnly 
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Buffer Size</Label>
                    <Input 
                      value={streamingConfig.buffer_size} 
                      readOnly 
                      className="mt-1"
                    />
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <Switch 
                  checked={streamingConfig?.enable_validation || false} 
                  disabled 
                />
                <Label>Enable Data Validation</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Quality Tab */}
        <TabsContent value="quality" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Quality Configuration</CardTitle>
              <CardDescription>Configure data validation and quality checks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {dataQualityConfig && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Duplicate Detection</Label>
                    <Switch 
                      checked={dataQualityConfig.enable_duplicate_detection} 
                      disabled 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Enable Price Validation</Label>
                    <Switch 
                      checked={dataQualityConfig.enable_price_validation} 
                      disabled 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Enable Volume Validation</Label>
                    <Switch 
                      checked={dataQualityConfig.enable_volume_validation} 
                      disabled 
                    />
                  </div>
                  <div>
                    <Label>Duplicate Window (seconds)</Label>
                    <Input 
                      value={dataQualityConfig.duplicate_window_seconds} 
                      readOnly 
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Max Price Deviation</Label>
                    <Input 
                      value={dataQualityConfig.max_price_deviation} 
                      readOnly 
                      className="mt-1"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Live Data Tab */}
        <TabsContent value="live-data" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Live Market Data</CardTitle>
              <CardDescription>Real-time market data from connected sources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {liveData.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {liveData.map((data, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">{data.symbol}</h3>
                          <Badge variant="outline">{data.source}</Badge>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Bid:</span>
                            <span className="font-mono">{data.bid.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Ask:</span>
                            <span className="font-mono">{data.ask.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Last:</span>
                            <span className="font-mono">{data.last.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Volume:</span>
                            <span className="font-mono">{data.volume.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Time:</span>
                            <span className="text-xs">{new Date(data.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No live data available. Start streaming to see real-time data.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monitoring Tab */}
        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Real-time performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {metrics && (
                  <>
                    <div className="flex justify-between">
                      <span>Error Rate</span>
                      <span className="font-mono">{(metrics.error_rate * 100).toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Throughput</span>
                      <span className="font-mono">{metrics.throughput_per_second?.toFixed(0) || 0} ticks/s</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Buffer Utilization</span>
                      <span className="font-mono">{(metrics.buffer_utilization ? metrics.buffer_utilization * 100 : 0).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Connection Uptime</span>
                      <span className="font-mono">
                        {Math.floor(metrics.connection_uptime_seconds / 3600)}h {Math.floor((metrics.connection_uptime_seconds % 3600) / 60)}m
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Overall system status and health indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {health && (
                  <>
                    <div className="flex justify-between">
                      <span>Overall Status</span>
                      <Badge variant={health.overall_status === 'healthy' ? 'default' : 'destructive'}>
                        {health.overall_status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Data Sources</span>
                      <span>{health.data_sources.connected}/{health.data_sources.total_available}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Streaming Active</span>
                      <Badge variant={health.streaming.active ? 'default' : 'secondary'}>
                        {health.streaming.active ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Data Quality Score</span>
                      <span className="font-mono">{(health.data_quality.score * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Latency</span>
                      <span className="font-mono">{health.performance.average_latency_ms.toFixed(1)}ms</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
