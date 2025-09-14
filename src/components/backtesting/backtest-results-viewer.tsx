"use client"

import React, { useState } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Clock, 
  DollarSign,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  Share
} from 'lucide-react';
import { LineChart as RechartsLineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, Area, BarChart as RechartsBarChart, Bar } from 'recharts';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


import type { BacktestResult } from '@/services/backtesting-service';


interface BacktestResultsViewerProps {
  backtest: BacktestResult;
  onClose?: () => void;
}

export function BacktestResultsViewer({ backtest, onClose }: BacktestResultsViewerProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatPercentage = (value: number, decimals: number = 2) => {
    return `${formatNumber(value * 100, decimals)}%`;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'running':
        return <Activity className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceColor = (value: number, metric: string) => {
    if (metric.includes('Drawdown') || metric.includes('Loss')) {
      return value < 0.1 ? 'text-green-600' : value < 0.2 ? 'text-yellow-600' : 'text-red-600';
    }
    if (metric.includes('Return') || metric.includes('Profit')) {
      return value > 0.1 ? 'text-green-600' : value > 0 ? 'text-yellow-600' : 'text-red-600';
    }
    if (metric.includes('Sharpe') || metric.includes('Ratio')) {
      return value > 1.5 ? 'text-green-600' : value > 1.0 ? 'text-yellow-600' : 'text-red-600';
    }
    if (metric.includes('Win Rate')) {
      return value > 0.6 ? 'text-green-600' : value > 0.5 ? 'text-yellow-600' : 'text-red-600';
    }
    return 'text-gray-600';
  };

  const prepareEquityData = () => {
    return backtest.equity.map((point, index) => ({
      index,
      equity: point.equity,
      balance: point.balance,
      drawdown: point.drawdown,
      drawdownPercent: point.drawdownPercent
    }));
  };

  const prepareDrawdownData = () => {
    return backtest.drawdown.map((point, index) => ({
      index,
      drawdown: point.drawdown,
      drawdownPercent: point.drawdownPercent,
      duration: point.duration
    }));
  };

  const prepareTradeData = () => {
    const trades = backtest.trades.slice(0, 20); // Show last 20 trades
    return trades.map((trade, index) => ({
      index,
      pnl: trade.pnl,
      pnlPercent: trade.pnlPercent,
      duration: trade.duration,
      type: trade.type
    }));
  };

  const prepareMonthlyData = () => {
    // Group trades by month for monthly performance
    const monthlyData: Record<string, { trades: number; pnl: number; wins: number }> = {};
    
    backtest.trades.forEach(trade => {
      const month = new Date(trade.entryTime).toISOString().slice(0, 7); // YYYY-MM
      if (!monthlyData[month]) {
        monthlyData[month] = { trades: 0, pnl: 0, wins: 0 };
      }
      monthlyData[month].trades++;
      monthlyData[month].pnl += trade.pnl;
      if (trade.pnl > 0) monthlyData[month].wins++;
    });

    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      trades: data.trades,
      pnl: data.pnl,
      winRate: data.wins / data.trades
    }));
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{backtest.config.strategyName}</h2>
          <div className="flex items-center space-x-4 mt-2">
            <Badge className={getStatusColor(backtest.status)}>
              {getStatusIcon(backtest.status)}
              <span className="ml-1 capitalize">{backtest.status}</span>
            </Badge>
            <Badge variant="outline">{backtest.config.symbol}</Badge>
            <Badge variant="outline">{backtest.config.timeframe}</Badge>
            <span className="text-sm text-muted-foreground">
              {new Date(backtest.config.startDate).toLocaleDateString()} - {new Date(backtest.config.endDate).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Progress for running backtests */}
      {backtest.status === 'running' && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Backtest Progress</span>
                <span>{backtest.progress}%</span>
              </div>
              <Progress value={backtest.progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Errors and Warnings */}
      {backtest.errors && backtest.errors.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              <p className="font-medium">Errors encountered:</p>
              {backtest.errors.map((error, index) => (
                <p key={index} className="text-sm">• {error}</p>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {backtest.warnings && backtest.warnings.length > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              <p className="font-medium">Warnings:</p>
              {backtest.warnings.map((warning, index) => (
                <p key={index} className="text-sm">• {warning}</p>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="trades">Trades</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Return</p>
                    <p className={`text-2xl font-bold ${getPerformanceColor(backtest.performance.totalReturn, 'Return')}`}>
                      {formatPercentage(backtest.performance.totalReturn)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                    <p className={`text-2xl font-bold ${getPerformanceColor(backtest.performance.sharpeRatio, 'Sharpe')}`}>
                      {formatNumber(backtest.performance.sharpeRatio)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <TrendingDown className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Max Drawdown</p>
                    <p className={`text-2xl font-bold ${getPerformanceColor(backtest.performance.maxDrawdown, 'Drawdown')}`}>
                      {formatPercentage(backtest.performance.maxDrawdown)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Win Rate</p>
                    <p className={`text-2xl font-bold ${getPerformanceColor(backtest.performance.winRate, 'Win Rate')}`}>
                      {formatPercentage(backtest.performance.winRate)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Key Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Total Trades</p>
                    <p className="font-medium">{backtest.performance.totalTrades}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Winning Trades</p>
                    <p className="font-medium text-green-600">{backtest.performance.winningTrades}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Losing Trades</p>
                    <p className="font-medium text-red-600">{backtest.performance.losingTrades}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Profit Factor</p>
                    <p className="font-medium">{formatNumber(backtest.performance.profitFactor)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Average Win</p>
                    <p className="font-medium text-green-600">{formatCurrency(backtest.performance.averageWin)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Average Loss</p>
                    <p className="font-medium text-red-600">{formatCurrency(backtest.performance.averageLoss)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Largest Win</p>
                    <p className="font-medium text-green-600">{formatCurrency(backtest.performance.largestWin)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Largest Loss</p>
                    <p className="font-medium text-red-600">{formatCurrency(backtest.performance.largestLoss)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Sortino Ratio</p>
                    <p className="font-medium">{formatNumber(backtest.performance.sortinoRatio)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Calmar Ratio</p>
                    <p className="font-medium">{formatNumber(backtest.performance.calmarRatio)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Max DD Duration</p>
                    <p className="font-medium">{backtest.performance.maxDrawdownDuration} days</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Consecutive Wins</p>
                    <p className="font-medium text-green-600">{backtest.performance.consecutiveWins}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Consecutive Losses</p>
                    <p className="font-medium text-red-600">{backtest.performance.consecutiveLosses}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Trade Duration</p>
                    <p className="font-medium">{formatNumber(backtest.performance.averageTradeDuration, 1)} hours</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Initial Capital</span>
                    <span className="font-medium">{formatCurrency(backtest.performance.initialEquity)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Final Equity</span>
                    <span className="font-medium">{formatCurrency(backtest.performance.finalEquity)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Net Profit</span>
                    <span className={`font-medium ${backtest.performance.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(backtest.performance.netProfit)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Gross Profit</span>
                    <span className="font-medium text-green-600">{formatCurrency(backtest.performance.grossProfit)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Gross Loss</span>
                    <span className="font-medium text-red-600">{formatCurrency(backtest.performance.grossLoss)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Commission Paid</span>
                    <span className="font-medium">{formatCurrency(backtest.performance.commissionPaid)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Slippage Cost</span>
                    <span className="font-medium">{formatCurrency(backtest.performance.slippageCost)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t pt-3">
                    <span className="text-muted-foreground">Total Costs</span>
                    <span className="font-medium">{formatCurrency(backtest.performance.totalCosts)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Ratios</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total Return</span>
                    <span className={`font-medium ${getPerformanceColor(backtest.performance.totalReturn, 'Return')}`}>
                      {formatPercentage(backtest.performance.totalReturn)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Annualized Return</span>
                    <span className={`font-medium ${getPerformanceColor(backtest.performance.annualizedReturn, 'Return')}`}>
                      {formatPercentage(backtest.performance.annualizedReturn)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Sharpe Ratio</span>
                    <span className={`font-medium ${getPerformanceColor(backtest.performance.sharpeRatio, 'Sharpe')}`}>
                      {formatNumber(backtest.performance.sharpeRatio)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Sortino Ratio</span>
                    <span className={`font-medium ${getPerformanceColor(backtest.performance.sortinoRatio, 'Sortino')}`}>
                      {formatNumber(backtest.performance.sortinoRatio)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Calmar Ratio</span>
                    <span className={`font-medium ${getPerformanceColor(backtest.performance.calmarRatio, 'Calmar')}`}>
                      {formatNumber(backtest.performance.calmarRatio)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Profit Factor</span>
                    <span className={`font-medium ${getPerformanceColor(backtest.performance.profitFactor, 'Profit Factor')}`}>
                      {formatNumber(backtest.performance.profitFactor)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Trades Tab */}
        <TabsContent value="trades" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Trades</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {backtest.trades.slice(0, 10).map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Badge variant={trade.type === 'buy' ? 'default' : 'secondary'}>
                          {trade.type.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(trade.entryTime).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-sm">
                        <p className="font-medium">{trade.symbol}</p>
                        <p className="text-muted-foreground">
                          Entry: {formatNumber(trade.entryPrice, 4)} | 
                          Exit: {trade.exitPrice ? formatNumber(trade.exitPrice, 4) : 'N/A'} | 
                          Duration: {formatNumber(trade.duration, 1)}h
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(trade.pnl)}
                      </p>
                      <p className={`text-sm ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercentage(trade.pnlPercent)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Charts Tab */}
        <TabsContent value="charts" className="space-y-6">
          <div className="grid gap-6">
            {/* Equity Curve */}
            <Card>
              <CardHeader>
                <CardTitle>Equity Curve</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsLineChart data={prepareEquityData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="index" />
                    <YAxis />
                    <Tooltip formatter={(value) => [formatCurrency(value as number), 'Equity']} />
                    <Area type="monotone" dataKey="equity" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Drawdown Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Drawdown</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsLineChart data={prepareDrawdownData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="index" />
                    <YAxis />
                    <Tooltip formatter={(value) => [formatPercentage(value as number), 'Drawdown']} />
                    <Area type="monotone" dataKey="drawdownPercent" stroke="#ff7300" fill="#ff7300" fillOpacity={0.3} />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Monthly Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart data={prepareMonthlyData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value, name) => [
                      name === 'pnl' ? formatCurrency(value as number) : value,
                      name === 'pnl' ? 'P&L' : name
                    ]} />
                    <Bar dataKey="pnl" fill="#82ca9d" name="P&L" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Trade Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Trade Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-4">Win/Loss Distribution</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <RechartsPieChart>
                        <Pie
                          data={[
                            { name: 'Wins', value: backtest.performance.winningTrades, color: '#82ca9d' },
                            { name: 'Losses', value: backtest.performance.losingTrades, color: '#ff7300' }
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => percent ? `${name} ${(percent * 100).toFixed(0)}%` : `${name}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {[
                            { name: 'Wins', value: backtest.performance.winningTrades, color: '#82ca9d' },
                            { name: 'Losses', value: backtest.performance.losingTrades, color: '#ff7300' }
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h4 className="font-medium mb-4">Recent Trade P&L</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <RechartsBarChart data={prepareTradeData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="index" />
                        <YAxis />
                        <Tooltip formatter={(value) => [formatCurrency(value as number), 'P&L']} />
                        <Bar dataKey="pnl" fill="#8884d8" />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="statistics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Trade Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Total Trades</p>
                    <p className="font-medium">{backtest.performance.totalTrades}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Winning Trades</p>
                    <p className="font-medium text-green-600">{backtest.performance.winningTrades}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Losing Trades</p>
                    <p className="font-medium text-red-600">{backtest.performance.losingTrades}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Win Rate</p>
                    <p className="font-medium">{formatPercentage(backtest.performance.winRate)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Average Win</p>
                    <p className="font-medium">{formatCurrency(backtest.performance.averageWin)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Average Loss</p>
                    <p className="font-medium">{formatCurrency(backtest.performance.averageLoss)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Largest Win</p>
                    <p className="font-medium text-green-600">{formatCurrency(backtest.performance.largestWin)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Largest Loss</p>
                    <p className="font-medium text-red-600">{formatCurrency(backtest.performance.largestLoss)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Max Drawdown</p>
                    <p className="font-medium text-red-600">{formatPercentage(backtest.performance.maxDrawdown)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Max DD Duration</p>
                    <p className="font-medium">{backtest.performance.maxDrawdownDuration} days</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Consecutive Wins</p>
                    <p className="font-medium text-green-600">{backtest.performance.consecutiveWins}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Consecutive Losses</p>
                    <p className="font-medium text-red-600">{backtest.performance.consecutiveLosses}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Trade Duration</p>
                    <p className="font-medium">{formatNumber(backtest.performance.averageTradeDuration, 1)} hours</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Bars Held</p>
                    <p className="font-medium">{backtest.performance.averageBarsHeld}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
