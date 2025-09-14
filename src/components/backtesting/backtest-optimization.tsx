"use client"

import React, { useState, useEffect } from 'react';

import { 
  Settings, 
  Target, 
  Info,
  Zap,
  CheckCircle,
  RefreshCw,
  Square,
  AlertTriangle,
  BarChart3
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { backtestingService } from '@/services/backtesting-service';

import type { BacktestResult} from '@/services/backtesting-service';

interface BacktestOptimizationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  backtests: BacktestResult[];
  isLoading: boolean;
}

interface OptimizationConfig {
  strategyId: string;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  parameterRanges: Record<string, { min: number; max: number; step?: number }>;
  optimizationMethod: 'grid' | 'genetic' | 'bayesian' | 'random';
  optimizationMetric: 'sharpe' | 'sortino' | 'calmar' | 'profit_factor' | 'return';
  maxIterations?: number;
}

interface OptimizationResult {
  id: string;
  status: string;
  progress: number;
  bestParameters: Record<string, any>;
  bestScore: number;
  optimizationHistory: Array<{
    parameters: Record<string, any>;
    score: number;
    performance: any;
    stability: number;
    rank: number;
  }>;
}

export function BacktestOptimization({ 
  open, 
  onOpenChange, 
  isLoading 
}: BacktestOptimizationProps) {
  const [config, setConfig] = useState<OptimizationConfig>({
    strategyId: '',
    symbol: 'Volatility 75 Index',
    timeframe: '1H',
    startDate: '',
    endDate: '',
    parameterRanges: {
      lookbackPeriod: { min: 10, max: 50, step: 5 },
      confluenceThreshold: { min: 0.5, max: 0.9, step: 0.1 },
      riskRewardRatio: { min: 1.0, max: 3.0, step: 0.5 }
    },
    optimizationMethod: 'grid',
    optimizationMetric: 'sharpe',
    maxIterations: 1000
  });

  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isOptimizing, setIsOptimizing] = useState(false);

  const [availableStrategies] = useState<Array<{
    id: string;
    name: string;
    type: string;
    description: string;
  }>>([
    { id: 'ict-1', name: 'ICT Strategy v1.0', type: 'ICT', description: 'Inner Circle Trader strategy with smart money concepts' },
    { id: 'smc-1', name: 'SMC Strategy v2.1', type: 'SMC', description: 'Smart Money Concepts strategy with order blocks and liquidity' },
    { id: 'confluence-1', name: 'Confluence Strategy v1.5', type: 'Confluence', description: 'Multi-timeframe confluence strategy' },
    { id: 'ml-adaptive-1', name: 'ML Adaptive Strategy v3.0', type: 'ML Adaptive', description: 'Machine learning adaptive strategy' },
    { id: 'fallback-1', name: 'Fallback Strategy v1.0', type: 'Fallback', description: 'Conservative fallback strategy' }
  ]);

  const [availableSymbols] = useState<string[]>([
    'Volatility 75 Index', 'Volatility 100 Index', 'Volatility 150 Index', 'Volatility 200 Index', 'Volatility 250 Index',
    'Volatility 300 Index', 'Volatility 350 Index', 'Volatility 400 Index', 'Volatility 450 Index', 'Volatility 500 Index',
    'Boom 500 Index', 'Boom 1000 Index', 'Crash 500 Index', 'Crash 1000 Index', 'Crash 2000 Index'
  ]);

  const [availableTimeframes] = useState<string[]>([
    '1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W', '1MN'
  ]);

  // Set default dates
  useEffect(() => {
    const today = new Date();
    const oneYearAgo = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    setConfig(prev => ({
      ...prev,
      startDate: oneYearAgo.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0]
    }));
  }, []);

  // Monitor optimization progress
  useEffect(() => {
    if (optimizationResult && optimizationResult.status === 'running') {
      const interval = setInterval(async () => {
        try {
          // In a real implementation, this would check the optimization status
          // For now, we'll simulate progress updates
          setOptimizationResult(prev => {
            if (!prev) return prev;
            const newProgress = Math.min(prev.progress + Math.random() * 10, 100);
            return {
              ...prev,
              progress: newProgress,
              status: newProgress >= 100 ? 'completed' : 'running'
            };
          });
        } catch (error) {
          console.error('Error checking optimization status:', error);
        }
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [optimizationResult]);

  const validateConfig = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!config.strategyId) {
      newErrors.strategyId = 'Please select a strategy';
    }

    if (!config.symbol) {
      newErrors.symbol = 'Please select a symbol';
    }

    if (!config.timeframe) {
      newErrors.timeframe = 'Please select a timeframe';
    }

    if (!config.startDate) {
      newErrors.startDate = 'Please select a start date';
    }

    if (!config.endDate) {
      newErrors.endDate = 'Please select an end date';
    }

    if (config.startDate && config.endDate && new Date(config.startDate) >= new Date(config.endDate)) {
      newErrors.endDate = 'End date must be after start date';
    }

    if (Object.keys(config.parameterRanges).length === 0) {
      newErrors.parameterRanges = 'Please define at least one parameter range';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStartOptimization = async () => {
    if (validateConfig()) {
      try {
        setIsOptimizing(true);
        setErrors({});
        
        const result = await backtestingService.optimizeParameters({
          strategyId: config.strategyId,
          symbol: config.symbol,
          timeframe: config.timeframe,
          startDate: config.startDate,
          endDate: config.endDate,
          parameterRanges: config.parameterRanges,
          optimizationMethod: config.optimizationMethod,
          optimizationMetric: config.optimizationMetric,
          maxIterations: config.maxIterations
        });

        setOptimizationResult(result);
      } catch (error) {
        setErrors({ general: 'Failed to start optimization' });
        console.error('Error starting optimization:', error);
      } finally {
        setIsOptimizing(false);
      }
    }
  };

  const handleStopOptimization = () => {
    // In a real implementation, this would stop the optimization
    setOptimizationResult(prev => prev ? { ...prev, status: 'cancelled' } : null);
  };

  const updateParameterRange = (paramName: string, field: 'min' | 'max' | 'step', value: number) => {
    setConfig(prev => ({
      ...prev,
      parameterRanges: {
        ...prev.parameterRanges,
        [paramName]: {
          ...prev.parameterRanges[paramName],
          [field]: value
        }
      }
    }));
  };

  const addParameterRange = () => {
    const paramName = `param${Object.keys(config.parameterRanges).length + 1}`;
    setConfig(prev => ({
      ...prev,
      parameterRanges: {
        ...prev.parameterRanges,
        [paramName]: { min: 0, max: 100, step: 1 }
      }
    }));
  };

  const removeParameterRange = (paramName: string) => {
    setConfig(prev => {
      const newRanges = { ...prev.parameterRanges };
      delete newRanges[paramName];
      return {
        ...prev,
        parameterRanges: newRanges
      };
    });
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };


  const getOptimizationMethodDescription = (method: string) => {
    const descriptions: Record<string, string> = {
      grid: 'Systematically tests all parameter combinations. Most thorough but slowest.',
      genetic: 'Uses evolutionary algorithms to find optimal parameters. Good balance of speed and quality.',
      bayesian: 'Uses Bayesian optimization to intelligently explore parameter space. Most efficient.',
      random: 'Randomly samples parameter combinations. Fastest but least thorough.'
    };
    return descriptions[method] || '';
  };

  const getOptimizationMetricDescription = (metric: string) => {
    const descriptions: Record<string, string> = {
      sharpe: 'Risk-adjusted return metric. Higher is better.',
      sortino: 'Downside risk-adjusted return. Focuses on negative volatility.',
      calmar: 'Return to maximum drawdown ratio. Good for risk management.',
      profit_factor: 'Gross profit divided by gross loss. Measures profitability.',
      return: 'Total return percentage. Simple but doesn\'t account for risk.'
    };
    return descriptions[metric] || '';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Parameter Optimization</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Error Alert */}
          {errors.general && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
          )}

          {/* Basic Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-4 w-4" />
                <span>Basic Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="strategy">Strategy *</Label>
                  <Select value={config.strategyId} onValueChange={(value) => setConfig(prev => ({ ...prev, strategyId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a strategy" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableStrategies.map((strategy) => (
                        <SelectItem key={strategy.id} value={strategy.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{strategy.name}</span>
                            <span className="text-sm text-muted-foreground">{strategy.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.strategyId && (
                    <p className="text-sm text-red-500">{errors.strategyId}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="symbol">Symbol *</Label>
                  <Select value={config.symbol} onValueChange={(value) => setConfig(prev => ({ ...prev, symbol: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a symbol" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSymbols.map((symbol) => (
                        <SelectItem key={symbol} value={symbol}>
                          {symbol}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.symbol && (
                    <p className="text-sm text-red-500">{errors.symbol}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeframe">Timeframe *</Label>
                  <Select value={config.timeframe} onValueChange={(value) => setConfig(prev => ({ ...prev, timeframe: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTimeframes.map((timeframe) => (
                        <SelectItem key={timeframe} value={timeframe}>
                          {timeframe}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.timeframe && (
                    <p className="text-sm text-red-500">{errors.timeframe}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={config.startDate}
                    onChange={(e) => setConfig(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                  {errors.startDate && (
                    <p className="text-sm text-red-500">{errors.startDate}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={config.endDate}
                    onChange={(e) => setConfig(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                  {errors.endDate && (
                    <p className="text-sm text-red-500">{errors.endDate}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Optimization Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-4 w-4" />
                <span>Optimization Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="optimizationMethod">Optimization Method</Label>
                  <Select 
                    value={config.optimizationMethod} 
                    onValueChange={(value: any) => setConfig(prev => ({ ...prev, optimizationMethod: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select optimization method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grid">Grid Search</SelectItem>
                      <SelectItem value="genetic">Genetic Algorithm</SelectItem>
                      <SelectItem value="bayesian">Bayesian Optimization</SelectItem>
                      <SelectItem value="random">Random Search</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    {getOptimizationMethodDescription(config.optimizationMethod)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="optimizationMetric">Optimization Metric</Label>
                  <Select 
                    value={config.optimizationMetric} 
                    onValueChange={(value: any) => setConfig(prev => ({ ...prev, optimizationMetric: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select optimization metric" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sharpe">Sharpe Ratio</SelectItem>
                      <SelectItem value="sortino">Sortino Ratio</SelectItem>
                      <SelectItem value="calmar">Calmar Ratio</SelectItem>
                      <SelectItem value="profit_factor">Profit Factor</SelectItem>
                      <SelectItem value="return">Total Return</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    {getOptimizationMetricDescription(config.optimizationMetric)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxIterations">Max Iterations</Label>
                <Input
                  id="maxIterations"
                  type="number"
                  value={config.maxIterations}
                  onChange={(e) => setConfig(prev => ({ ...prev, maxIterations: Number(e.target.value) }))}
                  placeholder="1000"
                  min="100"
                  max="10000"
                />
                <p className="text-sm text-muted-foreground">
                  Maximum number of parameter combinations to test. Higher values provide better results but take longer.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Parameter Ranges */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Parameter Ranges</span>
                </div>
                <Button variant="outline" size="sm" onClick={addParameterRange}>
                  Add Parameter
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(config.parameterRanges).map(([paramName, range]) => (
                <div key={paramName} className="space-y-3 p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <Label className="font-medium capitalize">
                      {paramName.replace(/([A-Z])/g, ' $1').trim()}
                    </Label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeParameterRange(paramName)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`${paramName}-min`}>Minimum</Label>
                      <Input
                        id={`${paramName}-min`}
                        type="number"
                        step={range.step || 1}
                        value={range.min}
                        onChange={(e) => updateParameterRange(paramName, 'min', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`${paramName}-max`}>Maximum</Label>
                      <Input
                        id={`${paramName}-max`}
                        type="number"
                        step={range.step || 1}
                        value={range.max}
                        onChange={(e) => updateParameterRange(paramName, 'max', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`${paramName}-step`}>Step Size</Label>
                      <Input
                        id={`${paramName}-step`}
                        type="number"
                        step="0.01"
                        value={range.step || 1}
                        onChange={(e) => updateParameterRange(paramName, 'step', Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {Object.keys(config.parameterRanges).length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No parameters defined. Add parameters to optimize.</p>
                </div>
              )}

              {errors.parameterRanges && (
                <p className="text-sm text-red-500">{errors.parameterRanges}</p>
              )}
            </CardContent>
          </Card>

          {/* Optimization Progress */}
          {optimizationResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <RefreshCw className={`h-4 w-4 ${optimizationResult.status === 'running' ? 'animate-spin' : ''}`} />
                  <span>Optimization Progress</span>
                  <Badge variant={optimizationResult.status === 'completed' ? 'default' : 'secondary'}>
                    {optimizationResult.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span>{optimizationResult.progress}%</span>
                  </div>
                  <Progress value={optimizationResult.progress} className="h-2" />
                </div>

                {optimizationResult.status === 'completed' && (
                  <div className="space-y-4">
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        Optimization completed! Best score: {formatNumber(optimizationResult.bestScore, 4)}
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                      <h4 className="font-medium">Best Parameters:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {Object.entries(optimizationResult.bestParameters).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between p-2 bg-muted rounded">
                            <span className="text-sm font-medium capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                            <span className="text-sm">
                              {typeof value === 'number' ? formatNumber(value, 2) : value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Info className="h-4 w-4" />
                <span>Optimization Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Strategy</p>
                  <p className="font-medium">
                    {availableStrategies.find(s => s.id === config.strategyId)?.name || 'Not selected'}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Symbol</p>
                  <p className="font-medium">{config.symbol}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Timeframe</p>
                  <p className="font-medium">{config.timeframe}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Method</p>
                  <p className="font-medium capitalize">{config.optimizationMethod}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Metric</p>
                  <p className="font-medium capitalize">{config.optimizationMetric.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Max Iterations</p>
                  <p className="font-medium">{formatNumber(config.maxIterations || 0)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Parameters</p>
                  <p className="font-medium">{Object.keys(config.parameterRanges).length}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Estimated Duration</p>
                  <p className="font-medium">
                    {config.optimizationMethod === 'grid' ? '10-30 minutes' :
                     config.optimizationMethod === 'genetic' ? '5-15 minutes' :
                     config.optimizationMethod === 'bayesian' ? '3-10 minutes' :
                     '2-5 minutes'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {optimizationResult?.status === 'running' ? (
            <Button variant="destructive" onClick={handleStopOptimization}>
              <Square className="h-4 w-4 mr-2" />
              Stop Optimization
            </Button>
          ) : (
            <Button 
              onClick={handleStartOptimization} 
              disabled={isLoading || Object.keys(errors).length > 0 || Object.keys(config.parameterRanges).length === 0}
              className="flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  <span>Starting...</span>
                </>
              ) : (
                <>
                  <Settings className="h-4 w-4" />
                  <span>Start Optimization</span>
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

