"use client"

import React, { useState, useEffect } from 'react';

import { 
  Play, 
  Square, 
  BarChart3, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Settings,
  Filter,
  Search,
  Zap,
  Brain
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { backtestingService } from '@/services/backtesting-service';

import { BacktestComparison } from './backtest-comparison';
import { BacktestConfigurationDialog } from './backtest-configuration-dialog';
import { BacktestOptimization } from './backtest-optimization';
import { MonteCarloDialog } from './monte-carlo-dialog';
import { WalkForwardDialog } from './walk-forward-dialog';

import type { BacktestResult } from '@/services/backtesting-service';


interface BacktestingDashboardProps {
  className?: string;
}

export default function BacktestingDashboard({ className }: BacktestingDashboardProps) {
  const [activeTab, setActiveTab] = useState('backtests');
  const [backtests, setBacktests] = useState<BacktestResult[]>([]);
  const [selectedBacktests, setSelectedBacktests] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [showMonteCarloDialog, setShowMonteCarloDialog] = useState(false);
  const [showWalkForwardDialog, setShowWalkForwardDialog] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showOptimization, setShowOptimization] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Load backtests on component mount
  useEffect(() => {
    loadBacktests();
  }, []);

  // Subscribe to backtesting events
  useEffect(() => {
    const unsubscribeBacktestStarted = backtestingService.subscribe('backtest_started', (data) => {
      if (data && 'performance' in data && 'trades' in data) {
        setBacktests(prev => [data as BacktestResult, ...prev]);
      }
    });

    const unsubscribeBacktestCompleted = backtestingService.subscribe('backtest_completed', (data) => {
      if (data && 'performance' in data && 'trades' in data) {
        const backtest = data as BacktestResult;
        setBacktests(prev => prev.map(bt => bt.id === backtest.id ? backtest : bt));
      }
    });

    const unsubscribeBacktestProgress = backtestingService.subscribe('backtest_progress', (data) => {
      if (data && 'performance' in data && 'trades' in data) {
        const backtest = data as BacktestResult;
        setBacktests(prev => prev.map(bt => bt.id === backtest.id ? backtest : bt));
      }
    });

    const unsubscribeBacktestFailed = backtestingService.subscribe('backtest_failed', (data) => {
      if (data && 'performance' in data && 'trades' in data) {
        const backtest = data as BacktestResult;
        setBacktests(prev => prev.map(bt => bt.id === backtest.id ? backtest : bt));
      }
    });

    return () => {
      unsubscribeBacktestStarted();
      unsubscribeBacktestCompleted();
      unsubscribeBacktestProgress();
      unsubscribeBacktestFailed();
    };
  }, []);


  const handleCompareBacktests = async () => {
    if (selectedBacktests.length < 2) {
      setError('Please select at least 2 backtests to compare');
      return;
    }
    setShowComparison(true);
  };

  const handleOptimizeParameters = () => {
    setShowOptimization(true);
  };

  const loadBacktests = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const backtestsData = await backtestingService.getBacktestResults();
      setBacktests(backtestsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load backtests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunBacktest = () => {
    setShowConfigDialog(true);
  };

  const handleRunMonteCarlo = () => {
    setShowMonteCarloDialog(true);
  };

  const handleRunWalkForward = () => {
    setShowWalkForwardDialog(true);
  };

  const handleCancelBacktest = async (backtestId: string) => {
    try {
      await backtestingService.cancelBacktest(backtestId);
      setBacktests(prev => prev.map(bt => 
        bt.id === backtestId ? { ...bt, status: 'cancelled' } : bt
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel backtest');
    }
  };

  const filteredBacktests = backtests.filter(backtest => {
    const matchesStatus = filterStatus === 'all' || backtest.status === filterStatus;
    const matchesSearch = searchQuery === '' || 
      backtest.config.strategyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      backtest.config.symbol.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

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

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatPercentage = (value: number, decimals: number = 2) => {
    return `${formatNumber(value * 100, decimals)}%`;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Backtesting & Simulation</h1>
          <p className="text-muted-foreground">
            Test and optimize your trading strategies with comprehensive backtesting tools
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => setShowConfigDialog(true)}
            className="flex items-center space-x-2"
          >
            <Play className="h-4 w-4" />
            <span>New Backtest</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowMonteCarloDialog(true)}
            className="flex items-center space-x-2"
          >
            <Zap className="h-4 w-4" />
            <span>Monte Carlo</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowWalkForwardDialog(true)}
            className="flex items-center space-x-2"
          >
            <Brain className="h-4 w-4" />
            <span>Walk Forward</span>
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

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="backtests">Backtests</TabsTrigger>
          <TabsTrigger value="monte-carlo">Monte Carlo</TabsTrigger>
          <TabsTrigger value="walk-forward">Walk Forward</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
        </TabsList>

        {/* Backtests Tab */}
        <TabsContent value="backtests" className="space-y-6">
          {/* Filters and Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search backtests..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="running">Running</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="flex-1" />
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCompareBacktests}
                    disabled={selectedBacktests.length < 2}
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Compare ({selectedBacktests.length})
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={loadBacktests}
                    disabled={isLoading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Backtests List */}
          <div className="grid gap-4">
            {isLoading && backtests.length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                  <span>Loading backtests...</span>
                </CardContent>
              </Card>
            ) : filteredBacktests.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No backtests found</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {searchQuery || filterStatus !== 'all' 
                      ? 'No backtests match your current filters'
                      : 'Get started by running your first backtest'
                    }
                  </p>
                  <Button onClick={() => setShowConfigDialog(true)}>
                    <Play className="h-4 w-4 mr-2" />
                    Run First Backtest
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredBacktests.map((backtest) => (
                <Card key={backtest.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <input
                            type="checkbox"
                            checked={selectedBacktests.includes(backtest.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedBacktests(prev => [...prev, backtest.id]);
                              } else {
                                setSelectedBacktests(prev => prev.filter(id => id !== backtest.id));
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          <h3 className="text-lg font-semibold">{backtest.config.strategyName}</h3>
                          <Badge className={getStatusColor(backtest.status)}>
                            {getStatusIcon(backtest.status)}
                            <span className="ml-1 capitalize">{backtest.status}</span>
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Symbol</p>
                            <p className="font-medium">{backtest.config.symbol}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Period</p>
                            <p className="font-medium">
                              {new Date(backtest.config.startDate).toLocaleDateString()} - {new Date(backtest.config.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Initial Capital</p>
                            <p className="font-medium">${formatNumber(backtest.config.initialCapital)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Duration</p>
                            <p className="font-medium">
                              {backtest.duration ? `${Math.round(backtest.duration / 1000)}s` : 'N/A'}
                            </p>
                          </div>
                        </div>

                        {backtest.status === 'running' && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{backtest.progress}%</span>
                            </div>
                            <Progress value={backtest.progress} className="h-2" />
                          </div>
                        )}

                        {backtest.status === 'completed' && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Total Return</p>
                              <p className={`font-medium ${backtest.performance.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatPercentage(backtest.performance.totalReturn)}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                              <p className="font-medium">{formatNumber(backtest.performance.sharpeRatio)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Max Drawdown</p>
                              <p className="font-medium text-red-600">{formatPercentage(backtest.performance.maxDrawdown)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Win Rate</p>
                              <p className="font-medium">{formatPercentage(backtest.performance.winRate)}</p>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Open detailed results view
                              console.log('View details for backtest:', backtest.id);
                            }}
                          >
                            <BarChart3 className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          {backtest.status === 'running' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelBacktest(backtest.id)}
                            >
                              <Square className="h-4 w-4 mr-2" />
                              Cancel
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Download results
                              console.log('Download results for backtest:', backtest.id);
                            }}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Monte Carlo Tab */}
        <TabsContent value="monte-carlo" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Monte Carlo Simulation</h3>
                <p className="text-muted-foreground mb-4">
                  Run Monte Carlo simulations to assess the robustness of your strategies
                </p>
                <Button onClick={() => setShowMonteCarloDialog(true)}>
                  <Zap className="h-4 w-4 mr-2" />
                  Start Monte Carlo Analysis
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Walk Forward Tab */}
        <TabsContent value="walk-forward" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Walk Forward Analysis</h3>
                <p className="text-muted-foreground mb-4">
                  Perform walk-forward analysis to optimize parameters and test robustness
                </p>
                <Button onClick={() => setShowWalkForwardDialog(true)}>
                  <Brain className="h-4 w-4 mr-2" />
                  Start Walk Forward Analysis
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Optimization Tab */}
        <TabsContent value="optimization" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Parameter Optimization</h3>
                <p className="text-muted-foreground mb-4">
                  Optimize strategy parameters using various optimization algorithms
                </p>
                <Button onClick={handleOptimizeParameters}>
                  <Settings className="h-4 w-4 mr-2" />
                  Start Optimization
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <BacktestConfigurationDialog
        open={showConfigDialog}
        onOpenChange={setShowConfigDialog}
        onRunBacktest={handleRunBacktest}
        isLoading={isLoading}
      />

      <MonteCarloDialog
        open={showMonteCarloDialog}
        onOpenChange={setShowMonteCarloDialog}
        onRunMonteCarlo={handleRunMonteCarlo}
        backtests={backtests.filter(bt => bt.status === 'completed')}
        isLoading={isLoading}
      />

      <WalkForwardDialog
        open={showWalkForwardDialog}
        onOpenChange={setShowWalkForwardDialog}
        onRunWalkForward={handleRunWalkForward}
        isLoading={isLoading}
      />

      <BacktestComparison
        open={showComparison}
        onOpenChange={setShowComparison}
        backtestIds={selectedBacktests}
        backtests={backtests}
      />

      <BacktestOptimization
        open={showOptimization}
        onOpenChange={setShowOptimization}
        backtests={backtests.filter(bt => bt.status === 'completed')}
        isLoading={isLoading}
      />
    </div>
  );
}
