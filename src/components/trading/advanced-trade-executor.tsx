"use client"

import React, { useState, useMemo } from 'react';

import { 
  Play, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Calculator,
  Zap,
  Shield
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppState } from '@/hooks/use-app-state';

import type { Signal } from '@/types';

interface AdvancedTradeExecutorProps {
  signals: Signal[];
  onExecuteTrade: (tradeData: Record<string, unknown>) => void;
  onCloseTrade: (tradeId: string) => void;
  onModifyTrade: (tradeId: string, modifications: Record<string, unknown>) => void;
}

interface TradeFormData {
  symbol: string;
  direction: 'BUY' | 'SELL';
  lotSize: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
  riskAmount: number;
  riskPercentage: number;
}

export const AdvancedTradeExecutor: React.FC<AdvancedTradeExecutorProps> = ({
  signals,
  onExecuteTrade
}) => {
  const { state } = useAppState();
  const [activeTab, setActiveTab] = useState<'manual' | 'signal' | 'quick'>('manual');
  
  const [tradeForm, setTradeForm] = useState<TradeFormData>({
    symbol: 'V100',
    direction: 'BUY',
    lotSize: 0.1,
    entryPrice: 0,
    stopLoss: 0,
    takeProfit1: 0,
    takeProfit2: 0,
    takeProfit3: 0,
    riskAmount: 0,
    riskPercentage: 1
  });

  const availableSymbols = useMemo(() => {
    return state.strategies.flatMap(s => s.symbols);
  }, [state.strategies]);

  const latestSignal = useMemo(() => {
    return signals.find(s => s.symbol === tradeForm.symbol && s.status === 'PENDING REVIEW');
  }, [signals, tradeForm.symbol]);


  const calculateRisk = () => {
    const { entryPrice, stopLoss, lotSize } = tradeForm;
    if (entryPrice && stopLoss && lotSize) {
      const riskAmount = Math.abs(entryPrice - stopLoss) * lotSize;
      setTradeForm(prev => ({ ...prev, riskAmount }));
    }
  };

  const handleFormChange = (field: keyof TradeFormData, value: string | number | boolean) => {
    setTradeForm(prev => ({ ...prev, [field]: value }));
    
    // Auto-calculate risk when relevant fields change
    if (['entryPrice', 'stopLoss', 'lotSize'].includes(field)) {
      setTimeout(calculateRisk, 100);
    }
  };

  const loadSignalData = () => {
    if (!latestSignal) return;
    
    setTradeForm(prev => ({
      ...prev,
      direction: latestSignal.direction as 'BUY' | 'SELL',
      entryPrice: latestSignal.entryPrice,
      stopLoss: latestSignal.stopLoss,
      takeProfit1: latestSignal.tp1,
      takeProfit2: latestSignal.tp2,
      takeProfit3: latestSignal.tp3
    }));
    
    calculateRisk();
  };

  const executeTrade = () => {
    const tradeData = {
      ...tradeForm,
      timestamp: new Date().toISOString(),
      status: 'EXECUTING'
    };
    
    onExecuteTrade(tradeData);
  };

  const getRiskColor = (percentage: number) => {
    if (percentage <= 1) return 'text-green-500';
    if (percentage <= 2) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getRiskBadgeVariant = (percentage: number) => {
    if (percentage <= 1) return 'default';
    if (percentage <= 2) return 'secondary';
    return 'destructive';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Advanced Trade Executor
        </CardTitle>
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'manual' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('manual')}
          >
            Manual Trade
          </Button>
          <Button
            variant={activeTab === 'signal' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('signal')}
          >
            From Signal
          </Button>
          <Button
            variant={activeTab === 'quick' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('quick')}
          >
            Quick Trade
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Symbol and Direction Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="symbol">Symbol</Label>
            <Select value={tradeForm.symbol} onValueChange={(value) => handleFormChange('symbol', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select Symbol" />
              </SelectTrigger>
              <SelectContent>
                {availableSymbols.map(symbol => (
                  <SelectItem key={symbol} value={symbol}>{symbol}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="direction">Direction</Label>
            <Select value={tradeForm.direction} onValueChange={(value) => handleFormChange('direction', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BUY">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    BUY
                  </div>
                </SelectItem>
                <SelectItem value="SELL">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-4 w-4 text-red-500" />
                    SELL
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Signal Integration */}
        {activeTab === 'signal' && latestSignal && (
          <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">
                    Latest Signal Available
                  </h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {latestSignal.type} • {latestSignal.confidence}% confidence • R/R: {latestSignal.riskRewardRatio}:1 • {tradeForm.symbol}
                  </p>
                </div>
                <Button size="sm" onClick={loadSignalData}>
                  Load Signal Data
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Trade Parameters */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="lotSize">Lot Size</Label>
            <Input
              id="lotSize"
              type="number"
              step="0.01"
              value={tradeForm.lotSize}
              onChange={(e) => handleFormChange('lotSize', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="entryPrice">Entry Price</Label>
            <Input
              id="entryPrice"
              type="number"
              step="0.0001"
              value={tradeForm.entryPrice}
              onChange={(e) => handleFormChange('entryPrice', parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        {/* Risk Management */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <Label className="text-base font-medium">Risk Management</Label>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stopLoss">Stop Loss</Label>
              <Input
                id="stopLoss"
                type="number"
                step="0.0001"
                value={tradeForm.stopLoss}
                onChange={(e) => handleFormChange('stopLoss', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="takeProfit1">Take Profit 1</Label>
              <Input
                id="takeProfit1"
                type="number"
                step="0.0001"
                value={tradeForm.takeProfit1}
                onChange={(e) => handleFormChange('takeProfit1', parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="takeProfit2">Take Profit 2</Label>
              <Input
                id="takeProfit2"
                type="number"
                step="0.0001"
                value={tradeForm.takeProfit2}
                onChange={(e) => handleFormChange('takeProfit2', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="takeProfit3">Take Profit 3</Label>
              <Input
                id="takeProfit3"
                type="number"
                step="0.0001"
                value={tradeForm.takeProfit3}
                onChange={(e) => handleFormChange('takeProfit3', parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        {/* Risk Analysis */}
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Calculator className="h-4 w-4" />
              <Label className="text-base font-medium">Risk Analysis</Label>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className={`text-2xl font-bold ${getRiskColor(tradeForm.riskPercentage)}`}>
                  ${tradeForm.riskAmount.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">Risk Amount</div>
              </div>
              <div className="text-center">
                <Badge variant={getRiskBadgeVariant(tradeForm.riskPercentage)} className="text-lg px-3 py-1">
                  {tradeForm.riskPercentage.toFixed(2)}%
                </Badge>
                <div className="text-sm text-muted-foreground mt-1">Risk Percentage</div>
              </div>
            </div>

            {tradeForm.riskPercentage > 2 && (
              <div className="mt-3 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">High Risk Warning</span>
                </div>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  Risk exceeds 2% of account balance. Consider reducing position size.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            onClick={executeTrade}
            className="flex-1"
            disabled={!tradeForm.entryPrice || !tradeForm.stopLoss || tradeForm.riskPercentage > 5}
          >
            <Play className="h-4 w-4 mr-2" />
            Execute Trade
          </Button>
          <Button variant="outline" onClick={calculateRisk}>
            <Calculator className="h-4 w-4 mr-2" />
            Recalculate
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
