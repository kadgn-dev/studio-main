"use client"

import React, { useState, useEffect, useCallback } from 'react';

import { 
  BarChart3, 
  Settings, 
  RefreshCw, 
  Play,
  Pause,
  TrendingUp,
  Activity,
  Target,
  Zap
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  chartingService
} from '@/services/charting-service';

import { ChartSettings } from './chart-settings';
import { DrawingTools } from './drawing-tools';
import { IndicatorManager } from './indicator-manager';
import { InteractiveChart } from './interactive-chart';
import { PatternRecognition } from './pattern-recognition';

import type { 
  ChartData, 
  TechnicalIndicator, 
  ChartConfiguration,
  ChartIndicator,
  DrawingTool
} from '@/services/charting-service';

interface ChartingDashboardProps {
  className?: string;
}

export default function ChartingDashboard({ className }: ChartingDashboardProps) {
  const [activeTab, setActiveTab] = useState('chart');
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [availableIndicators, setAvailableIndicators] = useState<TechnicalIndicator[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedSymbol, setSelectedSymbol] = useState('Volatility 75 Index');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1H');
  const [showSettings, setShowSettings] = useState(false);

  // Deriv Synthetic Indices - Source of Truth from Bot Engine
  const [symbols] = useState<string[]>([
    'Volatility 75 Index',
    'Volatility 100 Index', 
    'Volatility 150 Index'
  ]);
  const timeframes = ['1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W'];

  const loadInitialData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Load chart data
      const data = await chartingService.getChartData(selectedSymbol, selectedTimeframe);
      setChartData(data);
      
      // Load available indicators
      const indicators = await chartingService.getAvailableIndicators();
      setAvailableIndicators(indicators);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chart data');
    } finally {
      setIsLoading(false);
    }
  }, [selectedSymbol, selectedTimeframe]);

  const loadChartData = useCallback(async (symbol: string, timeframe: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await chartingService.getChartData(symbol, timeframe);
      setChartData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chart data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadIndicators = useCallback(async () => {
    try {
      const indicators = await chartingService.getAvailableIndicators();
      setAvailableIndicators(indicators);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load indicators');
    }
  }, []);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribeChartData = chartingService.subscribe('chart_data_update', (_data) => {
      if (_data && 'symbol' in _data && 'timeframe' in _data && 'data' in _data) {
        setChartData(_data as ChartData);
      }
    });

    const unsubscribeConfig = chartingService.subscribe('config_updated', (_data) => {
      if (_data && 'autoRefresh' in _data && 'symbol' in _data && 'timeframe' in _data) {
        setAutoRefresh((_data as unknown as ChartConfiguration).autoRefresh);
      }
    });

    return () => {
      unsubscribeChartData();
      unsubscribeConfig();
    };
  }, []);

  // Update chart when symbol or timeframe changes
  useEffect(() => {
    if (selectedSymbol && selectedTimeframe) {
      loadChartData(selectedSymbol, selectedTimeframe);
    }
    loadIndicators();
  }, [selectedSymbol, selectedTimeframe]);

  const handleRefresh = useCallback(() => {
    loadChartData(selectedSymbol, selectedTimeframe);
  }, [selectedSymbol, selectedTimeframe]);

  const handleSymbolChange = (symbol: string) => {
    setSelectedSymbol(symbol);
    chartingService.updateConfiguration({ symbol });
  };

  const handleTimeframeChange = (timeframe: string) => {
    setSelectedTimeframe(timeframe);
    chartingService.updateConfiguration({ timeframe });
  };

  const handleAutoRefreshToggle = () => {
    const newAutoRefresh = !autoRefresh;
    setAutoRefresh(newAutoRefresh);
    chartingService.updateConfiguration({ autoRefresh: newAutoRefresh });
  };

  const handleAddIndicator = (indicator: ChartIndicator) => {
    chartingService.addIndicator(indicator);
  };

  const handleRemoveIndicator = (indicatorId: string) => {
    chartingService.removeIndicator(indicatorId);
  };

  const handleUpdateIndicator = (indicatorId: string, updates: Partial<ChartIndicator>) => {
    chartingService.updateIndicator(indicatorId, updates);
  };

  const handleAddDrawing = (drawing: DrawingTool) => {
    chartingService.addDrawing(drawing);
  };

  const handleRemoveDrawing = (drawingId: string) => {
    chartingService.removeDrawing(drawingId);
  };

  const formatNumber = (value: number, decimals: number = 4) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Deriv Synthetic Indices Charting</h1>
          <p className="text-muted-foreground">
            Advanced charting for Deriv synthetic indices - Volatility 75, 100, and 150 Index
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAutoRefreshToggle}
            className={autoRefresh ? 'bg-green-50 text-green-700' : ''}
          >
            {autoRefresh ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
            {autoRefresh ? 'Auto Refresh' : 'Manual'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(true)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 bg-red-500 rounded-full"></div>
            <span className="text-red-800 font-medium">Error</span>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
        </div>
      )}

      {/* Chart Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Instrument</label>
                <Select value={selectedSymbol} onValueChange={handleSymbolChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {symbols.map(symbol => (
                      <SelectItem key={symbol} value={symbol}>
                        {symbol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Timeframe</label>
                <Select value={selectedTimeframe} onValueChange={handleTimeframeChange}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeframes.map(timeframe => (
                      <SelectItem key={timeframe} value={timeframe}>
                        {timeframe}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {chartData && (
                <>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Last Price</p>
                    <p className="font-bold text-lg">
                      {formatNumber(chartData.data[chartData.data.length - 1]?.close || 0)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Change</p>
                    <div className="flex items-center space-x-1">
                      {chartData.data.length > 1 && (
                        <>
                          {getChangeIcon(
                            chartData.data[chartData.data.length - 1].close - 
                            chartData.data[chartData.data.length - 2].close
                          )}
                          <span className={`font-medium ${getChangeColor(
                            chartData.data[chartData.data.length - 1].close - 
                            chartData.data[chartData.data.length - 2].close
                          )}`}>
                            {formatNumber(
                              Math.abs(
                                chartData.data[chartData.data.length - 1].close - 
                                chartData.data[chartData.data.length - 2].close
                              )
                            )}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Volume</p>
                    <p className="font-medium">
                      {chartData.data[chartData.data.length - 1]?.volume.toLocaleString() || '0'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="chart">Chart</TabsTrigger>
          <TabsTrigger value="indicators">Indicators</TabsTrigger>
          <TabsTrigger value="drawings">Drawings</TabsTrigger>
          <TabsTrigger value="patterns">Patterns</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
        </TabsList>

        {/* Chart Tab */}
        <TabsContent value="chart" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Interactive Chart - {selectedSymbol} ({selectedTimeframe})</span>
                <Badge variant="outline">
                  {chartData?.data.length || 0} bars
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="h-6 w-6 animate-spin" />
                    <span>Loading chart data...</span>
                  </div>
                </div>
              ) : chartData ? (
                <InteractiveChart 
                  data={chartData}
                  symbol={selectedSymbol}
                  timeframe={selectedTimeframe}
                  onDrawingAdd={handleAddDrawing}
                  onDrawingRemove={handleRemoveDrawing}
                />
              ) : (
                <div className="flex items-center justify-center h-96 text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                    <p className="text-lg font-medium">No chart data available</p>
                    <p className="text-sm">Select a symbol and timeframe to view the chart</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Indicators Tab */}
        <TabsContent value="indicators" className="space-y-6">
          <IndicatorManager 
            availableIndicators={availableIndicators}
            onAddIndicator={handleAddIndicator}
            onRemoveIndicator={handleRemoveIndicator}
            onUpdateIndicator={handleUpdateIndicator}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Drawings Tab */}
        <TabsContent value="drawings" className="space-y-6">
          <DrawingTools 
            onAddDrawing={handleAddDrawing}
            onRemoveDrawing={handleRemoveDrawing}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Patterns Tab */}
        <TabsContent value="patterns" className="space-y-6">
          <PatternRecognition 
            patterns={chartData?.patterns || []}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Technical Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="font-medium">Trend Analysis</p>
                  <p className="text-sm text-muted-foreground">Bullish</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="font-medium">Momentum</p>
                  <p className="text-sm text-muted-foreground">Strong</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Zap className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                  <p className="font-medium">Volatility</p>
                  <p className="text-sm text-muted-foreground">Medium</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Settings Dialog */}
      <ChartSettings 
        open={showSettings}
        onOpenChange={setShowSettings}
        config={chartingService.getConfiguration()}
        onConfigChange={(config) => chartingService.updateConfiguration(config)}
      />
    </div>
  );
}
