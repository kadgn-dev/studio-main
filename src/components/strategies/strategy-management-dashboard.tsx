"use client"

import React, { useState, useEffect } from 'react';

import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  BarChart3,
  Activity,
  Zap,
  Shield,
  AlertTriangle,
  Play,
  DollarSign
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

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  strategyService
} from '@/services/strategy-service';

import type {
  ICTStrategy,
  SMCStrategy,
  ConfluenceStrategy,
  MLAdaptiveStrategy,
  FallbackStrategy,
  StrategySignal,
  StrategyPerformance
} from '@/services/strategy-service';


export default function StrategyManagementDashboard() {
  const [strategies, setStrategies] = useState<{
    ict: ICTStrategy[];
    smc: SMCStrategy[];
    confluence: ConfluenceStrategy[];
    mlAdaptive: MLAdaptiveStrategy[];
    fallback: FallbackStrategy[];
  }>({
    ict: [],
    smc: [],
    confluence: [],
    mlAdaptive: [],
    fallback: []
  });
  
  const [signals, setSignals] = useState<StrategySignal[]>([]);
  const [performance, setPerformance] = useState<StrategyPerformance[]>([]);
  const [loading] = useState(false);
  const [selectedPerformanceStrategy, setSelectedPerformanceStrategy] = useState<string>('all');

  const getStrategyColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'ict': return 'bg-blue-100 text-blue-800';
      case 'smc': return 'bg-green-100 text-green-800';
      case 'confluence': return 'bg-purple-100 text-purple-800';
      case 'ml_adaptive': return 'bg-orange-100 text-orange-800';
      case 'fallback': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const loadData = async () => {
    try {
      // Load strategies
      const strategiesData = await strategyService.getStrategies();
      setStrategies(strategiesData);

      // Load signals
      const signalsData = await strategyService.getSignals();
      setSignals(signalsData);

      // Load performance data
      const performanceData = await strategyService.getPerformance();
      setPerformance(performanceData);
    } catch (error) {
      console.error('Failed to load strategy data:', error);
    }
  };

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribeStrategies = strategyService.subscribe('strategies_updated', (data) => {
      if (Array.isArray(data)) {
        setStrategies(data as any);
      }
    });
    const unsubscribeSignals = strategyService.subscribe('signals_updated', (data) => {
      if (Array.isArray(data)) {
        setSignals(data as StrategySignal[]);
      }
    });
    const unsubscribePerformance = strategyService.subscribe('performance_updated', (data) => {
      if (Array.isArray(data)) {
        setPerformance(data as StrategyPerformance[]);
      }
    });

    return () => {
      unsubscribeStrategies();
      unsubscribeSignals();
      unsubscribePerformance();
    };
  }, []);


  const toggleStrategy = async (strategyType: string, strategyId: string, enabled: boolean) => {
    try {
      await strategyService.toggleStrategy(strategyType, strategyId, enabled);
    } catch (error) {
      console.error('Failed to toggle strategy:', error);
    }
  };

  const executeSignal = async (signalId: string) => {
    try {
      await strategyService.executeSignal(signalId);
    } catch (error) {
      console.error('Failed to execute signal:', error);
    }
  };

  const getStrategyIcon = (type: string) => {
    switch (type) {
      case 'ICT': return <Brain className="h-5 w-5" />;
      case 'SMC': return <TrendingUp className="h-5 w-5" />;
      case 'CONFLUENCE': return <Target className="h-5 w-5" />;
      case 'ML_ADAPTIVE': return <Zap className="h-5 w-5" />;
      case 'FALLBACK': return <Shield className="h-5 w-5" />;
      default: return <Activity className="h-5 w-5" />;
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
    return `${value.toFixed(1)}%`;
  };

  const getPerformanceColor = (value: number, threshold: number) => {
    if (value >= threshold) return 'text-green-600';
    if (value >= threshold * 0.8) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStrategyColorHex = (strategyName: string) => {
    if (strategyName.includes('ICT')) return '#3B82F6';
    if (strategyName.includes('SMC')) return '#10B981';
    if (strategyName.includes('Confluence')) return '#8B5CF6';
    if (strategyName.includes('ML')) return '#F59E0B';
    if (strategyName.includes('Fallback')) return '#6B7280';
    return '#6B7280';
  };

  const filteredPerformance = selectedPerformanceStrategy === 'all' 
    ? performance 
    : performance.filter(p => p.strategyId === selectedPerformanceStrategy);

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#6B7280'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Strategy Management Dashboard</h2>
          <p className="text-muted-foreground">
            Advanced trading strategy management and monitoring
          </p>
        </div>
        <Button onClick={loadData} disabled={loading}>
          <Activity className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Active Signals */}
      {signals.length > 0 && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Active Signals ({signals.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {signals.map((signal) => (
                <Card key={signal.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getStrategyIcon(signal.type)}
                        <CardTitle className="text-lg">{signal.symbol}</CardTitle>
                      </div>
                      <Badge className={getStrategyColor(signal.type)}>
                        {signal.type}
                      </Badge>
                    </div>
                    <CardDescription>{signal.strategyName}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Direction</span>
                      <Badge variant={signal.direction === 'BUY' ? 'default' : 'destructive'}>
                        {signal.direction}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Confidence</span>
                      <span className="font-medium">{signal.confidence}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Entry Price</span>
                      <span className="font-medium">{signal.entryPrice}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Risk/Reward</span>
                      <span className="font-medium">{signal.riskRewardRatio.toFixed(1)}R</span>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">Confluence Factors</div>
                      <div className="flex flex-wrap gap-1">
                        {signal.confluence.factors.map((factor, _index) => (
                          <Badge key={_index} variant="outline" className="text-xs">
                            {factor}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button 
                      onClick={() => executeSignal(signal.id)}
                      className="w-full"
                      size="sm"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Execute Signal
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="ict" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="ict">ICT Strategies</TabsTrigger>
          <TabsTrigger value="smc">SMC Strategies</TabsTrigger>
          <TabsTrigger value="confluence">Confluence</TabsTrigger>
          <TabsTrigger value="ml">ML Adaptive</TabsTrigger>
          <TabsTrigger value="fallback">Fallback</TabsTrigger>
          <TabsTrigger value="performance">Performance Analytics</TabsTrigger>
        </TabsList>

        {/* ICT Strategies Tab */}
        <TabsContent value="ict" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {strategies.ict.map((strategy) => (
              <Card key={strategy.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Brain className="h-5 w-5" />
                      <CardTitle className="text-lg">{strategy.name}</CardTitle>
                    </div>
                    <Switch
                      checked={strategy.enabled}
                      onCheckedChange={(enabled) => toggleStrategy('ict', strategy.id, enabled)}
                    />
                  </div>
                  <CardDescription>{strategy.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(strategy.performance.winRate)}
                      </div>
                      <div className="text-sm text-muted-foreground">Win Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {strategy.performance.profitFactor.toFixed(2)}
                      </div>
                      <div className="text-sm text-muted-foreground">Profit Factor</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Trades</span>
                      <span>{strategy.performance.totalTrades}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Sharpe Ratio</span>
                      <span className={getPerformanceColor(strategy.performance.sharpeRatio, 1.5)}>
                        {strategy.performance.sharpeRatio.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Max Drawdown</span>
                      <span className={getPerformanceColor(strategy.performance.maxDrawdown, 0.1)}>
                        {formatPercentage(strategy.performance.maxDrawdown * 100)}
                      </span>
                    </div>
                  </div>

                  {/* Key Parameters */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Key Parameters</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>FVG Confidence</span>
                        <span>{strategy.parameters.fvgConfidence}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>OB Confidence</span>
                        <span>{strategy.parameters.obConfidence}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>BOS Confidence</span>
                        <span>{strategy.parameters.bosConfidence}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Risk per Trade</span>
                        <span>{formatPercentage(strategy.parameters.riskPerTrade * 100)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* SMC Strategies Tab */}
        <TabsContent value="smc" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {strategies.smc.map((strategy) => (
              <Card key={strategy.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-5 w-5" />
                      <CardTitle className="text-lg">{strategy.name}</CardTitle>
                    </div>
                    <Switch
                      checked={strategy.enabled}
                      onCheckedChange={(enabled) => toggleStrategy('smc', strategy.id, enabled)}
                    />
                  </div>
                  <CardDescription>{strategy.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(strategy.performance.winRate)}
                      </div>
                      <div className="text-sm text-muted-foreground">Win Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {strategy.performance.profitFactor.toFixed(2)}
                      </div>
                      <div className="text-sm text-muted-foreground">Profit Factor</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Trades</span>
                      <span>{strategy.performance.totalTrades}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Sharpe Ratio</span>
                      <span className={getPerformanceColor(strategy.performance.sharpeRatio, 1.5)}>
                        {strategy.performance.sharpeRatio.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Max Drawdown</span>
                      <span className={getPerformanceColor(strategy.performance.maxDrawdown, 0.1)}>
                        {formatPercentage(strategy.performance.maxDrawdown * 100)}
                      </span>
                    </div>
                  </div>

                  {/* Key Parameters */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Key Parameters</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Supply/Demand</span>
                        <span>{strategy.parameters.supplyDemandConfidence}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Structure Break</span>
                        <span>{strategy.parameters.structureBreakConfidence}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Liquidity Sweep</span>
                        <span>{strategy.parameters.liquiditySweepConfidence}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Risk per Trade</span>
                        <span>{formatPercentage(strategy.parameters.riskPerTrade * 100)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Confluence Strategies Tab */}
        <TabsContent value="confluence" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {strategies.confluence.map((strategy) => (
              <Card key={strategy.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="h-5 w-5" />
                      <CardTitle className="text-lg">{strategy.name}</CardTitle>
                    </div>
                    <Switch
                      checked={strategy.enabled}
                      onCheckedChange={(enabled) => toggleStrategy('confluence', strategy.id, enabled)}
                    />
                  </div>
                  <CardDescription>{strategy.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(strategy.performance.winRate)}
                      </div>
                      <div className="text-sm text-muted-foreground">Win Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {strategy.performance.profitFactor.toFixed(2)}
                      </div>
                      <div className="text-sm text-muted-foreground">Profit Factor</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Trades</span>
                      <span>{strategy.performance.totalTrades}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Sharpe Ratio</span>
                      <span className={getPerformanceColor(strategy.performance.sharpeRatio, 1.5)}>
                        {strategy.performance.sharpeRatio.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Max Drawdown</span>
                      <span className={getPerformanceColor(strategy.performance.maxDrawdown, 0.1)}>
                        {formatPercentage(strategy.performance.maxDrawdown * 100)}
                      </span>
                    </div>
                  </div>

                  {/* Key Parameters */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Key Parameters</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>ICT Weight</span>
                        <span>{formatPercentage(strategy.parameters.ictWeight * 100)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>SMC Weight</span>
                        <span>{formatPercentage(strategy.parameters.smcWeight * 100)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Confluence Threshold</span>
                        <span>{formatPercentage(strategy.parameters.confluenceThreshold * 100)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Min Confluence Score</span>
                        <span>{strategy.parameters.minConfluenceScore}%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ML Adaptive Strategies Tab */}
        <TabsContent value="ml" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {strategies.mlAdaptive.map((strategy) => (
              <Card key={strategy.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Zap className="h-5 w-5" />
                      <CardTitle className="text-lg">{strategy.name}</CardTitle>
                    </div>
                    <Switch
                      checked={strategy.enabled}
                      onCheckedChange={(enabled) => toggleStrategy('mlAdaptive', strategy.id, enabled)}
                    />
                  </div>
                  <CardDescription>{strategy.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(strategy.performance.winRate)}
                      </div>
                      <div className="text-sm text-muted-foreground">Win Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {strategy.performance.profitFactor.toFixed(2)}
                      </div>
                      <div className="text-sm text-muted-foreground">Profit Factor</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Trades</span>
                      <span>{strategy.performance.totalTrades}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Model Accuracy</span>
                      <span className={getPerformanceColor(strategy.performance.modelAccuracy, 75)}>
                        {formatPercentage(strategy.performance.modelAccuracy)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Sharpe Ratio</span>
                      <span className={getPerformanceColor(strategy.performance.sharpeRatio, 1.5)}>
                        {strategy.performance.sharpeRatio.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Key Parameters */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Key Parameters</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Model Type</span>
                        <span>{strategy.parameters.modelType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Model Version</span>
                        <span>{strategy.parameters.modelVersion}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Retrain Frequency</span>
                        <span>{strategy.parameters.retrainFrequency}h</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Adaptive Risk</span>
                        <span>{strategy.parameters.adaptiveRisk ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Strategy Weights */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Strategy Weights</h4>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>ICT</span>
                        <span>{formatPercentage(strategy.parameters.strategyWeights.ict * 100)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>SMC</span>
                        <span>{formatPercentage(strategy.parameters.strategyWeights.smc * 100)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Confluence</span>
                        <span>{formatPercentage(strategy.parameters.strategyWeights.confluence * 100)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Fallback</span>
                        <span>{formatPercentage(strategy.parameters.strategyWeights.fallback * 100)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Fallback Strategies Tab */}
        <TabsContent value="fallback" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {strategies.fallback.map((strategy) => (
              <Card key={strategy.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5" />
                      <CardTitle className="text-lg">{strategy.name}</CardTitle>
                    </div>
                    <Switch
                      checked={strategy.enabled}
                      onCheckedChange={(enabled) => toggleStrategy('fallback', strategy.id, enabled)}
                    />
                  </div>
                  <CardDescription>{strategy.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(strategy.performance.winRate)}
                      </div>
                      <div className="text-sm text-muted-foreground">Win Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {strategy.performance.profitFactor.toFixed(2)}
                      </div>
                      <div className="text-sm text-muted-foreground">Profit Factor</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Trades</span>
                      <span>{strategy.performance.totalTrades}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Sharpe Ratio</span>
                      <span className={getPerformanceColor(strategy.performance.sharpeRatio, 1.0)}>
                        {strategy.performance.sharpeRatio.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Max Drawdown</span>
                      <span className={getPerformanceColor(strategy.performance.maxDrawdown, 0.05)}>
                        {formatPercentage(strategy.performance.maxDrawdown * 100)}
                      </span>
                    </div>
                  </div>

                  {/* Key Parameters */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Key Parameters</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>MA Period</span>
                        <span>{strategy.parameters.maPeriod}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>MA Type</span>
                        <span>{strategy.parameters.maType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>RSI Period</span>
                        <span>{strategy.parameters.rsiPeriod}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Risk per Trade</span>
                        <span>{formatPercentage(strategy.parameters.riskPerTrade * 100)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Performance Analytics Tab */}
        <TabsContent value="performance" className="space-y-4">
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

          {/* Performance Charts */}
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
                            stroke={getStrategyColorHex(strategy.strategyName)}
                            fill={getStrategyColorHex(strategy.strategyName)}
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
                        <BarChart3 className="h-5 w-5 mr-2" />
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
                            {strategy.tradeDistribution.map((entry, _index) => (
                              <Cell key={`cell-${_index}`} fill={COLORS[_index % COLORS.length]} />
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
                            fill={getStrategyColorHex(strategy.strategyName)}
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
