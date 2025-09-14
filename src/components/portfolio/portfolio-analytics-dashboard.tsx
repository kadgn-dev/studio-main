"use client"

import React, { useState, useMemo } from 'react';

import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  DollarSign, 
  Percent,
  Activity,
  Zap,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  LineChart,
  Clock
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';


import type { PortfolioAnalytics, PortfolioSummary } from '@/services/portfolio-service';

interface PortfolioAnalyticsDashboardProps {
  analytics: PortfolioAnalytics | null;
  summary: PortfolioSummary | null;
  isLoading: boolean;
}

export function PortfolioAnalyticsDashboard({ 
  analytics, 
  summary, 
  isLoading 
}: PortfolioAnalyticsDashboardProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');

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

  const getPerformanceLevel = (value: number, type: 'ratio' | 'percentage' | 'currency') => {
    if (type === 'ratio') {
      if (value >= 2) return { level: 'Excellent', bgColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
      if (value >= 1.5) return { level: 'Good', bgColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' };
      if (value >= 1) return { level: 'Fair', bgColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' };
      return { level: 'Poor', bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' };
    }
    
    if (type === 'percentage') {
      if (value >= 20) return { level: 'Excellent', bgColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
      if (value >= 10) return { level: 'Good', bgColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' };
      if (value >= 5) return { level: 'Fair', bgColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' };
      return { level: 'Poor', bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' };
    }
    
    if (type === 'currency') {
      if (value >= 10000) return { level: 'High', bgColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
      if (value >= 1000) return { level: 'Medium', bgColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' };
      if (value >= 100) return { level: 'Low', bgColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' };
      return { level: 'Very Low', bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' };
    }
    
    return { level: 'Unknown', bgColor: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' };
  };

  const getTimeframeData = useMemo(() => {
    if (!analytics) return null;

    switch (selectedTimeframe) {
      case 'daily':
        return {
          pnl: analytics.dailyPnL,
          return: analytics.dailyReturn,
          label: 'Daily'
        };
      case 'weekly':
        return {
          pnl: analytics.weeklyPnL,
          return: analytics.weeklyReturn,
          label: 'Weekly'
        };
      case 'monthly':
        return {
          pnl: analytics.monthlyPnL,
          return: analytics.monthlyReturn,
          label: 'Monthly'
        };
      case 'yearly':
        return {
          pnl: analytics.yearlyPnL,
          return: analytics.yearlyReturn,
          label: 'Yearly'
        };
      default:
        return null;
    }
  }, [analytics, selectedTimeframe]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading analytics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Portfolio Analytics</h2>
          <p className="text-muted-foreground">
            Advanced performance metrics and risk analysis
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value as 'daily' | 'weekly' | 'monthly' | 'yearly')}
            className="flex h-10 w-32 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">{getTimeframeData?.label} PnL</p>
                <p className={`text-2xl font-bold ${getTimeframeData?.pnl && getTimeframeData.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {getTimeframeData ? formatCurrency(getTimeframeData.pnl) : '$0.00'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Percent className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">{getTimeframeData?.label} Return</p>
                <p className={`text-2xl font-bold ${getTimeframeData?.return && getTimeframeData.return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {getTimeframeData ? formatNumber(getTimeframeData.return) + '%' : '0.00%'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Volatility</p>
                <p className="text-2xl font-bold">
                  {analytics ? formatNumber(analytics.volatility) + '%' : '0.00%'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-yellow-600" />
              <div>
                <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                <p className="text-2xl font-bold">
                  {analytics ? formatNumber(analytics.sortinoRatio) : '0.00'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5" />
              <span>Performance Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {analytics ? formatNumber(analytics.sortinoRatio) : '0.00'}
                  </span>
                  <Badge className={getPerformanceLevel(analytics?.sortinoRatio || 0, 'ratio').bgColor}>
                    {getPerformanceLevel(analytics?.sortinoRatio || 0, 'ratio').level}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Information Ratio</p>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {analytics ? formatNumber(analytics.informationRatio) : '0.00'}
                  </span>
                  <Badge className={getPerformanceLevel(analytics?.informationRatio || 0, 'ratio').bgColor}>
                    {getPerformanceLevel(analytics?.informationRatio || 0, 'ratio').level}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Calmar Ratio</p>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {analytics ? formatNumber(analytics.calmarRatio) : '0.00'}
                  </span>
                  <Badge className={getPerformanceLevel(analytics?.calmarRatio || 0, 'ratio').bgColor}>
                    {getPerformanceLevel(analytics?.calmarRatio || 0, 'ratio').level}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Alpha</p>
                <div className="flex items-center space-x-2">
                  <span className={`font-medium ${analytics && analytics.alpha >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {analytics ? formatNumber(analytics.alpha) : '0.00'}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Risk Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Max Drawdown</p>
                <div className="space-y-2">
                  <span className="font-medium">
                    {analytics ? formatNumber(analytics.maxDrawdown) + '%' : '0.00%'}
                  </span>
                  <Progress 
                    value={Math.min(analytics?.maxDrawdown || 0, 100)} 
                    className="h-2" 
                  />
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Drawdown Duration</p>
                <span className="font-medium">
                  {analytics ? analytics.maxDrawdownDuration + ' days' : '0 days'}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Recovery Time</p>
                <span className="font-medium">
                  {analytics ? analytics.recoveryTime + ' days' : '0 days'}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Beta</p>
                <span className="font-medium">
                  {analytics ? formatNumber(analytics.beta) : '0.00'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trading Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Trading Statistics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Win Streak</p>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {analytics ? analytics.winStreak : 0}
                    </span>
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Loss Streak</p>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {analytics ? analytics.lossStreak : 0}
                    </span>
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Holding Time</p>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {analytics ? formatNumber(analytics.averageHoldingTime) + 'h' : '0h'}
                    </span>
                    <Clock className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Trades</p>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {summary ? summary.totalTrades : 0}
                    </span>
                    <Target className="h-4 w-4 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <LineChart className="h-5 w-5" />
              <span>Performance Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Win Rate</p>
                  <div className="space-y-2">
                    <span className="font-medium">
                      {summary ? formatNumber(summary.winRate) + '%' : '0.00%'}
                    </span>
                    <Progress value={summary?.winRate || 0} className="h-2" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Profit Factor</p>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {summary ? formatNumber(summary.profitFactor) : '0.00'}
                    </span>
                    <Badge className={getPerformanceLevel(summary?.profitFactor || 0, 'ratio').bgColor}>
                      {getPerformanceLevel(summary?.profitFactor || 0, 'ratio').level}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Win</p>
                  <span className="font-medium text-green-600">
                    {summary ? formatCurrency(summary.averageWin) : '$0.00'}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Loss</p>
                  <span className="font-medium text-red-600">
                    {summary ? formatCurrency(summary.averageLoss) : '$0.00'}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Alerts */}
      {analytics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <span>Performance Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.maxDrawdown > 15 && (
                <div className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span className="font-medium">High Drawdown</span>
                  </div>
                  <div className="text-sm">
                    Max drawdown is {formatNumber(analytics.maxDrawdown)}%
                  </div>
                </div>
              )}
              {analytics.sortinoRatio < 1 && (
                <div className="flex items-center justify-between p-3 border border-yellow-200 rounded-lg bg-yellow-50">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="font-medium">Low Risk-Adjusted Return</span>
                  </div>
                  <div className="text-sm">
                    Sortino ratio is {formatNumber(analytics.sortinoRatio)}
                  </div>
                </div>
              )}
              {analytics.volatility > 25 && (
                <div className="flex items-center justify-between p-3 border border-orange-200 rounded-lg bg-orange-50">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-orange-600" />
                    <span className="font-medium">High Volatility</span>
                  </div>
                  <div className="text-sm">
                    Portfolio volatility is {formatNumber(analytics.volatility)}%
                  </div>
                </div>
              )}
              {analytics.maxDrawdown <= 15 && analytics.sortinoRatio >= 1 && analytics.volatility <= 25 && (
                <div className="flex items-center justify-between p-3 border border-green-200 rounded-lg bg-green-50">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="font-medium">All Performance Metrics Normal</span>
                  </div>
                  <div className="text-sm text-green-700">
                    No performance concerns
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
