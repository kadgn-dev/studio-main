"use client"

import React, { useState } from 'react';

import { 
  Zap, 
  BarChart3, 
  Settings, 
  AlertTriangle,
  Info,
  Target,
  Shield,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';


import type { MonteCarloConfig, BacktestResult } from '@/services/backtesting-service';

interface MonteCarloDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRunMonteCarlo: (config: MonteCarloConfig) => void;
  backtests: BacktestResult[];
  isLoading: boolean;
}

export function MonteCarloDialog({ 
  open, 
  onOpenChange, 
  onRunMonteCarlo, 
  backtests,
  isLoading 
}: MonteCarloDialogProps) {
  const [config, setConfig] = useState<MonteCarloConfig>({
    backtestId: '',
    iterations: 1000,
    confidenceLevel: 0.95,
    seed: undefined,
    parameters: {
      randomizeReturns: true,
      randomizeTrades: true,
      randomizeTiming: false,
      preserveCorrelation: true
    }
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateConfig = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!config.backtestId) {
      newErrors.backtestId = 'Please select a backtest';
    }

    if (config.iterations < 100) {
      newErrors.iterations = 'Minimum 100 iterations required';
    }

    if (config.iterations > 10000) {
      newErrors.iterations = 'Maximum 10,000 iterations allowed';
    }

    if (config.confidenceLevel < 0.5 || config.confidenceLevel > 0.99) {
      newErrors.confidenceLevel = 'Confidence level must be between 0.5 and 0.99';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRunMonteCarlo = () => {
    if (validateConfig()) {
      onRunMonteCarlo(config);
    }
  };

  const updateParameter = (key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      parameters: {
        ...prev.parameters,
        [key]: value
      }
    }));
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

  const getIterationRecommendations = (iterations: number) => {
    if (iterations < 500) {
      return { level: 'Low', color: 'text-yellow-600', description: 'Basic analysis, may have higher variance' };
    } else if (iterations < 2000) {
      return { level: 'Medium', color: 'text-blue-600', description: 'Good balance of accuracy and performance' };
    } else if (iterations < 5000) {
      return { level: 'High', color: 'text-green-600', description: 'High accuracy, recommended for production' };
    } else {
      return { level: 'Very High', color: 'text-purple-600', description: 'Maximum accuracy, may take longer to complete' };
    }
  };

  const recommendation = getIterationRecommendations(config.iterations);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span>Monte Carlo Simulation</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Backtest Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-4 w-4" />
                <span>Select Backtest</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="backtest">Base Backtest *</Label>
                <Select value={config.backtestId} onValueChange={(value) => setConfig(prev => ({ ...prev, backtestId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a completed backtest" />
                  </SelectTrigger>
                  <SelectContent>
                    {backtests.map((backtest) => (
                      <SelectItem key={backtest.id} value={backtest.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{backtest.config.strategyName}</span>
                          <span className="text-sm text-muted-foreground">
                            {backtest.config.symbol} • {backtest.config.timeframe} • 
                            Return: {formatPercentage(backtest.performance.totalReturn)} • 
                            Trades: {backtest.performance.totalTrades}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.backtestId && (
                  <p className="text-sm text-red-500">{errors.backtestId}</p>
                )}
              </div>

              {backtests.length === 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    No completed backtests available. Please run a backtest first before performing Monte Carlo analysis.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Simulation Parameters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>Simulation Parameters</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="iterations">Number of Iterations *</Label>
                <div className="space-y-2">
                  <Input
                    id="iterations"
                    type="number"
                    value={config.iterations}
                    onChange={(e) => setConfig(prev => ({ ...prev, iterations: Number(e.target.value) }))}
                    placeholder="1000"
                    min="100"
                    max="10000"
                  />
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[config.iterations]}
                      onValueChange={([value]) => setConfig(prev => ({ ...prev, iterations: value }))}
                      min={100}
                      max={10000}
                      step={100}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground w-16">
                      {formatNumber(config.iterations)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={recommendation.color}>
                      {recommendation.level} Accuracy
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {recommendation.description}
                    </span>
                  </div>
                </div>
                {errors.iterations && (
                  <p className="text-sm text-red-500">{errors.iterations}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confidenceLevel">Confidence Level *</Label>
                <div className="space-y-2">
                  <Input
                    id="confidenceLevel"
                    type="number"
                    step="0.01"
                    value={config.confidenceLevel}
                    onChange={(e) => setConfig(prev => ({ ...prev, confidenceLevel: Number(e.target.value) }))}
                    placeholder="0.95"
                    min="0.5"
                    max="0.99"
                  />
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[config.confidenceLevel * 100]}
                      onValueChange={([value]) => setConfig(prev => ({ ...prev, confidenceLevel: value / 100 }))}
                      min={50}
                      max={99}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground w-12">
                      {formatPercentage(config.confidenceLevel)}
                    </span>
                  </div>
                </div>
                {errors.confidenceLevel && (
                  <p className="text-sm text-red-500">{errors.confidenceLevel}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="seed">Random Seed (Optional)</Label>
                <Input
                  id="seed"
                  type="number"
                  value={config.seed || ''}
                  onChange={(e) => setConfig(prev => ({ 
                    ...prev, 
                    seed: e.target.value ? Number(e.target.value) : undefined 
                  }))}
                  placeholder="Leave empty for random seed"
                />
                <p className="text-sm text-muted-foreground">
                  Set a seed for reproducible results. Leave empty for random seed.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Randomization Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>Randomization Options</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="randomizeReturns">Randomize Returns</Label>
                    <p className="text-sm text-muted-foreground">
                      Randomly shuffle trade returns while preserving overall statistics
                    </p>
                  </div>
                  <Switch
                    id="randomizeReturns"
                    checked={config.parameters.randomizeReturns}
                    onCheckedChange={(checked) => updateParameter('randomizeReturns', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="randomizeTrades">Randomize Trade Sequence</Label>
                    <p className="text-sm text-muted-foreground">
                      Randomly reorder trades to test sequence dependency
                    </p>
                  </div>
                  <Switch
                    id="randomizeTrades"
                    checked={config.parameters.randomizeTrades}
                    onCheckedChange={(checked) => updateParameter('randomizeTrades', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="randomizeTiming">Randomize Trade Timing</Label>
                    <p className="text-sm text-muted-foreground">
                      Randomly adjust trade entry/exit times within market hours
                    </p>
                  </div>
                  <Switch
                    id="randomizeTiming"
                    checked={config.parameters.randomizeTiming}
                    onCheckedChange={(checked) => updateParameter('randomizeTiming', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="preserveCorrelation">Preserve Correlation</Label>
                    <p className="text-sm text-muted-foreground">
                      Maintain correlation between different metrics during randomization
                    </p>
                  </div>
                  <Switch
                    id="preserveCorrelation"
                    checked={config.parameters.preserveCorrelation}
                    onCheckedChange={(checked) => updateParameter('preserveCorrelation', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Expected Results */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Expected Results</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Simulation Iterations</p>
                    <p className="font-medium">{formatNumber(config.iterations)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Confidence Level</p>
                    <p className="font-medium">{formatPercentage(config.confidenceLevel)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Estimated Duration</p>
                    <p className="font-medium">
                      {config.iterations < 1000 ? '< 1 minute' : 
                       config.iterations < 5000 ? '1-5 minutes' : 
                       '5-15 minutes'}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Memory Usage</p>
                    <p className="font-medium">
                      {config.iterations < 1000 ? 'Low' : 
                       config.iterations < 5000 ? 'Medium' : 
                       'High'}
                    </p>
                  </div>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Monte Carlo simulation will generate {formatNumber(config.iterations)} different scenarios 
                    based on your backtest results. This helps assess the robustness and reliability of your strategy 
                    under various market conditions.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>

          {/* Risk Warnings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4" />
                <span>Important Considerations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex items-start space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-500 mt-0.5" />
                  <p>
                    <strong>Strengths:</strong> Monte Carlo analysis provides valuable insights into strategy robustness 
                    and helps identify potential risks that might not be apparent in a single backtest.
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <TrendingDown className="h-4 w-4 text-red-500 mt-0.5" />
                  <p>
                    <strong>Limitations:</strong> Results are based on historical data and may not accurately predict 
                    future performance. Market conditions can change significantly.
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <Shield className="h-4 w-4 text-blue-500 mt-0.5" />
                  <p>
                    <strong>Best Practices:</strong> Use multiple confidence levels, combine with other analysis methods, 
                    and regularly update your analysis as new data becomes available.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleRunMonteCarlo} 
            disabled={isLoading || Object.keys(errors).length > 0 || backtests.length === 0}
            className="flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                <span>Starting Simulation...</span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                <span>Run Monte Carlo Analysis</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

