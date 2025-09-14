"use client"

import React, { useState, useEffect } from 'react';

import { 
  Play, 
  Square, 
  RefreshCw, 
  BarChart3, 
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { simulationService } from '@/services/simulation-service';

import type { SimulationResult, SimulationConfig } from '@/services/simulation-service';

interface SimulationDashboardProps {
  className?: string;
}

export function SimulationDashboard({ className }: SimulationDashboardProps) {
  const [simulations, setSimulations] = useState<SimulationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSimulations();
    
    // Subscribe to simulation updates
    const unsubscribe = simulationService.subscribe('simulation_progress', (simulation) => {
      setSimulations(prev => 
        prev.map(sim => sim.id === simulation.id ? simulation : sim)
      );
    });

    return () => unsubscribe();
  }, []);

  const loadSimulations = async () => {
    try {
      setIsLoading(true);
      const results = await simulationService.getSimulationResults();
      setSimulations(results);
    } catch (err) {
      setError('Failed to load simulations');
      console.error('Error loading simulations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const startSimulation = async () => {
    try {
      const config: SimulationConfig = {
        strategyId: 'ml_strategy_1',
        strategyName: 'ML Trading Strategy',
        symbol: 'EURUSD',
        timeframe: '15m',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date().toISOString(),
        initialCapital: 10000,
        lotSize: 0.1,
        maxPositions: 5,
        riskPerTrade: 0.02,
        slippage: 0.0001,
        commission: 0.0001,
        spread: 0.0002,
        parameters: {},
        simulationType: 'backtest'
      };

      const result = await simulationService.runSimulation(config);
      setSimulations(prev => [result, ...prev]);
    } catch (err) {
      setError('Failed to start simulation');
      console.error('Error starting simulation:', err);
    }
  };

  const cancelSimulation = async (id: string) => {
    try {
      await simulationService.cancelSimulation(id);
      setSimulations(prev => 
        prev.map(sim => 
          sim.id === id ? { ...sim, status: 'cancelled' } : sim
        )
      );
    } catch (err) {
      setError('Failed to cancel simulation');
      console.error('Error cancelling simulation:', err);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <Square className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading simulations...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Simulation Dashboard</h2>
          <p className="text-gray-600">ML-powered trading simulations and backtesting</p>
        </div>
        <Button onClick={startSimulation} className="flex items-center gap-2">
          <Play className="h-4 w-4" />
          Start Simulation
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Simulations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {simulations.map((simulation) => (
          <Card key={simulation.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{simulation.config.strategyName}</CardTitle>
                <Badge className={getStatusColor(simulation.status)}>
                  {getStatusIcon(simulation.status)}
                  <span className="ml-1 capitalize">{simulation.status}</span>
                </Badge>
              </div>
              <div className="text-sm text-gray-600">
                {simulation.config.symbol} • {simulation.config.timeframe}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Progress */}
              {simulation.status === 'running' && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{simulation.progress}%</span>
                  </div>
                  <Progress value={simulation.progress} className="h-2" />
                </div>
              )}

              {/* Performance Metrics */}
              {simulation.status === 'completed' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercent(simulation.performance.totalReturn)}
                      </div>
                      <div className="text-xs text-gray-600">Total Return</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {simulation.performance.sharpeRatio.toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-600">Sharpe Ratio</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold">
                        {formatPercent(simulation.performance.winRate)}
                      </div>
                      <div className="text-xs text-gray-600">Win Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">
                        {simulation.performance.totalTrades}
                      </div>
                      <div className="text-xs text-gray-600">Total Trades</div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-lg font-semibold">
                      {formatCurrency(simulation.performance.finalEquity)}
                    </div>
                    <div className="text-xs text-gray-600">Final Equity</div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                {simulation.status === 'running' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => cancelSimulation(simulation.id)}
                    className="flex-1"
                  >
                    <Square className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Navigate to detailed view
                    console.log('View details for simulation:', simulation.id);
                  }}
                  className="flex-1"
                >
                  <BarChart3 className="h-4 w-4 mr-1" />
                  View Details
                </Button>
              </div>

              {/* Duration */}
              <div className="text-xs text-gray-500">
                Started: {new Date(simulation.startTime).toLocaleString()}
                {simulation.endTime && (
                  <div>Ended: {new Date(simulation.endTime).toLocaleString()}</div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {simulations.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Simulations Yet</h3>
            <p className="text-gray-600 mb-4">
              Start your first ML-powered trading simulation to see results here.
            </p>
            <Button onClick={startSimulation}>
              <Play className="h-4 w-4 mr-2" />
              Start Simulation
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
