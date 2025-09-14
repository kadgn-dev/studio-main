"use client"

import React, { useState, useEffect, useCallback } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  AlertTriangle,
  Bell,
  RefreshCw,
  Settings,
  Play,
  Pause,
  BarChart3,
  Globe,
  Volume2,
  Clock
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  marketDataService 
} from '@/services/market-data-service';

import { MarketDataSettings } from './market-data-settings';
import { MarketDataTable } from './market-data-table';
import { MarketDepthViewer } from './market-depth-viewer';
import { MarketOverviewWidget } from './market-overview-widget';
import { MarketScannerManager } from './market-scanner-manager';
import { PriceAlertsManager } from './price-alerts-manager';

import type { 
  MarketData, 
  PriceAlert, 
  MarketScanner, 
  MarketOverview 
} from '@/services/market-data-service';

interface MarketDataDashboardProps {
  className?: string;
  features?: {
    [symbol: string]: {
      [featureName: string]: number | string;
      timestamp: string;
    };
  };
}

export default function MarketDataDashboard({ className, features }: MarketDataDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [marketOverview, setMarketOverview] = useState<MarketOverview | null>(null);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [marketScanners, setMarketScanners] = useState<MarketScanner[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  const loadInitialData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Load market data
      const data = await marketDataService.getMarketData(selectedSymbols);
      setMarketData(data);
      
      // Load market overview
      const overview = await marketDataService.getMarketOverview();
      setMarketOverview(overview);
      
      // Load price alerts
      const alerts = await marketDataService.getPriceAlerts();
      setPriceAlerts(alerts);
      
      // Load market scanners
      const scanners = await marketDataService.getMarketScanners();
      setMarketScanners(scanners);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load market data');
    } finally {
      setIsLoading(false);
    }
  }, [selectedSymbols]);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribeMarketData = marketDataService.subscribe('market_data_update', (_data: Record<string, unknown>) => {
      const marketData = _data as unknown as MarketData;
      setMarketData(prev => {
        const existing = prev.find(item => item.symbol === marketData.symbol);
        if (existing) {
          return prev.map(item => item.symbol === marketData.symbol ? marketData : item);
        }
        return [...prev, marketData];
      });
    });

    const unsubscribeOverview = marketDataService.subscribe('market_overview_update', (_data: Record<string, unknown>) => {
      const overview = _data as unknown as MarketOverview;
      setMarketOverview(overview);
    });

    const unsubscribeAlerts = marketDataService.subscribe('price_alert_triggered', (_data: Record<string, unknown>) => {
      const alert = _data as unknown as PriceAlert;
      setPriceAlerts(prev => prev.map(a => a.id === alert.id ? alert : a));
    });

    const unsubscribeScanner = marketDataService.subscribe('scanner_update', (_data: Record<string, unknown>) => {
      const scanner = _data as unknown as MarketScanner;
      setMarketScanners(prev => prev.map(s => s.id === scanner.id ? scanner : s));
    });

    return () => {
      unsubscribeMarketData();
      unsubscribeOverview();
      unsubscribeAlerts();
      unsubscribeScanner();
    };
  }, []);


  const handleRefresh = useCallback(() => {
    loadInitialData();
  }, []);

  const handleCreateAlert = async (alert: Omit<PriceAlert, 'id' | 'createdAt'>) => {
    try {
      setIsLoading(true);
      const newAlert = await marketDataService.createPriceAlert(alert);
      setPriceAlerts(prev => [...prev, newAlert]);
    } catch (err) {
      setError('Failed to create price alert');
      console.error('Error creating price alert:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateAlert = async (id: string, updates: Partial<PriceAlert>) => {
    try {
      const success = await marketDataService.updatePriceAlert(id, updates);
      if (success) {
        setPriceAlerts(prev => prev.map(alert => 
          alert.id === id ? { ...alert, ...updates } : alert
        ));
      }
    } catch (err) {
      setError('Failed to update price alert');
      console.error('Error updating price alert:', err);
    }
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      const success = await marketDataService.deletePriceAlert(id);
      if (success) {
        setPriceAlerts(prev => prev.filter(alert => alert.id !== id));
      }
    } catch (err) {
      setError('Failed to delete price alert');
      console.error('Error deleting price alert:', err);
    }
  };

  const handleCreateScanner = async (scanner: Omit<MarketScanner, 'id' | 'lastScan' | 'results'>) => {
    try {
      const newScanner = await marketDataService.createMarketScanner(scanner);
      setMarketScanners(prev => [...prev, newScanner]);
    } catch (err) {
      setError('Failed to create market scanner');
      console.error('Error creating market scanner:', err);
    }
  };

  const handleRunScanner = async (id: string) => {
    try {
      const results = await marketDataService.runMarketScanner(id);
      setMarketScanners(prev => prev.map(scanner => 
        scanner.id === id ? { ...scanner, results, lastScan: new Date().toISOString() } : scanner
      ));
    } catch (err) {
      setError('Failed to run market scanner');
      console.error('Error running market scanner:', err);
    }
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatPercentage = (value: number, decimals: number = 2) => {
    return `${formatNumber(value * 100, decimals)}%`;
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

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Market Data Center</h1>
          <p className="text-muted-foreground">
            Real-time market data, news, and analysis tools
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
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
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Market Overview Widget */}
      {marketOverview && (
        <MarketOverviewWidget 
          overview={marketOverview}
          onSymbolClick={(symbol) => {
            setSelectedSymbols(prev => 
              prev.includes(symbol) 
                ? prev.filter(s => s !== symbol)
                : [...prev, symbol]
            );
          }}
        />
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="live-data">Live Data</TabsTrigger>
          <TabsTrigger value="market-depth">Market Depth</TabsTrigger>
          <TabsTrigger value="alerts">Price Alerts</TabsTrigger>
          <TabsTrigger value="scanner">Scanner</TabsTrigger>
          <TabsTrigger value="features">Bot Features</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Market Status</p>
                    <p className="text-2xl font-bold capitalize">
                      {marketOverview?.marketStatus || 'Unknown'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Symbols</p>
                    <p className="text-2xl font-bold">
                      {marketOverview?.totalSymbols || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Active Alerts</p>
                    <p className="text-2xl font-bold">
                      {marketOverview?.activeAlerts || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Last Update</p>
                    <p className="text-sm font-medium">
                      {marketOverview?.lastUpdate ? 
                        new Date(marketOverview.lastUpdate).toLocaleTimeString() : 
                        'Never'
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Movers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span>Top Gainers</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {marketOverview?.topGainers?.slice(0, 5).map((item, _index) => (
                    <div key={item.symbol} className="flex items-center justify-between p-2 hover:bg-muted rounded">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-muted-foreground">#{_index + 1}</span>
                        <span className="font-medium">{item.symbol}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatNumber(item.last, 4)}</p>
                        <p className={`text-sm ${getChangeColor(item.changePercent)}`}>
                          {getChangeIcon(item.changePercent)}
                          <span className="ml-1">{formatPercentage(item.changePercent)}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingDown className="h-4 w-4 text-red-600" />
                  <span>Top Losers</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {marketOverview?.topLosers?.slice(0, 5).map((item, _index) => (
                    <div key={item.symbol} className="flex items-center justify-between p-2 hover:bg-muted rounded">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-muted-foreground">#{_index + 1}</span>
                        <span className="font-medium">{item.symbol}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatNumber(item.last, 4)}</p>
                        <p className={`text-sm ${getChangeColor(item.changePercent)}`}>
                          {getChangeIcon(item.changePercent)}
                          <span className="ml-1">{formatPercentage(item.changePercent)}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Most Active */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Volume2 className="h-4 w-4" />
                <span>Most Active</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {marketOverview?.mostActive?.slice(0, 5).map((item, _index) => (
                  <div key={item.symbol} className="flex items-center justify-between p-2 hover:bg-muted rounded">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-muted-foreground">#{_index + 1}</span>
                      <span className="font-medium">{item.symbol}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-medium">{formatNumber(item.last, 4)}</p>
                        <p className={`text-sm ${getChangeColor(item.changePercent)}`}>
                          {formatPercentage(item.changePercent)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Volume</p>
                        <p className="font-medium">{formatNumber(item.volume)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Live Data Tab */}
        <TabsContent value="live-data" className="space-y-6">
          <MarketDataTable 
            data={marketData}
            selectedSymbols={selectedSymbols}
            onSymbolSelect={setSelectedSymbols}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Market Depth Tab */}
        <TabsContent value="market-depth" className="space-y-6">
          <MarketDepthViewer 
            symbols={selectedSymbols.length > 0 ? selectedSymbols : marketData.map(d => d.symbol)}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Price Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <PriceAlertsManager 
            alerts={priceAlerts}
            onCreateAlert={handleCreateAlert}
            onUpdateAlert={handleUpdateAlert}
            onDeleteAlert={handleDeleteAlert}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* News and Calendar tabs removed - not relevant for Deriv synthetics */}

        {/* Market Scanner Tab */}
        <TabsContent value="scanner" className="space-y-6">
          <MarketScannerManager 
            scanners={marketScanners}
            onCreateScanner={handleCreateScanner}
            onRunScanner={handleRunScanner}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Bot Features Tab */}
        <TabsContent value="features" className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Bot Engine Market Features</h3>
              <Badge variant="outline" className="text-xs">
                Real-time from Bot Engine
              </Badge>
            </div>
            
            {features && Object.keys(features).length > 0 ? (
              <div className="grid gap-4">
                {Object.entries(features).map(([symbol, symbolFeatures]) => (
                  <Card key={symbol}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        {symbol}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Last updated: {new Date(symbolFeatures.timestamp).toLocaleString()}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {Object.entries(symbolFeatures).map(([featureName, value]) => {
                          if (featureName === 'timestamp') return null;
                          return (
                            <div key={featureName} className="space-y-1">
                              <p className="text-sm font-medium text-muted-foreground">
                                {featureName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                              </p>
                              <p className="text-lg font-semibold">
                                {typeof value === 'number' ? value.toFixed(4) : value}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8">
                  <div className="text-center text-muted-foreground">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                    <p>No market features data available</p>
                    <p className="text-sm">Features will appear here when the bot engine provides market analysis data</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Settings Dialog */}
      <MarketDataSettings 
        open={showSettings}
        onOpenChange={setShowSettings}
        config={marketDataService.getConfig()}
        onConfigChange={(config) => marketDataService.updateConfig(config)}
      />
    </div>
  );
}
