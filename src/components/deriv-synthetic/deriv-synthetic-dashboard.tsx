"use client"

import React, { useState, useEffect, useCallback } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Zap, 
  Shield, 
  BarChart3, 
  Settings, 
  RefreshCw, 
  Play, 
  Pause,
  DollarSign
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  derivSyntheticService
} from '@/services/deriv-synthetic-service';

import { SyntheticInstrumentSelector } from './synthetic-instrument-selector';
import { SyntheticMarketDataTable } from './synthetic-market-data-table';
import { SyntheticPerformanceAnalytics } from './synthetic-performance-analytics';
import { SyntheticRiskDashboard } from './synthetic-risk-dashboard';
import { SyntheticSettings } from './synthetic-settings';
import { SyntheticTradingParametersComponent } from './synthetic-trading-parameters';

import type { 
  DerivSyntheticInstrument, 
  SyntheticMarketData, 
  SyntheticRiskMetrics, 
  SyntheticPerformance,
  SyntheticConfig
} from '@/services/deriv-synthetic-service';

interface DerivSyntheticDashboardProps {
  className?: string;
}

export default function DerivSyntheticDashboard({ className }: DerivSyntheticDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [instruments, setInstruments] = useState<DerivSyntheticInstrument[]>([]);
  const [marketData, setMarketData] = useState<SyntheticMarketData[]>([]);
  const [riskMetrics, setRiskMetrics] = useState<SyntheticRiskMetrics[]>([]);
  const [performance, setPerformance] = useState<SyntheticPerformance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedInstrument, setSelectedInstrument] = useState<string>('V100');
  const [showSettings, setShowSettings] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribeMarketData = derivSyntheticService.subscribe('market_data_update', (data) => {
      if (Array.isArray(data)) {
        setMarketData(data as SyntheticMarketData[]);
      }
    });

    const unsubscribeRiskMetrics = derivSyntheticService.subscribe('risk_metrics_update', (data) => {
      if (Array.isArray(data)) {
        setRiskMetrics(data as SyntheticRiskMetrics[]);
      }
    });

    const unsubscribePerformance = derivSyntheticService.subscribe('performance_update', (data) => {
      if (Array.isArray(data)) {
        setPerformance(data as SyntheticPerformance[]);
      }
    });

    const unsubscribeConfig = derivSyntheticService.subscribe('config_update', (data) => {
      if (data && 'updateInterval' in data) {
        setAutoRefresh((data as unknown as SyntheticConfig).updateInterval > 0);
      }
    });

    return () => {
      unsubscribeMarketData();
      unsubscribeRiskMetrics();
      unsubscribePerformance();
      unsubscribeConfig();
    };
  }, []);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [instrumentsData, marketDataData, riskMetricsData, performanceData] = await Promise.all([
        derivSyntheticService.getInstruments(),
        derivSyntheticService.getMarketData(),
        derivSyntheticService.getRiskMetrics(),
        derivSyntheticService.getPerformance()
      ]);

      setInstruments(instrumentsData);
      setMarketData(marketDataData);
      setRiskMetrics(riskMetricsData);
      setPerformance(performanceData);

      if (instrumentsData.length > 0 && !selectedInstrument) {
        setSelectedInstrument(instrumentsData[0].symbol);
      }
    } catch (err) {
      setError('Failed to load Deriv synthetic data');
      console.error('Error loading Deriv synthetic data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = useCallback(() => {
    loadInitialData();
  }, []);

  const handleInstrumentChange = (symbol: string) => {
    setSelectedInstrument(symbol);
  };

  const handleAutoRefreshToggle = () => {
    const newAutoRefresh = !autoRefresh;
    setAutoRefresh(newAutoRefresh);
    derivSyntheticService.updateConfiguration({ 
      updateInterval: newAutoRefresh ? 1000 : 0 
    });
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };


  const getInstrumentTypeIcon = (type: string) => {
    switch (type) {
      case 'volatility':
        return <Zap className="h-4 w-4 text-purple-600" />;
      case 'boom':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'crash':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const selectedMarketData = marketData.find(data => data.symbol === selectedInstrument);
  const selectedRiskMetrics = riskMetrics.find(risk => risk.symbol === selectedInstrument);
  const selectedPerformance = performance.find(perf => perf.symbol === selectedInstrument);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Deriv Synthetic Instruments</h1>
          <p className="text-muted-foreground">
            Professional CFD trading for Deriv synthetic indices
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

      {/* Instrument Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Instrument</label>
                <Select value={selectedInstrument} onValueChange={handleInstrumentChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {instruments.map(instrument => (
                      <SelectItem key={instrument.symbol} value={instrument.symbol}>
                        <div className="flex items-center space-x-2">
                          {getInstrumentTypeIcon(instrument.type)}
                          <span>{instrument.symbol}</span>
                          <span className="text-muted-foreground">-</span>
                          <span className="text-muted-foreground">{instrument.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {selectedMarketData && (
                <>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Last Price</p>
                    <p className="font-bold text-lg">
                      {formatNumber(selectedMarketData.last)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Change</p>
                    <div className="flex items-center space-x-1">
                      {getChangeIcon(selectedMarketData.change)}
                      <span className={`font-medium ${getChangeColor(selectedMarketData.change)}`}>
                        {formatNumber(Math.abs(selectedMarketData.change))}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Volatility</p>
                    <p className="font-medium">
                      {formatNumber(selectedMarketData.volatility * 100)}%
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
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="instruments">Instruments</TabsTrigger>
          <TabsTrigger value="market-data">Market Data</TabsTrigger>
          <TabsTrigger value="risk">Risk</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="trading">Trading</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Instruments</p>
                    <p className="text-2xl font-bold">{instruments.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Activity className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Active Instruments</p>
                    <p className="text-2xl font-bold">
                      {instruments.filter(i => i.isActive).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-yellow-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total PnL</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(performance.reduce((sum, p) => sum + p.totalPnL, 0))}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-red-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Risk Level</p>
                    <p className="text-2xl font-bold">
                      {riskMetrics.length > 0 ? 
                        Math.round(riskMetrics.reduce((sum, r) => sum + r.riskUtilization, 0) / riskMetrics.length) + '%' : 
                        '0%'
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Instrument Details */}
          {selectedMarketData && selectedRiskMetrics && selectedPerformance && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    {getInstrumentTypeIcon(instruments.find(i => i.symbol === selectedInstrument)?.type || '')}
                    <span>Market Data</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Bid/Ask</p>
                      <p className="font-medium">
                        {formatNumber(selectedMarketData.bid)} / {formatNumber(selectedMarketData.ask)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">High/Low</p>
                      <p className="font-medium">
                        {formatNumber(selectedMarketData.high)} / {formatNumber(selectedMarketData.low)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Volume</p>
                      <p className="font-medium">
                        {selectedMarketData.volume.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Spread</p>
                      <p className="font-medium">
                        {formatNumber(selectedMarketData.spread)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-4 w-4 text-red-600" />
                    <span>Risk Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Risk</p>
                      <p className="font-medium">
                        {formatCurrency(selectedRiskMetrics.currentRisk)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Risk Utilization</p>
                      <p className="font-medium">
                        {formatNumber(selectedRiskMetrics.riskUtilization)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Margin Level</p>
                      <p className="font-medium">
                        {formatNumber(selectedRiskMetrics.marginLevel)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Free Margin</p>
                      <p className="font-medium">
                        {formatCurrency(selectedRiskMetrics.freeMargin)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-green-600" />
                    <span>Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Win Rate</p>
                      <p className="font-medium">
                        {formatNumber(selectedPerformance.winRate)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Trades</p>
                      <p className="font-medium">
                        {selectedPerformance.totalTrades}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Profit Factor</p>
                      <p className="font-medium">
                        {formatNumber(selectedPerformance.profitFactor)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Max Drawdown</p>
                      <p className="font-medium">
                        {formatNumber(selectedPerformance.maxDrawdown)}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Instruments Tab */}
        <TabsContent value="instruments" className="space-y-6">
          <SyntheticInstrumentSelector 
            instruments={instruments}
            selectedInstrument={selectedInstrument}
            onInstrumentSelect={handleInstrumentChange}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Market Data Tab */}
        <TabsContent value="market-data" className="space-y-6">
          <SyntheticMarketDataTable 
            data={marketData}
            instruments={instruments}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Risk Tab */}
        <TabsContent value="risk" className="space-y-6">
          <SyntheticRiskDashboard 
            riskMetrics={riskMetrics}
            instruments={instruments}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <SyntheticPerformanceAnalytics 
            performance={performance}
            instruments={instruments}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Trading Tab */}
        <TabsContent value="trading" className="space-y-6">
          <SyntheticTradingParametersComponent 
            symbol={selectedInstrument}
            instruments={instruments}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>

      {/* Settings Dialog */}
      <SyntheticSettings 
        open={showSettings}
        onOpenChange={setShowSettings}
        config={derivSyntheticService.getConfiguration()}
        onConfigChange={(config) => derivSyntheticService.updateConfiguration(config)}
      />
    </div>
  );
}
