"use client"

import React, { useState } from 'react';

import { 
  Settings, 
  Info,
  Zap,
  RefreshCw,
  Play
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { simulationService } from '@/services/simulation-service';

import type { SimulationConfig} from '@/services/simulation-service';

interface SimulationConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSimulationStarted: (simulationId: string) => void;
}

export function SimulationConfigDialog({ 
  open, 
  onOpenChange, 
  onSimulationStarted 
}: SimulationConfigProps) {
  const [config, setConfig] = useState<SimulationConfig>({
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
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartSimulation = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await simulationService.runSimulation(config);
      onSimulationStarted(result.id);
      onOpenChange(false);
    } catch (err) {
      setError('Failed to start simulation');
      console.error('Error starting simulation:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfigChange = (field: keyof SimulationConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const simulationTypes = [
    { value: 'backtest', label: 'Backtest', description: 'Historical data simulation' },
    { value: 'realtime', label: 'Real-time', description: 'Live market simulation' },
    { value: 'monte_carlo', label: 'Monte Carlo', description: 'Statistical analysis' }
  ];

  const timeframes = [
    { value: '1m', label: '1 Minute' },
    { value: '5m', label: '5 Minutes' },
    { value: '15m', label: '15 Minutes' },
    { value: '30m', label: '30 Minutes' },
    { value: '1h', label: '1 Hour' },
    { value: '4h', label: '4 Hours' },
    { value: '1d', label: '1 Day' }
  ];

  const symbols = [
    { value: 'EURUSD', label: 'EUR/USD' },
    { value: 'GBPUSD', label: 'GBP/USD' },
    { value: 'USDJPY', label: 'USD/JPY' },
    { value: 'USDCHF', label: 'USD/CHF' },
    { value: 'AUDUSD', label: 'AUD/USD' },
    { value: 'USDCAD', label: 'USD/CAD' }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Simulation Configuration
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Simulation Type */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Simulation Type</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {simulationTypes.map((type) => (
                  <div
                    key={type.value}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      config.simulationType === type.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleConfigChange('simulationType', type.value)}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="h-4 w-4" />
                      <span className="font-medium">{type.label}</span>
                    </div>
                    <p className="text-sm text-gray-600">{type.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Market Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Market Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="symbol">Symbol</Label>
                  <Select
                    value={config.symbol}
                    onValueChange={(value) => handleConfigChange('symbol', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {symbols.map((symbol) => (
                        <SelectItem key={symbol.value} value={symbol.value}>
                          {symbol.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="timeframe">Timeframe</Label>
                  <Select
                    value={config.timeframe}
                    onValueChange={(value) => handleConfigChange('timeframe', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeframes.map((timeframe) => (
                        <SelectItem key={timeframe.value} value={timeframe.value}>
                          {timeframe.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={new Date(config.startDate).toISOString().slice(0, 16)}
                    onChange={(e) => handleConfigChange('startDate', new Date(e.target.value).toISOString())}
                  />
                </div>

                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={new Date(config.endDate).toISOString().slice(0, 16)}
                    onChange={(e) => handleConfigChange('endDate', new Date(e.target.value).toISOString())}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Trading Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Trading Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="initialCapital">Initial Capital ($)</Label>
                  <Input
                    id="initialCapital"
                    type="number"
                    value={config.initialCapital}
                    onChange={(e) => handleConfigChange('initialCapital', parseFloat(e.target.value))}
                  />
                </div>

                <div>
                  <Label htmlFor="lotSize">Lot Size</Label>
                  <Input
                    id="lotSize"
                    type="number"
                    step="0.01"
                    value={config.lotSize}
                    onChange={(e) => handleConfigChange('lotSize', parseFloat(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxPositions">Max Positions</Label>
                  <Input
                    id="maxPositions"
                    type="number"
                    value={config.maxPositions}
                    onChange={(e) => handleConfigChange('maxPositions', parseInt(e.target.value))}
                  />
                </div>

                <div>
                  <Label htmlFor="riskPerTrade">Risk Per Trade (%)</Label>
                  <Input
                    id="riskPerTrade"
                    type="number"
                    step="0.01"
                    value={config.riskPerTrade * 100}
                    onChange={(e) => handleConfigChange('riskPerTrade', parseFloat(e.target.value) / 100)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="slippage">Slippage</Label>
                  <Input
                    id="slippage"
                    type="number"
                    step="0.0001"
                    value={config.slippage}
                    onChange={(e) => handleConfigChange('slippage', parseFloat(e.target.value))}
                  />
                </div>

                <div>
                  <Label htmlFor="commission">Commission</Label>
                  <Input
                    id="commission"
                    type="number"
                    step="0.0001"
                    value={config.commission}
                    onChange={(e) => handleConfigChange('commission', parseFloat(e.target.value))}
                  />
                </div>

                <div>
                  <Label htmlFor="spread">Spread</Label>
                  <Input
                    id="spread"
                    type="number"
                    step="0.0001"
                    value={config.spread}
                    onChange={(e) => handleConfigChange('spread', parseFloat(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monte Carlo Configuration */}
          {config.simulationType === 'monte_carlo' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Monte Carlo Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="iterations">Iterations</Label>
                    <Input
                      id="iterations"
                      type="number"
                      value={config.iterations || 1000}
                      onChange={(e) => handleConfigChange('iterations', parseInt(e.target.value))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="confidenceLevel">Confidence Level (%)</Label>
                    <Input
                      id="confidenceLevel"
                      type="number"
                      value={(config.confidenceLevel || 0.95) * 100}
                      onChange={(e) => handleConfigChange('confidenceLevel', parseFloat(e.target.value) / 100)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Strategy Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Strategy Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="strategyName">Strategy Name</Label>
                  <Input
                    id="strategyName"
                    value={config.strategyName}
                    onChange={(e) => handleConfigChange('strategyName', e.target.value)}
                  />
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-blue-900">ML Strategy Features</span>
                  </div>
                  <div className="text-sm text-blue-800">
                    This simulation uses the ML automation pipeline with:
                  </div>
                  <div className="mt-2 space-y-1">
                    <Badge variant="secondary" className="mr-1">Feature Engineering</Badge>
                    <Badge variant="secondary" className="mr-1">Model Inference</Badge>
                    <Badge variant="secondary" className="mr-1">Risk Management</Badge>
                    <Badge variant="secondary" className="mr-1">Performance Monitoring</Badge>
                  </div>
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
            onClick={handleStartSimulation} 
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {isLoading ? 'Starting...' : 'Start Simulation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
