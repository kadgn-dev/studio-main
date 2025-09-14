"use client"

import React, { useState, useEffect } from 'react';

import { 
  BarChart3, 
  Target,
  Info,
  Trophy,
  Award,
  AlertTriangle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { backtestingService } from '@/services/backtesting-service';

import type { BacktestResult} from '@/services/backtesting-service';


interface BacktestComparisonProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  backtestIds: string[];
  backtests: BacktestResult[];
}

export function BacktestComparison({ 
  open, 
  onOpenChange, 
  backtestIds
}: BacktestComparisonProps) {
  const [comparisonData, setComparisonData] = useState<{
    backtests: BacktestResult[];
    comparison: {
      metrics: Record<string, number[]>;
      rankings: Record<string, number>;
      summary: string;
    };
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Load comparison data when dialog opens
  useEffect(() => {
    if (open && backtestIds.length > 0) {
      loadComparisonData();
    }
  }, [open, backtestIds]);

  const loadComparisonData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await backtestingService.compareBacktests(backtestIds);
      setComparisonData(data);
    } catch (err) {
      setError('Failed to load comparison data');
      console.error('Error loading comparison data:', err);
    } finally {
      setIsLoading(false);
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

  const getRankingIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-4 w-4 text-yellow-500" />;
      case 2:
        return <Award className="h-4 w-4 text-gray-400" />;
      case 3:
        return <Award className="h-4 w-4 text-orange-500" />;
      default:
        return <span className="text-sm font-medium">#{rank}</span>;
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

  const prepareChartData = () => {
    if (!comparisonData) return [];

    return comparisonData.backtests.map((backtest) => ({
      name: backtest.config.strategyName,
      return: backtest.performance.totalReturn * 100,
      sharpe: backtest.performance.sharpeRatio,
      maxDrawdown: backtest.performance.maxDrawdown * 100,
      winRate: backtest.performance.winRate * 100,
      profitFactor: backtest.performance.profitFactor,
      trades: backtest.performance.totalTrades
    }));
  };

  const prepareEquityData = () => {
    if (!comparisonData) return [];

    const maxLength = Math.max(...comparisonData.backtests.map(bt => bt.equity.length));
    const data = [];

    for (let i = 0; i < maxLength; i++) {
      const point: any = { index: i };
      comparisonData.backtests.forEach((backtest, btIndex) => {
        if (backtest.equity[i]) {
          point[`strategy${btIndex}`] = backtest.equity[i].equity;
        }
      });
      data.push(point);
    }

    return data;
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];

  if (!comparisonData && !isLoading) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Backtest Comparison</span>
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Loading comparison data...</span>
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : comparisonData ? (
          <div className="space-y-6">
            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Info className="h-4 w-4" />
                  <span>Comparison Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{comparisonData.comparison.summary}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">
                      {comparisonData.backtests.length}
                    </p>
                    <p className="text-sm text-muted-foreground">Strategies Compared</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {formatNumber(Math.max(...comparisonData.comparison.metrics.totalReturn) * 100, 1)}%
                    </p>
                    <p className="text-sm text-muted-foreground">Best Return</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {formatNumber(Math.max(...comparisonData.comparison.metrics.sharpeRatio), 2)}
                    </p>
                    <p className="text-sm text-muted-foreground">Best Sharpe Ratio</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-600">
                      {formatNumber(Math.min(...comparisonData.comparison.metrics.maxDrawdown) * 100, 1)}%
                    </p>
                    <p className="text-sm text-muted-foreground">Lowest Drawdown</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="charts">Charts</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                <div className="grid gap-4">
                  {comparisonData.backtests.map((backtest) => (
                    <Card key={backtest.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-4">
                              {getRankingIcon(comparisonData.comparison.rankings[backtest.id])}
                              <h3 className="text-lg font-semibold">{backtest.config.strategyName}</h3>
                              <Badge variant="outline">{backtest.config.symbol}</Badge>
                              <Badge variant="outline">{backtest.config.timeframe}</Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Total Return</p>
                                <p className={`font-medium ${getPerformanceColor(backtest.performance.totalReturn, 'Return')}`}>
                                  {formatPercentage(backtest.performance.totalReturn)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                                <p className={`font-medium ${getPerformanceColor(backtest.performance.sharpeRatio, 'Sharpe')}`}>
                                  {formatNumber(backtest.performance.sharpeRatio)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Max Drawdown</p>
                                <p className={`font-medium ${getPerformanceColor(backtest.performance.maxDrawdown, 'Drawdown')}`}>
                                  {formatPercentage(backtest.performance.maxDrawdown)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Win Rate</p>
                                <p className={`font-medium ${getPerformanceColor(backtest.performance.winRate, 'Win Rate')}`}>
                                  {formatPercentage(backtest.performance.winRate)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Total Trades</p>
                                <p className="font-medium">{backtest.performance.totalTrades}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Profit Factor</p>
                                <p className="font-medium">{formatNumber(backtest.performance.profitFactor)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Net Profit</p>
                                <p className="font-medium">${formatNumber(backtest.performance.netProfit)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Initial Capital</p>
                                <p className="font-medium">${formatNumber(backtest.config.initialCapital)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Performance Tab */}
              <TabsContent value="performance" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(comparisonData.comparison.metrics).map(([metric, values]) => (
                        <div key={metric} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium capitalize">
                              {metric.replace(/([A-Z])/g, ' $1').trim()}
                            </h4>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm text-muted-foreground">
                                Best: {formatNumber(Math.max(...values), metric.includes('Rate') || metric.includes('Return') ? 2 : 2)}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                Worst: {formatNumber(Math.min(...values), metric.includes('Rate') || metric.includes('Return') ? 2 : 2)}
                              </span>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-2">
                            {values.map((value, index) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                                <span className="text-sm font-medium">
                                  {comparisonData.backtests[index].config.strategyName}
                                </span>
                                <span className={`font-medium ${getPerformanceColor(value, metric)}`}>
                                  {metric.includes('Rate') || metric.includes('Return') ? 
                                    formatPercentage(value) : 
                                    formatNumber(value, 2)
                                  }
                                </span>
                              </div>
                            ))}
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
                  {/* Performance Comparison Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Performance Comparison</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={prepareChartData()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value, name) => [
                            typeof value === 'number' ? formatNumber(value, 2) : value,
                            name
                          ]} />
                          <Bar dataKey="return" fill="#8884d8" name="Total Return (%)" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Sharpe Ratio Comparison */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Sharpe Ratio Comparison</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={prepareChartData()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatNumber(value as number, 2), 'Sharpe Ratio']} />
                          <Bar dataKey="sharpe" fill="#82ca9d" name="Sharpe Ratio" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Equity Curves */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Equity Curves</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={prepareEquityData()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="index" />
                          <YAxis />
                          <Tooltip formatter={(value) => [`$${formatNumber(value as number)}`, 'Equity']} />
                          {comparisonData.backtests.map((_, index) => (
                            <Line
                              key={index}
                              type="monotone"
                              dataKey={`strategy${index}`}
                              stroke={COLORS[index % COLORS.length]}
                              strokeWidth={2}
                              name={comparisonData.backtests[index].config.strategyName}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Win Rate Distribution */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Win Rate Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <RechartsPieChart>
                          <Pie
                            data={prepareChartData().map((item, index) => ({
                              name: item.name,
                              value: item.winRate,
                              color: COLORS[index % COLORS.length]
                            }))}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => percent ? `${name} ${(percent * 100).toFixed(0)}%` : `${name}`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {prepareChartData().map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [formatPercentage(value as number / 100), 'Win Rate']} />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Details Tab */}
              <TabsContent value="details" className="space-y-6">
                <div className="grid gap-4">
                  {comparisonData.backtests.map((backtest) => (
                    <Card key={backtest.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Target className="h-4 w-4" />
                          <span>{backtest.config.strategyName}</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Symbol</p>
                            <p className="font-medium">{backtest.config.symbol}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Timeframe</p>
                            <p className="font-medium">{backtest.config.timeframe}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Period</p>
                            <p className="font-medium">
                              {new Date(backtest.config.startDate).toLocaleDateString()} - {new Date(backtest.config.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Initial Capital</p>
                            <p className="font-medium">${formatNumber(backtest.config.initialCapital)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Lot Size</p>
                            <p className="font-medium">{backtest.config.lotSize}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Max Positions</p>
                            <p className="font-medium">{backtest.config.maxPositions}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Risk Per Trade</p>
                            <p className="font-medium">{formatPercentage(backtest.config.riskPerTrade)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Commission</p>
                            <p className="font-medium">{formatNumber(backtest.config.commission, 4)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

