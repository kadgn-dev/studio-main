"use client"

import React, { useState, useEffect, useCallback } from 'react';

import { 
  Activity, 
  Shield, 
  BarChart3, 
  Settings, 
  RefreshCw, 
  Play, 
  Pause,
  Target,
  DollarSign,
  Percent,
  AlertCircle
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  portfolioService
} from '@/services/portfolio-service';

import { PortfolioAlertsManager } from './portfolio-alerts-manager';
import { PortfolioAllocationChart } from './portfolio-allocation-chart';
import { PortfolioAnalyticsDashboard } from './portfolio-analytics-dashboard';
import { PortfolioPositionsTable } from './portfolio-positions-table';
import { PortfolioRiskManagement } from './portfolio-risk-management';
import { PortfolioSettings } from './portfolio-settings';

import type { 
  PortfolioPosition, 
  PortfolioSummary, 
  PortfolioAnalytics,
  PortfolioRiskMetrics,
  PortfolioAllocation,
  PortfolioAlert,
  PortfolioConfig
} from '@/services/portfolio-service';

interface PortfolioDashboardProps {
  className?: string;
}

export default function PortfolioDashboard({ className }: PortfolioDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [positions, setPositions] = useState<PortfolioPosition[]>([]);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [analytics, setAnalytics] = useState<PortfolioAnalytics | null>(null);
  const [riskMetrics, setRiskMetrics] = useState<PortfolioRiskMetrics | null>(null);
  const [allocation, setAllocation] = useState<PortfolioAllocation[]>([]);
  const [alerts, setAlerts] = useState<PortfolioAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribePositions = portfolioService.subscribe('positions_update', (data: Record<string, unknown>) => {
      const positions = data as unknown as PortfolioPosition[];
      setPositions(positions);
    });

    const unsubscribeSummary = portfolioService.subscribe('summary_update', (data: Record<string, unknown>) => {
      const summary = data as unknown as PortfolioSummary;
      setSummary(summary);
    });

    const unsubscribeAnalytics = portfolioService.subscribe('analytics_update', (data: Record<string, unknown>) => {
      const analytics = data as unknown as PortfolioAnalytics;
      setAnalytics(analytics);
    });

    const unsubscribeRiskMetrics = portfolioService.subscribe('risk_metrics_update', (data: Record<string, unknown>) => {
      const riskMetrics = data as unknown as PortfolioRiskMetrics;
      setRiskMetrics(riskMetrics);
    });

    const unsubscribeAllocation = portfolioService.subscribe('allocation_update', (data: Record<string, unknown>) => {
      const allocation = data as unknown as PortfolioAllocation[];
      setAllocation(allocation);
    });

    const unsubscribeAlerts = portfolioService.subscribe('alerts_update', (data: Record<string, unknown>) => {
      const alerts = data as unknown as PortfolioAlert[];
      setAlerts(alerts);
    });

    const unsubscribeConfig = portfolioService.subscribe('config_update', (data: Record<string, unknown>) => {
      const config = data as unknown as PortfolioConfig;
      setAutoRefresh(config.updateInterval > 0);
    });

    return () => {
      unsubscribePositions();
      unsubscribeSummary();
      unsubscribeAnalytics();
      unsubscribeRiskMetrics();
      unsubscribeAllocation();
      unsubscribeAlerts();
      unsubscribeConfig();
    };
  }, []);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [positionsData, summaryData, analyticsData, riskMetricsData, allocationData, alertsData] = await Promise.all([
        portfolioService.getPositions(),
        portfolioService.getSummary(),
        portfolioService.getAnalytics(),
        portfolioService.getRiskMetrics(),
        portfolioService.getAllocation(),
        portfolioService.getAlerts()
      ]);

      setPositions(positionsData);
      setSummary(summaryData);
      setAnalytics(analyticsData);
      setRiskMetrics(riskMetricsData);
      setAllocation(allocationData);
      setAlerts(alertsData);
    } catch (err) {
      setError('Failed to load portfolio data');
      console.error('Error loading portfolio data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = useCallback(() => {
    loadInitialData();
  }, []);

  const handleAutoRefreshToggle = () => {
    const newAutoRefresh = !autoRefresh;
    setAutoRefresh(newAutoRefresh);
    portfolioService.updateConfiguration({ 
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


  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Portfolio Management</h1>
          <p className="text-muted-foreground">
            Track performance across synthetic positions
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

      {/* Active Alerts */}
      {alerts.filter(alert => alert.triggered && !alert.acknowledged).length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-orange-800">
              <AlertCircle className="h-5 w-5" />
              <span>Active Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alerts.filter(alert => alert.triggered && !alert.acknowledged).map(alert => (
                <div key={alert.id} className="flex items-center justify-between p-2 border border-orange-200 rounded bg-white">
                  <div className="flex items-center space-x-2">
                    <Badge className={getAlertSeverityColor(alert.severity)}>
                      {alert.severity}
                    </Badge>
                    <span className="font-medium">{alert.title}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{alert.message}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="positions">Positions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="risk">Risk</TabsTrigger>
          <TabsTrigger value="allocation">Allocation</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total PnL</p>
                    <p className={`text-2xl font-bold ${summary?.totalPnL && summary.totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {summary ? formatCurrency(summary.totalPnL) : '$0.00'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Open Positions</p>
                    <p className="text-2xl font-bold">
                      {summary?.openPositions || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      of {summary?.totalPositions || 0} total
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Percent className="h-4 w-4 text-purple-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Win Rate</p>
                    <p className="text-2xl font-bold">
                      {summary ? formatNumber(summary.winRate) : '0'}%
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
                      {summary ? formatNumber(summary.riskUtilization) : '0'}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Portfolio Summary */}
          {summary && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Unrealized PnL</p>
                      <p className={`font-medium ${summary.unrealizedPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(summary.unrealizedPnL)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Realized PnL</p>
                      <p className={`font-medium ${summary.realizedPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(summary.realizedPnL)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Profit Factor</p>
                      <p className="font-medium">
                        {formatNumber(summary.profitFactor)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                      <p className="font-medium">
                        {formatNumber(summary.sharpeRatio)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-red-600" />
                    <span>Risk Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Risk</p>
                      <p className="font-medium">
                        {formatCurrency(summary.totalRisk)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Max Risk</p>
                      <p className="font-medium">
                        {formatCurrency(summary.maxRisk)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Margin Level</p>
                      <p className="font-medium">
                        {formatNumber(summary.marginLevel)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Free Margin</p>
                      <p className="font-medium">
                        {formatCurrency(summary.freeMargin)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-green-600" />
                    <span>Trading Stats</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Trades</p>
                      <p className="font-medium">
                        {summary.totalTrades}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Winning Trades</p>
                      <p className="font-medium text-green-600">
                        {summary.winningTrades}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Losing Trades</p>
                      <p className="font-medium text-red-600">
                        {summary.losingTrades}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Max Drawdown</p>
                      <p className="font-medium">
                        {formatNumber(summary.maxDrawdown)}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Positions Tab */}
        <TabsContent value="positions" className="space-y-6">
          <PortfolioPositionsTable 
            positions={positions}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <PortfolioAnalyticsDashboard 
            analytics={analytics}
            summary={summary}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Risk Tab */}
        <TabsContent value="risk" className="space-y-6">
          <PortfolioRiskManagement 
            riskMetrics={riskMetrics}
            summary={summary}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Allocation Tab */}
        <TabsContent value="allocation" className="space-y-6">
          <PortfolioAllocationChart 
            allocation={allocation}
            positions={positions}
            isLoading={isLoading}
          />
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <PortfolioAlertsManager 
            alerts={alerts}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>

      {/* Settings Dialog */}
      <PortfolioSettings 
        open={showSettings}
        onOpenChange={setShowSettings}
        config={portfolioService.getConfiguration()}
        onConfigChange={(config) => portfolioService.updateConfiguration(config)}
      />
    </div>
  );
}
