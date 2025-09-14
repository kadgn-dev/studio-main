"use client"

import React, { useState } from 'react';

import { 
  Brain, 
  BarChart3, 
  Settings, 
  AlertTriangle,
  Info,
  Target,
  Calendar,
  TrendingUp,
  Clock,
  Shield
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';


import type { WalkForwardConfig } from '@/services/backtesting-service';

interface WalkForwardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRunWalkForward: (config: WalkForwardConfig) => void;
  isLoading: boolean;
}

export function WalkForwardDialog({ 
  open, 
  onOpenChange, 
  onRunWalkForward, 
  isLoading 
}: WalkForwardDialogProps) {
  const [config, setConfig] = useState<WalkForwardConfig>({
    strategyId: '',
    symbol: 'EURUSD',
    timeframe: '1H',
    startDate: '',
    endDate: '',
    inSamplePeriod: 90,
    outOfSamplePeriod: 30,
    stepSize: 30,
    optimizationMethod: 'grid',
    optimizationMetric: 'sharpe',
    parameterRanges: {
      lookbackPeriod: { min: 10, max: 50, step: 5 },
      confluenceThreshold: { min: 0.5, max: 0.9, step: 0.1 },
      riskRewardRatio: { min: 1.0, max: 3.0, step: 0.5 }
    },
    constraints: {}
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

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
    'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
    'EURGBP', 'EURJPY', 'GBPJPY', 'AUDJPY', 'CADJPY', 'CHFJPY', 'NZDJPY',
    'EURAUD', 'EURCAD', 'EURNZD', 'GBPAUD', 'GBPCAD', 'GBPNZD',
    'AUDCAD', 'AUDNZD', 'CADCHF', 'NZDCHF', 'AUDCHF', 'EURCHF'
  ]);

  const [availableTimeframes] = useState<string[]>([
    '1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W', '1MN'
  ]);

  // Set default dates
  React.useEffect(() => {
    const today = new Date();
    const twoYearsAgo = new Date(today);
    twoYearsAgo.setFullYear(today.getFullYear() - 2);
    
    setConfig(prev => ({
      ...prev,
      startDate: twoYearsAgo.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0]
    }));
  }, []);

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

    if (config.inSamplePeriod <= 0) {
      newErrors.inSamplePeriod = 'In-sample period must be greater than 0';
    }

    if (config.outOfSamplePeriod <= 0) {
      newErrors.outOfSamplePeriod = 'Out-of-sample period must be greater than 0';
    }

    if (config.stepSize <= 0) {
      newErrors.stepSize = 'Step size must be greater than 0';
    }

    const totalPeriod = config.inSamplePeriod + config.outOfSamplePeriod;
    const totalDays = config.startDate && config.endDate ? 
      Math.ceil((new Date(config.endDate).getTime() - new Date(config.startDate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
    
    if (totalDays > 0 && totalPeriod > totalDays) {
      newErrors.inSamplePeriod = 'In-sample + out-of-sample period cannot exceed total period';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRunWalkForward = () => {
    if (validateConfig()) {
      onRunWalkForward(config);
    }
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



  const calculateEstimatedPeriods = () => {
    if (!config.startDate || !config.endDate) return 0;
    
    const totalDays = Math.ceil((new Date(config.endDate).getTime() - new Date(config.startDate).getTime()) / (1000 * 60 * 60 * 24));
    return Math.floor(totalDays / config.stepSize);
  };

  const estimatedPeriods = calculateEstimatedPeriods();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>Walk Forward Analysis</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-4 w-4" />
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

          {/* Walk Forward Parameters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>Walk Forward Parameters</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="inSamplePeriod">In-Sample Period (Days) *</Label>
                  <div className="space-y-2">
                    <Input
                      id="inSamplePeriod"
                      type="number"
                      value={config.inSamplePeriod}
                      onChange={(e) => setConfig(prev => ({ ...prev, inSamplePeriod: Number(e.target.value) }))}
                      placeholder="90"
                    />
                    <div className="flex items-center space-x-2">
                      <Slider
                        value={[config.inSamplePeriod]}
                        onValueChange={([value]) => setConfig(prev => ({ ...prev, inSamplePeriod: value }))}
                        min={30}
                        max={365}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-sm text-muted-foreground w-12">
                        {config.inSamplePeriod}d
                      </span>
                    </div>
                  </div>
                  {errors.inSamplePeriod && (
                    <p className="text-sm text-red-500">{errors.inSamplePeriod}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="outOfSamplePeriod">Out-of-Sample Period (Days) *</Label>
                  <div className="space-y-2">
                    <Input
                      id="outOfSamplePeriod"
                      type="number"
                      value={config.outOfSamplePeriod}
                      onChange={(e) => setConfig(prev => ({ ...prev, outOfSamplePeriod: Number(e.target.value) }))}
                      placeholder="30"
                    />
                    <div className="flex items-center space-x-2">
                      <Slider
                        value={[config.outOfSamplePeriod]}
                        onValueChange={([value]) => setConfig(prev => ({ ...prev, outOfSamplePeriod: value }))}
                        min={7}
                        max={90}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-sm text-muted-foreground w-12">
                        {config.outOfSamplePeriod}d
                      </span>
                    </div>
                  </div>
                  {errors.outOfSamplePeriod && (
                    <p className="text-sm text-red-500">{errors.outOfSamplePeriod}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stepSize">Step Size (Days) *</Label>
                  <div className="space-y-2">
                    <Input
                      id="stepSize"
                      type="number"
                      value={config.stepSize}
                      onChange={(e) => setConfig(prev => ({ ...prev, stepSize: Number(e.target.value) }))}
                      placeholder="30"
                    />
                    <div className="flex items-center space-x-2">
                      <Slider
                        value={[config.stepSize]}
                        onValueChange={([value]) => setConfig(prev => ({ ...prev, stepSize: value }))}
                        min={1}
                        max={30}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-sm text-muted-foreground w-12">
                        {config.stepSize}d
                      </span>
                    </div>
                  </div>
                  {errors.stepSize && (
                    <p className="text-sm text-red-500">{errors.stepSize}</p>
                  )}
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Estimated Analysis Periods:</strong> {estimatedPeriods} periods will be analyzed. 
                  Each period will use {config.inSamplePeriod} days for optimization and {config.outOfSamplePeriod} days for testing.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Optimization Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-4 w-4" />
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
                </div>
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
            </CardContent>
          </Card>

          {/* Analysis Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Info className="h-4 w-4" />
                <span>Analysis Summary</span>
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
                  <p className="text-muted-foreground">Total Period</p>
                  <p className="font-medium">
                    {config.startDate && config.endDate ? 
                      `${Math.ceil((new Date(config.endDate).getTime() - new Date(config.startDate).getTime()) / (1000 * 60 * 60 * 24))} days` : 
                      'Not set'
                    }
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Analysis Periods</p>
                  <p className="font-medium">{estimatedPeriods}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Optimization Method</p>
                  <p className="font-medium capitalize">{config.optimizationMethod}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Optimization Metric</p>
                  <p className="font-medium capitalize">{config.optimizationMetric.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Parameters</p>
                  <p className="font-medium">{Object.keys(config.parameterRanges).length}</p>
                </div>
              </div>

              <Alert className="mt-4">
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  <strong>Estimated Duration:</strong> {estimatedPeriods < 10 ? '5-15 minutes' : 
                    estimatedPeriods < 50 ? '15-60 minutes' : 
                    '1-3 hours'} depending on the number of periods and optimization complexity.
                </AlertDescription>
              </Alert>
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
                    <strong>Benefits:</strong> Walk-forward analysis helps identify overfitting, 
                    tests strategy robustness, and provides realistic performance expectations.
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <Shield className="h-4 w-4 text-blue-500 mt-0.5" />
                  <p>
                    <strong>Best Practices:</strong> Use sufficient in-sample periods for reliable optimization, 
                    maintain realistic out-of-sample periods, and avoid excessive parameter ranges.
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <p>
                    <strong>Warnings:</strong> Results may vary significantly from backtests. 
                    Market conditions can change, and past performance doesn&apos;t guarantee future results.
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
            onClick={handleRunWalkForward} 
            disabled={isLoading || Object.keys(errors).length > 0}
            className="flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                <span>Starting Analysis...</span>
              </>
            ) : (
              <>
                <Brain className="h-4 w-4" />
                <span>Run Walk Forward Analysis</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

