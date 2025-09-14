"use client"

import React, { useState, useEffect } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart as PieChartIcon,
  Activity,
  DollarSign,
  Target,
  Brain,
  Zap,
  Shield
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  strategyService
} from '@/services/strategy-service';

import type {
  StrategyPerformance
} from '@/services/strategy-service';

export default function StrategyPerformanceAnalytics() {
  const [performance, setPerformance] = useState<StrategyPerformance[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<string>('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('1M');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribePerformance = strategyService.subscribe('performance_updated', (data) => {
      if (Array.isArray(data)) {
        setPerformance(data as StrategyPerformance[]);
      }
    });

    return () => {
      unsubscribePerformance();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const performanceData = await strategyService.getPerformance();
      setPerformance(performanceData);
    } catch (error) {
      console.error('Failed to load performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStrategyIcon = (strategyName: string) => {
    if (strategyName.includes('ICT')) return <Brain className="h-4 w-4" />;
    if (strategyName.includes('SMC')) return <TrendingUp className="h-4 w-4" />;
    if (strategyName.includes('Confluence')) return <Target className="h-4 w-4" />;
    if (strategyName.includes('ML')) return <Zap className="h-4 w-4" />;
    if (strategyName.includes('Fallback')) return <Shield className="h-4 w-4" />;
    return <Activity className="h-4 w-4" />;
  };

  const getStrategyColor = (strategyName: string) => {
    if (strategyName.includes('ICT')) return '#3B82F6';
    if (strategyName.includes('SMC')) return '#10B981';
    if (strategyName.includes('Confluence')) return '#8B5CF6';
    if (strategyName.includes('ML')) return '#F59E0B';
    if (strategyName.includes('Fallback')) return '#6B7280';
    return '#6B7280';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getPerformanceColor = (value: number, threshold: number) => {
    if (value >= threshold) return 'text-green-600';
    if (value >= threshold * 0.8) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredPerformance = selectedStrategy === 'all' 
    ? performance 
    : performance.filter(p => p.strategyId === selectedStrategy);

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#6B7280'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Strategy Performance Analytics</h2>
          <p className="text-muted-foreground">
            Comprehensive performance analysis across all trading strategies
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={selectedStrategy} onValueChange={setSelectedStrategy}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select Strategy" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Strategies</SelectItem>
              {performance.map((p) => (
                <SelectItem key={p.strategyId} value={p.strategyId}>
                  {p.strategyName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1W">1 Week</SelectItem>
              <SelectItem value="1M">1 Month</SelectItem>
              <SelectItem value="3M">3 Months</SelectItem>
              <SelectItem value="6M">6 Months</SelectItem>
              <SelectItem value="1Y">1 Year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={loadData} disabled={loading}>
            <Activity className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {filteredPerformance.map((strategy) => (
          <Card key={strategy.strategyId}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                {getStrategyIcon(strategy.strategyName)}
                <span className="ml-2">{strategy.strategyName}</span>
              </CardTitle>
              <CardDescription>{strategy.timeframe}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {formatPercentage(strategy.metrics.winRate)}
                  </div>
                  <div className="text-sm text-muted-foreground">Win Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {strategy.metrics.profitFactor.toFixed(2)}
                  </div>
                  <div className="text-sm text-muted-foreground">Profit Factor</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Total Trades</span>
                  <span>{strategy.metrics.totalTrades}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Sharpe Ratio</span>
                  <span className={getPerformanceColor(strategy.metrics.sharpeRatio, 1.5)}>
                    {strategy.metrics.sharpeRatio.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Max Drawdown</span>
                  <span className={getPerformanceColor(strategy.metrics.maxDrawdown, 0.1)}>
                    {formatPercentage(strategy.metrics.maxDrawdown * 100)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="equity" className="space-y-4">
        <TabsList>
          <TabsTrigger value="equity">Equity Curves</TabsTrigger>
          <TabsTrigger value="distribution">Trade Distribution</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Returns</TabsTrigger>
          <TabsTrigger value="comparison">Strategy Comparison</TabsTrigger>
        </TabsList>

        {/* Equity Curves Tab */}
        <TabsContent value="equity" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredPerformance.map((strategy) => (
              <Card key={strategy.strategyId}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    {strategy.strategyName} - Equity Curve
                  </CardTitle>
                  <CardDescription>
                    Portfolio value over time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={strategy.equityCurve}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="timestamp" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <YAxis tickFormatter={(value) => formatCurrency(value)} />
                      <Tooltip 
                        formatter={(value) => [formatCurrency(value as number), 'Equity']}
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="equity" 
                        stroke={getStrategyColor(strategy.strategyName)}
                        fill={getStrategyColor(strategy.strategyName)}
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Trade Distribution Tab */}
        <TabsContent value="distribution" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredPerformance.map((strategy) => (
              <Card key={strategy.strategyId}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <PieChartIcon className="h-5 w-5 mr-2" />
                    {strategy.strategyName} - Trade Outcomes
                  </CardTitle>
                  <CardDescription>
                    Distribution of trade results
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={strategy.tradeDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ outcome, percentage }) => `${outcome} ${percentage.toFixed(1)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {strategy.tradeDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name, props) => [
                        `${value} trades (${props.payload.percentage.toFixed(1)}%)`,
                        props.payload.outcome
                      ]} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Monthly Returns Tab */}
        <TabsContent value="monthly" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredPerformance.map((strategy) => (
              <Card key={strategy.strategyId}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    {strategy.strategyName} - Monthly Returns
                  </CardTitle>
                  <CardDescription>
                    Monthly performance breakdown
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={strategy.monthlyReturns}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `${(value * 100).toFixed(1)}%`} />
                      <Tooltip 
                        formatter={(value) => [`${((value as number) * 100).toFixed(2)}%`, 'Return']}
                        labelFormatter={(label, payload) => {
                          const data = payload?.[0]?.payload;
                          return `${label} (${data?.trades} trades)`;
                        }}
                      />
                      <Bar 
                        dataKey="return" 
                        fill={getStrategyColor(strategy.strategyName)}
                        name="return"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Strategy Comparison Tab */}
        <TabsContent value="comparison" className="space-y-4">
          <div className="grid gap-4">
            {/* Win Rate Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Win Rate Comparison
                </CardTitle>
                <CardDescription>
                  Win rate across all strategies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={filteredPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="strategyName" />
                    <YAxis tickFormatter={(value) => `${value}%`} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Win Rate']} />
                    <Bar dataKey="metrics.winRate" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Profit Factor Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Profit Factor Comparison
                </CardTitle>
                <CardDescription>
                  Profit factor across all strategies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={filteredPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="strategyName" />
                    <YAxis />
                    <Tooltip formatter={(value) => [value, 'Profit Factor']} />
                    <Bar dataKey="metrics.profitFactor" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Sharpe Ratio Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Sharpe Ratio Comparison
                </CardTitle>
                <CardDescription>
                  Risk-adjusted returns across all strategies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={filteredPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="strategyName" />
                    <YAxis />
                    <Tooltip formatter={(value) => [value, 'Sharpe Ratio']} />
                    <Bar dataKey="metrics.sharpeRatio" fill="#8B5CF6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Max Drawdown Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingDown className="h-5 w-5 mr-2" />
                  Max Drawdown Comparison
                </CardTitle>
                <CardDescription>
                  Maximum drawdown across all strategies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={filteredPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="strategyName" />
                    <YAxis tickFormatter={(value) => `${(value * 100).toFixed(1)}%`} />
                    <Tooltip formatter={(value) => [`${((value as number) * 100).toFixed(2)}%`, 'Max Drawdown']} />
                    <Bar dataKey="metrics.maxDrawdown" fill="#EF4444" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
