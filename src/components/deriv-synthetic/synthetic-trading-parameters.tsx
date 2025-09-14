"use client"

import React, { useState, useEffect } from 'react';

import { 
  Save, 
  RefreshCw, 
  Target, 
  DollarSign,
  Zap,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { derivSyntheticService } from '@/services/deriv-synthetic-service';

import type { 
  SyntheticTradingParameters, 
  DerivSyntheticInstrument
} from '@/services/deriv-synthetic-service';

interface SyntheticTradingParametersProps {
  symbol: string;
  instruments: DerivSyntheticInstrument[];
  isLoading: boolean;
}

export function SyntheticTradingParametersComponent({ 
  symbol, 
  instruments, 
  isLoading 
}: SyntheticTradingParametersProps) {
  const [parameters, setParameters] = useState<SyntheticTradingParameters>({
    symbol: symbol,
    lotSize: 0.01,
    leverage: 100,
    stopLoss: 0,
    takeProfit: 0,
    trailingStop: false,
    trailingStopDistance: 0,
    maxRisk: 2.0,
    riskRewardRatio: 2.0
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const selectedInstrument = instruments.find(i => i.symbol === symbol);

  useEffect(() => {
    if (selectedInstrument) {
      setParameters(prev => ({
        ...prev,
        symbol: symbol,
        lotSize: Math.max(prev.lotSize, selectedInstrument.specifications.minLotSize),
        leverage: Math.min(prev.leverage, selectedInstrument.specifications.leverage)
      }));
    }
  }, [symbol, selectedInstrument]);

  const handleParameterChange = (field: keyof SyntheticTradingParameters, value: any) => {
    setParameters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    if (!selectedInstrument) return;

    setIsSaving(true);
    setSaveStatus('idle');

    try {
      // Validate parameters
      if (parameters.lotSize < selectedInstrument.specifications.minLotSize) {
        throw new Error(`Lot size must be at least ${selectedInstrument.specifications.minLotSize}`);
      }
      if (parameters.lotSize > selectedInstrument.specifications.maxLotSize) {
        throw new Error(`Lot size must not exceed ${selectedInstrument.specifications.maxLotSize}`);
      }
      if (parameters.leverage > selectedInstrument.specifications.leverage) {
        throw new Error(`Leverage must not exceed ${selectedInstrument.specifications.leverage}:1`);
      }

      const success = await derivSyntheticService.updateTradingParameters(parameters);
      
      if (success) {
        setSaveStatus('success');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('error');
      }
    } catch (error) {
      console.error('Error saving trading parameters:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const calculatePositionSize = () => {
    if (!selectedInstrument) return 0;
    return parameters.lotSize * selectedInstrument.specifications.leverage;
  };

  const calculateMarginRequired = () => {
    if (!selectedInstrument) return 0;
    return parameters.lotSize * 100000; // Assuming $100,000 per lot
  };

  const calculateRiskAmount = () => {
    return (parameters.maxRisk / 100) * 10000; // Assuming $10,000 account
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getInstrumentTypeIcon = (type: string) => {
    switch (type) {
      case 'volatility':
        return <Zap className="h-4 w-4 text-purple-600" />;
      case 'boom':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'crash':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading || !selectedInstrument) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Trading Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading trading parameters...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Trading Parameters</h2>
          <p className="text-muted-foreground">
            Configure CFD trading parameters for {symbol}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className={saveStatus === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : saveStatus === 'success' ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Saved
              </>
            ) : saveStatus === 'error' ? (
              <>
                <AlertTriangle className="h-4 w-4 mr-2" />
                Error
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Parameters
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Instrument Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {getInstrumentTypeIcon(selectedInstrument.type)}
            <span>Instrument: {selectedInstrument.symbol}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Type</p>
              <p className="font-medium capitalize">{selectedInstrument.type}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Volatility</p>
              <p className="font-medium">{formatNumber(selectedInstrument.volatility.current)}%</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Spread</p>
              <p className="font-medium">{formatNumber(selectedInstrument.specifications.spread)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trading Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Position Sizing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Position Sizing</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="lotSize">Lot Size</Label>
              <div className="space-y-2">
                <Input
                  id="lotSize"
                  type="number"
                  step={selectedInstrument.specifications.lotStep}
                  min={selectedInstrument.specifications.minLotSize}
                  max={selectedInstrument.specifications.maxLotSize}
                  value={parameters.lotSize}
                  onChange={(e) => handleParameterChange('lotSize', parseFloat(e.target.value))}
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Min: {formatNumber(selectedInstrument.specifications.minLotSize)}</span>
                  <span>Max: {formatNumber(selectedInstrument.specifications.maxLotSize)}</span>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="leverage">Leverage</Label>
              <div className="space-y-2">
                <Slider
                  value={[parameters.leverage]}
                  onValueChange={(value) => handleParameterChange('leverage', value[0])}
                  max={selectedInstrument.specifications.leverage}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1:1</span>
                  <span className="font-medium">{parameters.leverage}:1</span>
                  <span>{selectedInstrument.specifications.leverage}:1</span>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="maxRisk">Max Risk per Trade (%)</Label>
              <div className="space-y-2">
                <Slider
                  value={[parameters.maxRisk]}
                  onValueChange={(value) => handleParameterChange('maxRisk', value[0])}
                  max={10}
                  min={0.1}
                  step={0.1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>0.1%</span>
                  <span className="font-medium">{formatNumber(parameters.maxRisk)}%</span>
                  <span>10%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Risk Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="stopLoss">Stop Loss (points)</Label>
              <Input
                id="stopLoss"
                type="number"
                step="0.1"
                min="0"
                value={parameters.stopLoss}
                onChange={(e) => handleParameterChange('stopLoss', parseFloat(e.target.value))}
                placeholder="0.0"
              />
            </div>

            <div>
              <Label htmlFor="takeProfit">Take Profit (points)</Label>
              <Input
                id="takeProfit"
                type="number"
                step="0.1"
                min="0"
                value={parameters.takeProfit}
                onChange={(e) => handleParameterChange('takeProfit', parseFloat(e.target.value))}
                placeholder="0.0"
              />
            </div>

            <div>
              <Label htmlFor="riskRewardRatio">Risk/Reward Ratio</Label>
              <div className="space-y-2">
                <Slider
                  value={[parameters.riskRewardRatio]}
                  onValueChange={(value) => handleParameterChange('riskRewardRatio', value[0])}
                  max={5}
                  min={0.5}
                  step={0.1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>0.5:1</span>
                  <span className="font-medium">{formatNumber(parameters.riskRewardRatio)}:1</span>
                  <span>5:1</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="trailingStop"
                checked={parameters.trailingStop}
                onCheckedChange={(checked) => handleParameterChange('trailingStop', checked)}
              />
              <Label htmlFor="trailingStop">Enable Trailing Stop</Label>
            </div>

            {parameters.trailingStop && (
              <div>
                <Label htmlFor="trailingStopDistance">Trailing Stop Distance (points)</Label>
                <Input
                  id="trailingStopDistance"
                  type="number"
                  step="0.1"
                  min="0"
                  value={parameters.trailingStopDistance}
                  onChange={(e) => handleParameterChange('trailingStopDistance', parseFloat(e.target.value))}
                  placeholder="0.0"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Calculations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5" />
            <span>Position Calculations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Position Size</p>
              <p className="text-2xl font-bold">
                {formatNumber(calculatePositionSize())}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Margin Required</p>
              <p className="text-2xl font-bold">
                {formatCurrency(calculateMarginRequired())}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Risk Amount</p>
              <p className="text-2xl font-bold">
                {formatCurrency(calculateRiskAmount())}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Risk/Reward</p>
              <p className="text-2xl font-bold">
                {formatNumber(parameters.riskRewardRatio)}:1
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Status */}
      {saveStatus === 'success' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-green-800 font-medium">Trading parameters saved successfully!</span>
          </div>
        </div>
      )}

      {saveStatus === 'error' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span className="text-red-800 font-medium">Failed to save trading parameters. Please try again.</span>
          </div>
        </div>
      )}
    </div>
  );
}
