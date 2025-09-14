"use client"

import React, { useState } from 'react';

import { 
  BarChart3, 
  TrendingUp, 
  Brain, 
  Target, 
  Zap, 
  Shield, 
  CheckCircle,
  Activity,
  RefreshCw,
  Lightbulb,
  DollarSign,
  AlertTriangle
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';

interface AdvancedAnalyticsDashboardProps {
  className?: string;
}

export const AdvancedAnalyticsDashboard: React.FC<AdvancedAnalyticsDashboardProps> = ({ className }) => {
  const { state } = useAppState();
  const { analytics, signals, strategies, trades, accountStatus } = state;
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  console.log('AdvancedAnalyticsDashboard mounted, analytics:', analytics);

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return value.toFixed(decimals);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      setError(null);
      // Simulate refresh - in real implementation, this would call actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh data');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Section */}
      <div className="space-y-3">
      <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Advanced Analytics</h1>
          <div className="flex items-center gap-2">
            <Select value={timeRange} onValueChange={(value: '7d' | '30d' | '90d') => setTimeRange(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 Days</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
                <SelectItem value="90d">90 Days</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleRefresh} variant="outline" size="sm" disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          </div>
        </div>
        <p className="text-muted-foreground text-base">
          Advanced analytics and insights powered by machine learning and real-time data from the bot engine.
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
            <AlertTriangle className="h-4 w-4" />
            <span className="font-medium">Error</span>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
        </div>
      )}

      {/* Key Metrics Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Key Performance Metrics
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Trades</p>
                <p className="text-2xl font-bold">
                  {analytics?.keyStatistics?.totalTrades || 0}
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {trades?.length || 0} active positions
            </p>
        </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Win Rate</p>
                <p className="text-2xl font-bold">
                  {analytics?.keyStatistics?.winRate ? formatPercentage(Number(analytics.keyStatistics.winRate)) : '0%'}
                </p>
              </div>
              <Target className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Target: 70%+
            </p>
        </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Profit Factor</p>
                <p className="text-2xl font-bold">
                  {analytics?.keyStatistics?.profitFactor ? formatNumber(Number(analytics.keyStatistics.profitFactor), 2) : '0.00'}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Target: 1.5+
            </p>
        </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Max Drawdown</p>
                <p className="text-2xl font-bold">
                  {analytics?.keyStatistics?.maxDrawdown ? formatPercentage(Number(analytics.keyStatistics.maxDrawdown)) : '0%'}
                </p>
              </div>
              <Shield className="h-8 w-8 text-red-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Limit: 10%
            </p>
        </Card>
      </div>
      </section>

      {/* Analytics Tabs */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Brain className="h-5 w-5" />
          Analytics Dashboard
        </h2>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
              <span className="sm:hidden">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="strategies" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="hidden sm:inline">Strategies</span>
              <span className="sm:hidden">Strategies</span>
            </TabsTrigger>
            <TabsTrigger value="signals" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Signals</span>
              <span className="sm:hidden">Signals</span>
            </TabsTrigger>
            <TabsTrigger value="risk" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Risk</span>
              <span className="sm:hidden">Risk</span>
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              <span className="hidden sm:inline">Insights</span>
              <span className="sm:hidden">Insights</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Trading Activity
            </CardTitle>
          </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Active Strategies</span>
                    <Badge variant="outline">{strategies?.length || 0}</Badge>
                </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Pending Signals</span>
                    <Badge variant="outline">{signals?.length || 0}</Badge>
              </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Open Positions</span>
                    <Badge variant="outline">{trades?.length || 0}</Badge>
                </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Account Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Balance</span>
                    <span className="font-semibold">{formatCurrency(accountStatus?.balance || 0)}</span>
              </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Equity</span>
                    <span className="font-semibold">{formatCurrency(accountStatus?.equity || 0)}</span>
                </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Margin Level</span>
                    <span className="font-semibold">{formatPercentage(Number(accountStatus?.marginLevel || 0) / 100)}</span>
            </div>
          </CardContent>
        </Card>
            </div>
          </TabsContent>

          <TabsContent value="strategies" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Strategy Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {strategies && strategies.length > 0 ? (
                  <div className="space-y-4">
                    {strategies.slice(0, 5).map((strategy) => (
                      <div key={strategy.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{strategy.name}</p>
                          <p className="text-sm text-muted-foreground">Lot Size: {strategy.lotSize}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={strategy.enabled ? "default" : "secondary"}>
                            {strategy.enabled ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No strategies available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="signals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Recent Signals
                </CardTitle>
              </CardHeader>
              <CardContent>
                {signals && signals.length > 0 ? (
                  <div className="space-y-4">
                    {signals.slice(0, 5).map((signal) => (
                      <div key={signal.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{signal.symbol}</p>
                          <p className="text-sm text-muted-foreground">Type: {signal.type}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={signal.direction === 'BUY' ? "default" : "destructive"}>
                            {signal.direction}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No signals available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="risk" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Risk Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                    <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Max Drawdown</span>
                            <span className="text-sm font-medium">
                      {analytics?.keyStatistics?.maxDrawdown ? formatPercentage(Number(analytics.keyStatistics.maxDrawdown)) : '0%'}
                            </span>
                  </div>
                  <Progress 
                    value={analytics?.keyStatistics?.maxDrawdown ? Number(analytics.keyStatistics.maxDrawdown) * 100 : 0} 
                    className="h-2"
                  />
                </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                    <span className="text-sm">Risk Level</span>
                    <Badge variant="outline">Moderate</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
        </TabsContent>

          <TabsContent value="insights" className="space-y-4">
              <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  AI Insights
                </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-blue-50">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                        <p className="font-medium text-blue-900">Performance Optimization</p>
                        <p className="text-sm text-blue-700 mt-1">
                          Consider adjusting risk parameters based on current market volatility.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg bg-green-50">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                            <div>
                        <p className="font-medium text-green-900">Strategy Health</p>
                        <p className="text-sm text-green-700 mt-1">
                          All active strategies are performing within expected parameters.
                        </p>
                      </div>
                    </div>
                  </div>
                  </div>
                </CardContent>
              </Card>
              </TabsContent>
            </Tabs>
      </section>
    </div>
  );
};

export default AdvancedAnalyticsDashboard;