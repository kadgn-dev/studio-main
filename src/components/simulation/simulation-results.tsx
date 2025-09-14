"use client"

import React, { useState, useEffect } from 'react';

import { 
  BarChart3, 
  TrendingUp, 
  DollarSign,
  Target,
  Activity,
  Download,
  Share2,
  RefreshCw
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { simulationService } from '@/services/simulation-service';

import type { SimulationResult} from '@/services/simulation-service';

interface SimulationResultsProps {
  simulationId: string;
  onClose?: () => void;
}

export function SimulationResults({ simulationId, onClose }: SimulationResultsProps) {
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSimulation();
    
    // Subscribe to simulation updates
    const unsubscribe = simulationService.subscribe('simulation_progress', (sim) => {
      if (sim.id === simulationId) {
        setSimulation(sim);
      }
    });

    return () => unsubscribe();
  }, [simulationId]);

  const loadSimulation = async () => {
    try {
      setIsLoading(true);
      const result = await simulationService.getSimulationResult(simulationId);
      if (result) {
        setSimulation(result);
      } else {
        setError('Simulation not found');
      }
    } catch (err) {
      setError('Failed to load simulation');
      console.error('Error loading simulation:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading simulation results...</span>
      </div>
    );
  }

  if (error || !simulation) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <div className="text-red-500 mb-4">{error || 'Simulation not found'}</div>
          <Button onClick={onClose}>Close</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{simulation.config.strategyName}</h2>
          <p className="text-gray-600">
            {simulation.config.symbol} • {simulation.config.timeframe} • 
            {simulation.config.simulationType.charAt(0).toUpperCase() + simulation.config.simulationType.slice(1)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Status and Progress */}
      {simulation.status === 'running' && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Simulation Progress</span>
                <span>{simulation.progress}%</span>
              </div>
              <Progress value={simulation.progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Overview */}
      {simulation.status === 'completed' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Return</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatPercent(simulation.performance.totalReturn)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Sharpe Ratio</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {simulation.performance.sharpeRatio.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Target className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Win Rate</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {formatPercent(simulation.performance.winRate)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Activity className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Trades</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {simulation.performance.totalTrades}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Results */}
      {simulation.status === 'completed' && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="trades">Trades</TabsTrigger>
            <TabsTrigger value="equity">Equity Curve</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Key Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Initial Capital</span>
                    <span>{formatCurrency(simulation.performance.initialEquity)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Final Equity</span>
                    <span>{formatCurrency(simulation.performance.finalEquity)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Net Profit</span>
                    <span className={simulation.performance.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(simulation.performance.netProfit)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max Drawdown</span>
                    <span className="text-red-600">
                      {formatPercent(simulation.performance.maxDrawdown)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Profit Factor</span>
                    <span>{simulation.performance.profitFactor.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Trade Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Winning Trades</span>
                    <span className="text-green-600">{simulation.performance.winningTrades}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Losing Trades</span>
                    <span className="text-red-600">{simulation.performance.losingTrades}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Win</span>
                    <span className="text-green-600">
                      {formatCurrency(simulation.performance.averageWin)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Loss</span>
                    <span className="text-red-600">
                      {formatCurrency(simulation.performance.averageLoss)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Largest Win</span>
                    <span className="text-green-600">
                      {formatCurrency(simulation.performance.largestWin)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Largest Loss</span>
                    <span className="text-red-600">
                      {formatCurrency(simulation.performance.largestLoss)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {simulation.performance.sharpeRatio.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Sharpe Ratio</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {simulation.performance.sortinoRatio.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Sortino Ratio</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {simulation.performance.calmarRatio.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Calmar Ratio</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trades" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Trades</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {simulation.trades.slice(0, 10).map((trade) => (
                    <div key={trade.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge variant={trade.type === 'buy' ? 'default' : 'destructive'}>
                          {trade.type.toUpperCase()}
                        </Badge>
                        <span className="font-medium">{trade.symbol}</span>
                        <span className="text-sm text-gray-600">
                          {new Date(trade.entryTime).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className={`font-medium ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(trade.pnl)}
                        </div>
                        <div className="text-sm text-gray-600">
                          {formatPercent(trade.pnlPercent)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="equity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Equity Curve</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                    <p>Equity curve visualization would go here</p>
                    <p className="text-sm">Integration with charting library needed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Simulation Info */}
      <Card>
        <CardHeader>
          <CardTitle>Simulation Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Simulation ID</span>
                <span className="text-sm font-mono">{simulation.id}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Started</span>
                <span className="text-sm">{new Date(simulation.startTime).toLocaleString()}</span>
              </div>
              {simulation.endTime && (
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Ended</span>
                  <span className="text-sm">{new Date(simulation.endTime).toLocaleString()}</span>
                </div>
              )}
              {simulation.duration && (
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Duration</span>
                  <span className="text-sm">{formatDuration(simulation.duration)}</span>
                </div>
              )}
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Status</span>
                <Badge variant={simulation.status === 'completed' ? 'default' : 'secondary'}>
                  {simulation.status}
                </Badge>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Strategy</span>
                <span className="text-sm">{simulation.config.strategyName}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Symbol</span>
                <span className="text-sm">{simulation.config.symbol}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Timeframe</span>
                <span className="text-sm">{simulation.config.timeframe}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
