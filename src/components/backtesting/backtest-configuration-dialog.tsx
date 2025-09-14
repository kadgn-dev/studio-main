"use client"

import React, { useState, useEffect } from 'react';

import { 
  DollarSign, 
  Target, 
  Settings, 
  Info,
  Shield
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { backtestingService } from '@/services/backtesting-service';

import type { BacktestConfig} from '@/services/backtesting-service';

interface BacktestConfigurationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRunBacktest: (config: BacktestConfig) => void;
  isLoading: boolean;
}

export function BacktestConfigurationDialog({ 
  open, 
  onOpenChange, 
  onRunBacktest, 
  isLoading 
}: BacktestConfigurationDialogProps) {
  const [config, setConfig] = useState<BacktestConfig>({
    strategyId: '',
    strategyName: '',
    symbol: 'EURUSD',
    timeframe: '1H',
    startDate: '',
    endDate: '',
    initialCapital: 10000,
    lotSize: 0.01,
    maxPositions: 1,
    riskPerTrade: 0.02,
    slippage: 0.0001,
    commission: 0.0001,
    spread: 0.0002,
    parameters: {},
    filters: {
      timeOfDay: { start: '00:00', end: '23:59' },
      daysOfWeek: [1, 2, 3, 4, 5],
      avoidNews: false,
      minVolatility: 0,
      maxVolatility: 1,
      minVolume: 0,
      maxDrawdown: 0.2
    }
  });

  const [availableStrategies, setAvailableStrategies] = useState<Array<{
    id: string;
    name: string;
    type: string;
    description: string;
  }>>([]);

  const [availableSymbols, setAvailableSymbols] = useState<Array<{ value: string; label: string; type: string }>>([]);

  const [availableTimeframes] = useState<string[]>([
    '1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W', '1MN'
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load available strategies and symbols on mount
  useEffect(() => {
    loadAvailableStrategies();
    loadAvailableSymbols();
  }, []);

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

  const loadAvailableStrategies = async () => {
    try {
      // In a real implementation, this would fetch from the strategy service
      const strategies = [
        { id: 'ict-1', name: 'ICT Strategy v1.0', type: 'ICT', description: 'Inner Circle Trader strategy with smart money concepts' },
        { id: 'smc-1', name: 'SMC Strategy v2.1', type: 'SMC', description: 'Smart Money Concepts strategy with order blocks and liquidity' },
        { id: 'confluence-1', name: 'Confluence Strategy v1.5', type: 'Confluence', description: 'Multi-timeframe confluence strategy' },
        { id: 'ml-adaptive-1', name: 'ML Adaptive Strategy v3.0', type: 'ML Adaptive', description: 'Machine learning adaptive strategy' },
        { id: 'fallback-1', name: 'Fallback Strategy v1.0', type: 'Fallback', description: 'Conservative fallback strategy' }
      ];
      setAvailableStrategies(strategies);
    } catch (error) {
      console.error('Failed to load strategies:', error);
    }
  };

  const loadAvailableSymbols = async () => {
    try {
      const symbols = await backtestingService.getAvailableSymbols();
      setAvailableSymbols(symbols);
    } catch (error) {
      console.error('Failed to load symbols:', error);
    }
  };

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

    if (config.initialCapital <= 0) {
      newErrors.initialCapital = 'Initial capital must be greater than 0';
    }

    if (config.lotSize <= 0) {
      newErrors.lotSize = 'Lot size must be greater than 0';
    }

    if (config.maxPositions <= 0) {
      newErrors.maxPositions = 'Max positions must be greater than 0';
    }

    if (config.riskPerTrade <= 0 || config.riskPerTrade > 1) {
      newErrors.riskPerTrade = 'Risk per trade must be between 0 and 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRunBacktest = () => {
    if (validateConfig()) {
      onRunBacktest(config);
    }
  };

  const handleStrategyChange = (strategyId: string) => {
    const strategy = availableStrategies.find(s => s.id === strategyId);
    if (strategy) {
      setConfig(prev => ({
        ...prev,
        strategyId,
        strategyName: strategy.name,
        parameters: getDefaultParameters(strategy.type)
      }));
    }
  };

  const getDefaultParameters = (strategyType: string): Record<string, any> => {
    const defaults: Record<string, Record<string, any>> = {
      'ICT': {
        lookbackPeriod: 20,
        confluenceThreshold: 0.7,
        riskRewardRatio: 2.0,
        maxTradesPerDay: 3
      },
      'SMC': {
        orderBlockSize: 10,
        liquidityThreshold: 0.8,
        breakOfStructure: true,
        changeOfCharacter: true
      },
      'Confluence': {
        timeframes: ['1H', '4H', '1D'],
        confluenceScore: 0.75,
        trendStrength: 0.6,
        momentumThreshold: 0.5
      },
      'ML Adaptive': {
        modelVersion: 'latest',
        confidenceThreshold: 0.8,
        retrainFrequency: 7,
        featureWindow: 50
      },
      'Fallback': {
        maxRisk: 0.01,
        stopLoss: 0.005,
        takeProfit: 0.01,
        maxDailyLoss: 0.02
      }
    };
    return defaults[strategyType] || {};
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

  const updateFilter = (key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Configure Backtest</span>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="strategy">Strategy *</Label>
                  <Select value={config.strategyId} onValueChange={handleStrategyChange}>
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
                        <SelectItem key={symbol.value} value={symbol.value}>
                          {symbol.label} ({symbol.type})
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

                <div className="space-y-2">
                  <Label htmlFor="initialCapital">Initial Capital *</Label>
                  <Input
                    id="initialCapital"
                    type="number"
                    value={config.initialCapital}
                    onChange={(e) => setConfig(prev => ({ ...prev, initialCapital: Number(e.target.value) }))}
                    placeholder="10000"
                  />
                  {errors.initialCapital && (
                    <p className="text-sm text-red-500">{errors.initialCapital}</p>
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

          {/* Trading Parameters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4" />
                <span>Trading Parameters</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lotSize">Lot Size *</Label>
                  <Input
                    id="lotSize"
                    type="number"
                    step="0.01"
                    value={config.lotSize}
                    onChange={(e) => setConfig(prev => ({ ...prev, lotSize: Number(e.target.value) }))}
                    placeholder="0.01"
                  />
                  {errors.lotSize && (
                    <p className="text-sm text-red-500">{errors.lotSize}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxPositions">Max Positions *</Label>
                  <Input
                    id="maxPositions"
                    type="number"
                    value={config.maxPositions}
                    onChange={(e) => setConfig(prev => ({ ...prev, maxPositions: Number(e.target.value) }))}
                    placeholder="1"
                  />
                  {errors.maxPositions && (
                    <p className="text-sm text-red-500">{errors.maxPositions}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="riskPerTrade">Risk Per Trade *</Label>
                  <div className="space-y-2">
                    <Input
                      id="riskPerTrade"
                      type="number"
                      step="0.01"
                      value={config.riskPerTrade}
                      onChange={(e) => setConfig(prev => ({ ...prev, riskPerTrade: Number(e.target.value) }))}
                      placeholder="0.02"
                    />
                    <div className="flex items-center space-x-2">
                      <Slider
                        value={[config.riskPerTrade * 100]}
                        onValueChange={([value]) => setConfig(prev => ({ ...prev, riskPerTrade: value / 100 }))}
                        max={10}
                        step={0.1}
                        className="flex-1"
                      />
                      <span className="text-sm text-muted-foreground w-12">
                        {formatPercentage(config.riskPerTrade)}
                      </span>
                    </div>
                  </div>
                  {errors.riskPerTrade && (
                    <p className="text-sm text-red-500">{errors.riskPerTrade}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="slippage">Slippage</Label>
                  <Input
                    id="slippage"
                    type="number"
                    step="0.0001"
                    value={config.slippage}
                    onChange={(e) => setConfig(prev => ({ ...prev, slippage: Number(e.target.value) }))}
                    placeholder="0.0001"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="commission">Commission</Label>
                  <Input
                    id="commission"
                    type="number"
                    step="0.0001"
                    value={config.commission}
                    onChange={(e) => setConfig(prev => ({ ...prev, commission: Number(e.target.value) }))}
                    placeholder="0.0001"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="spread">Spread</Label>
                  <Input
                    id="spread"
                    type="number"
                    step="0.0001"
                    value={config.spread}
                    onChange={(e) => setConfig(prev => ({ ...prev, spread: Number(e.target.value) }))}
                    placeholder="0.0002"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Strategy Parameters */}
          {config.strategyId && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-4 w-4" />
                  <span>Strategy Parameters</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(config.parameters).map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={key} className="capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </Label>
                    {typeof value === 'number' ? (
                      <div className="space-y-2">
                        <Input
                          id={key}
                          type="number"
                          step={key.includes('Threshold') || key.includes('Ratio') ? '0.01' : '1'}
                          value={value}
                          onChange={(e) => updateParameter(key, Number(e.target.value))}
                        />
                        <div className="flex items-center space-x-2">
                          <Slider
                            value={[value]}
                            onValueChange={([newValue]) => updateParameter(key, newValue)}
                            max={key.includes('Threshold') || key.includes('Ratio') ? 1 : 100}
                            step={key.includes('Threshold') || key.includes('Ratio') ? 0.01 : 1}
                            className="flex-1"
                          />
                          <span className="text-sm text-muted-foreground w-12">
                            {key.includes('Threshold') || key.includes('Ratio') ? 
                              formatPercentage(value) : 
                              formatNumber(value)
                            }
                          </span>
                        </div>
                      </div>
                    ) : (
                      <Input
                        id={key}
                        type="text"
                        value={String(value || '')}
                        onChange={(e) => updateParameter(key, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>Risk Filters</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Time of Day</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="time"
                      value={config.filters?.timeOfDay?.start || '00:00'}
                      onChange={(e) => updateFilter('timeOfDay', { 
                        ...config.filters?.timeOfDay, 
                        start: e.target.value 
                      })}
                    />
                    <span>to</span>
                    <Input
                      type="time"
                      value={config.filters?.timeOfDay?.end || '23:59'}
                      onChange={(e) => updateFilter('timeOfDay', { 
                        ...config.filters?.timeOfDay, 
                        end: e.target.value 
                      })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Days of Week</Label>
                  <div className="flex flex-wrap gap-2">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                      <Badge
                        key={day}
                        variant={config.filters?.daysOfWeek?.includes(index + 1) ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => {
                          const currentDays = config.filters?.daysOfWeek || [];
                          const newDays = currentDays.includes(index + 1)
                            ? currentDays.filter(d => d !== index + 1)
                            : [...currentDays, index + 1];
                          updateFilter('daysOfWeek', newDays);
                        }}
                      >
                        {day}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Volatility Range</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={config.filters?.minVolatility || 0}
                      onChange={(e) => updateFilter('minVolatility', Number(e.target.value))}
                      placeholder="Min"
                    />
                    <span>to</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={config.filters?.maxVolatility || 1}
                      onChange={(e) => updateFilter('maxVolatility', Number(e.target.value))}
                      placeholder="Max"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Max Drawdown</Label>
                  <div className="space-y-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={config.filters?.maxDrawdown || 0.2}
                      onChange={(e) => updateFilter('maxDrawdown', Number(e.target.value))}
                      placeholder="0.2"
                    />
                    <div className="flex items-center space-x-2">
                      <Slider
                        value={[(config.filters?.maxDrawdown || 0.2) * 100]}
                        onValueChange={([value]) => updateFilter('maxDrawdown', value / 100)}
                        max={50}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-sm text-muted-foreground w-12">
                        {formatPercentage(config.filters?.maxDrawdown || 0.2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="avoidNews"
                  checked={config.filters?.avoidNews || false}
                  onCheckedChange={(checked) => updateFilter('avoidNews', checked)}
                />
                <Label htmlFor="avoidNews">Avoid trading during news events</Label>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Info className="h-4 w-4" />
                <span>Backtest Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Strategy</p>
                  <p className="font-medium">{config.strategyName || 'Not selected'}</p>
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
                  <p className="text-muted-foreground">Period</p>
                  <p className="font-medium">
                    {config.startDate && config.endDate ? 
                      `${Math.ceil((new Date(config.endDate).getTime() - new Date(config.startDate).getTime()) / (1000 * 60 * 60 * 24))} days` : 
                      'Not set'
                    }
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Initial Capital</p>
                  <p className="font-medium">${formatNumber(config.initialCapital)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Risk Per Trade</p>
                  <p className="font-medium">{formatPercentage(config.riskPerTrade)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Max Positions</p>
                  <p className="font-medium">{config.maxPositions}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Lot Size</p>
                  <p className="font-medium">{config.lotSize}</p>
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
            onClick={handleRunBacktest} 
            disabled={isLoading || Object.keys(errors).length > 0}
            className="flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                <span>Starting...</span>
              </>
            ) : (
              <>
                <Target className="h-4 w-4" />
                <span>Run Backtest</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
