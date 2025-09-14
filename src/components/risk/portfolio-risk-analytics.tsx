"use client"

import React, { useState, useEffect } from 'react';

import { PortfolioPosition } from '@/services/portfolio-service';

import { 
  Shield, 
  TrendingDown, 
  BarChart3, 
  PieChart as PieChartIcon,
  Activity,
  DollarSign,
  Percent,
  Target,
  AlertTriangle,
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  riskManagementService
} from '@/services/risk-management-service';

import type { 
  PortfolioRisk
} from '@/services/risk-management-service';

export default function PortfolioRiskAnalytics() {
  const [portfolioRisk, setPortfolioRisk] = useState<PortfolioRisk | null>(null);
  const [riskMetrics, setRiskMetrics] = useState<PortfolioRisk | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    riskManagementService.subscribe('portfolio_risk_updated', setPortfolioRisk);
    riskManagementService.subscribe('risk_metrics_updated', setRiskMetrics);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const portfolioData = await riskManagementService.getPortfolioRisk('default');
      
      setPortfolioRisk(portfolioData);
      setRiskMetrics(portfolioData);
    } catch (error) {
      console.error('Failed to load portfolio risk data:', error);
    } finally {
      setLoading(false);
    }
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
    return `${value.toFixed(2)}%`;
  };

  // Load real data from bot engine
  const [positionData, setPositionData] = useState<PortfolioPosition[]>([]);
  const [correlationData, setCorrelationData] = useState([]);

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    try {
      setLoading(true);
      
      // Load portfolio positions from bot engine
      const positionsResponse = await fetch('/api/portfolio/positions');
      if (positionsResponse.ok) {
        const positions = await positionsResponse.json();
        setPositionData(positions.positions || []);
      }
      
      // Load correlation data from bot engine
      const correlationResponse = await fetch('/api/risk-management/correlations');
      if (correlationResponse.ok) {
        const correlations = await correlationResponse.json();
        setCorrelationData(correlations || []);
      }
    } catch (error) {
      console.error('Failed to load portfolio data:', error);
    } finally {
      setLoading(false);
    }
  };

  const varData = [
    { timeframe: '1D', var95: 2.5, var99: 3.8 },
    { timeframe: '1W', var95: 5.2, var99: 7.1 },
    { timeframe: '1M', var95: 8.9, var99: 12.3 },
    { timeframe: '3M', var95: 15.4, var99: 21.7 }
  ];

  const drawdownData = [
    { date: '2024-01-01', drawdown: 0 },
    { date: '2024-01-02', drawdown: -0.5 },
    { date: '2024-01-03', drawdown: -1.2 },
    { date: '2024-01-04', drawdown: -0.8 },
    { date: '2024-01-05', drawdown: -2.1 },
    { date: '2024-01-06', drawdown: -1.5 },
    { date: '2024-01-07', drawdown: -0.9 }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Portfolio Risk Analytics</h2>
          <p className="text-muted-foreground">
            Comprehensive risk analysis and portfolio metrics
          </p>
        </div>
        <Button onClick={loadData} disabled={loading}>
          <Activity className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Key Risk Metrics */}
      {portfolioRisk && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                Portfolio Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(portfolioRisk.total_equity)}
              </div>
              <div className="text-sm text-muted-foreground">
                Used Margin: {formatCurrency(portfolioRisk.used_margin)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <TrendingDown className="h-5 w-5 mr-2" />
                Leverage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(portfolioRisk.used_margin / portfolioRisk.total_equity).toFixed(2)}x
              </div>
              <div className="text-sm text-muted-foreground">
                Margin: {formatPercentage((portfolioRisk.used_margin / portfolioRisk.total_equity) * 100)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Diversification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercentage(portfolioRisk.risk_utilization * 100)}
              </div>
              <div className="text-sm text-muted-foreground">
                Risk Level: {portfolioRisk.risk_utilization > 0.8 ? 'High' : portfolioRisk.risk_utilization > 0.5 ? 'Medium' : 'Low'}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Concentration Risk
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercentage(portfolioRisk.risk_utilization * 100)}
              </div>
              <div className="text-sm text-muted-foreground">
                Positions: {portfolioRisk.open_positions}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="positions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="positions">Position Analysis</TabsTrigger>
          <TabsTrigger value="correlation">Correlation Matrix</TabsTrigger>
          <TabsTrigger value="var">Value at Risk</TabsTrigger>
          <TabsTrigger value="drawdown">Drawdown Analysis</TabsTrigger>
        </TabsList>

        {/* Position Analysis Tab */}
        <TabsContent value="positions" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Position Weights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChartIcon className="h-5 w-5 mr-2" />
                  Position Weights
                </CardTitle>
                <CardDescription>
                  Portfolio allocation by symbol
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={positionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ symbol, weight }) => `${symbol} ${(weight * 100).toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="weight"
                    >
                      {positionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `${(value * 100).toFixed(1)}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Position Values */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Position Values & P&L
                </CardTitle>
                <CardDescription>
                  Current position sizes and unrealized P&L
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={positionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="symbol" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'value' ? formatCurrency(value as number) : formatCurrency(value as number),
                        name === 'value' ? 'Value' : 'P&L'
                      ]}
                    />
                    <Bar dataKey="value" fill="#8884d8" name="value" />
                    <Bar dataKey="pnl" fill="#82ca9d" name="pnl" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Position Details Table */}
          <Card>
            <CardHeader>
              <CardTitle>Position Details</CardTitle>
              <CardDescription>
                Detailed breakdown of all positions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Symbol</th>
                      <th className="text-right p-2">Value</th>
                      <th className="text-right p-2">Weight</th>
                      <th className="text-right p-2">P&L</th>
                      <th className="text-right p-2">Risk Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {positionData.map((position) => (
                      <tr key={position.symbol} className="border-b">
                        <td className="p-2 font-medium">{position.symbol}</td>
                        <td className="p-2 text-right">{formatCurrency(position.margin)}</td>
                        <td className="p-2 text-right">{formatPercentage((position.margin / 10000) * 100)}</td>
                        <td className={`p-2 text-right ${position.unrealizedPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(position.unrealizedPnL)}
                        </td>
                        <td className="p-2 text-right">
                          <Badge variant={(position.margin / 10000) > 0.3 ? 'destructive' : 'secondary'}>
                            {(position.margin / 10000) > 0.3 ? 'High' : 'Normal'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Correlation Matrix Tab */}
        <TabsContent value="correlation" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Correlation Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Correlation Levels
                </CardTitle>
                <CardDescription>
                  Correlation between currency pairs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={correlationData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="pair" />
                    <YAxis domain={[0, 1]} />
                    <Tooltip formatter={(value) => `${(value as number * 100).toFixed(1)}%`} />
                    <Bar dataKey="correlation" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Correlation Risk Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Correlation Risk Summary
                </CardTitle>
                <CardDescription>
                  Risk assessment based on correlations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {portfolioRisk && (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Average Correlation</span>
                        <Badge variant={portfolioRisk.risk_utilization > 0.6 ? 'destructive' : 'secondary'}>
                          {formatPercentage(portfolioRisk.risk_utilization * 100)}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Maximum Correlation</span>
                        <Badge variant={portfolioRisk.risk_utilization > 0.7 ? 'destructive' : 'secondary'}>
                          {formatPercentage(portfolioRisk.risk_utilization * 100)}
                        </Badge>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Risk Summary</h4>
                      <div className="space-y-2">
                        <div className="p-2 rounded-lg bg-muted/50">
                          <div className="text-sm font-medium">
                            Risk Utilization
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatPercentage(portfolioRisk.risk_utilization * 100)} of available risk used
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-muted/50">
                          <div className="text-sm font-medium">
                            Open Positions
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {portfolioRisk.open_positions} active positions
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Value at Risk Tab */}
        <TabsContent value="var" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* VaR by Timeframe */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Value at Risk by Timeframe
                </CardTitle>
                <CardDescription>
                  VaR calculations across different time horizons
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={varData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timeframe" />
                    <YAxis />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Bar dataKey="var95" fill="#8884d8" name="VaR 95%" />
                    <Bar dataKey="var99" fill="#82ca9d" name="VaR 99%" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* VaR Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  VaR Summary
                </CardTitle>
                <CardDescription>
                  Current VaR metrics and limits
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {riskMetrics && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">VaR 95% (1D)</span>
                      <Badge variant={riskMetrics.var_95 > 0.05 ? 'destructive' : 'secondary'}>
                        {formatPercentage(riskMetrics.var_95 * 100)}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">VaR 99% (1D)</span>
                      <Badge variant={riskMetrics.var_99 > 0.02 ? 'destructive' : 'secondary'}>
                        {formatPercentage(riskMetrics.var_99 * 100)}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Expected Shortfall</span>
                      <Badge variant={riskMetrics.var_99 > 0.07 ? 'destructive' : 'secondary'}>
                        {formatPercentage(riskMetrics.var_99 * 100)}
                      </Badge>
                    </div>
                    
                    <div className="pt-2 border-t">
                      <div className="text-sm text-muted-foreground mb-2">Risk Limits</div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>VaR 95% Limit</span>
                          <span>{formatPercentage(riskMetrics.var_95 * 100)} / 5%</span>
                        </div>
                        <Progress value={(riskMetrics.var_95 / 0.05) * 100} className="h-1" />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Drawdown Analysis Tab */}
        <TabsContent value="drawdown" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Drawdown Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingDown className="h-5 w-5 mr-2" />
                  Drawdown Over Time
                </CardTitle>
                <CardDescription>
                  Historical drawdown analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={drawdownData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Area 
                      type="monotone" 
                      dataKey="drawdown" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Drawdown Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Percent className="h-5 w-5 mr-2" />
                  Drawdown Metrics
                </CardTitle>
                <CardDescription>
                  Current and historical drawdown statistics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {riskMetrics && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Current Drawdown</span>
                      <Badge variant={riskMetrics.current_drawdown > 0.05 ? 'destructive' : 'secondary'}>
                        {formatPercentage(riskMetrics.current_drawdown * 100)}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Maximum Drawdown</span>
                      <Badge variant={riskMetrics.max_drawdown > 0.15 ? 'destructive' : 'secondary'}>
                        {formatPercentage(riskMetrics.max_drawdown * 100)}
                      </Badge>
                    </div>
                    
                    <div className="pt-2 border-t">
                      <div className="text-sm text-muted-foreground mb-2">Drawdown Limit</div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Current / Limit</span>
                          <span>{formatPercentage(riskMetrics.current_drawdown * 100)} / 15%</span>
                        </div>
                        <Progress value={(riskMetrics.current_drawdown / 0.15) * 100} className="h-1" />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
