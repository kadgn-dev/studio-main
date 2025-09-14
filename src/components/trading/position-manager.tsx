"use client"

import React, { useState, useMemo } from 'react';

import { 
  Edit3, 
  X, 
  AlertTriangle,
  CheckCircle,
  Activity,
  Shield,
  Zap
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';


import type { Trade } from '@/types';

interface PositionManagerProps {
  trades: Trade[];
  onCloseTrade: (tradeId: string) => void;
  onModifyTrade: (tradeId: string, modifications: Record<string, unknown>) => void;
  onClosePartial: (tradeId: string, percentage: number) => void;
}

interface ModificationForm {
  stopLoss?: number;
  takeProfit?: number;
  trailingStop?: boolean;
  trailingDistance?: number;
}

export const PositionManager: React.FC<PositionManagerProps> = ({
  trades,
  onCloseTrade,
  onModifyTrade,
  onClosePartial
}) => {
  const [editingTrade, setEditingTrade] = useState<string | null>(null);
  const [modificationForm, setModificationForm] = useState<ModificationForm>({});
  const [partialClosePercentage, setPartialClosePercentage] = useState<number>(50);

  const openTrades = useMemo(() => {
    return trades.filter(trade => trade.status === 'Open');
  }, [trades]);

  const totalPnL = useMemo(() => {
    return openTrades.reduce((sum, trade) => sum + trade.pnl, 0);
  }, [openTrades]);

  const totalExposure = useMemo(() => {
    return openTrades.reduce((sum, trade) => sum + (trade.lotSize * trade.entryPrice * 100000), 0);
  }, [openTrades]);

  const getPnLColor = (pnl: number) => {
    if (pnl > 0) return 'text-green-600';
    if (pnl < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getDirectionBg = (direction: string) => {
    return direction === 'BUY' ? 'bg-green-100' : 'bg-red-100';
  };

  const getDirectionColor = (direction: string) => {
    return direction === 'BUY' ? 'text-green-800' : 'text-red-800';
  };

  const getDirectionIcon = (direction: string) => {
    return direction === 'BUY' ? '↗' : '↘';
  };

  const getPnLBadgeVariant = (pnl: number) => {
    if (pnl > 0) return 'default';
    if (pnl < 0) return 'destructive';
    return 'secondary';
  };

  const handleModifyTrade = (tradeId: string) => {
    if (modificationForm.stopLoss || modificationForm.takeProfit) {
      onModifyTrade(tradeId, modificationForm as Record<string, unknown>);
      setEditingTrade(null);
      setModificationForm({});
    }
  };

  const handlePartialClose = (tradeId: string) => {
    onClosePartial(tradeId, partialClosePercentage);
  };


  if (openTrades.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Position Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No Open Positions</p>
            <p className="text-sm">All trades are currently closed</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Position Manager
        </CardTitle>
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {openTrades.length}
            </div>
            <div className="text-sm text-muted-foreground">Open Positions</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${getPnLColor(totalPnL)}`}>
              ${totalPnL.toFixed(2)}
            </div>
            <div className="text-sm text-muted-foreground">Total P&L</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              ${totalExposure.toFixed(0)}
            </div>
            <div className="text-sm text-muted-foreground">Total Exposure</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {openTrades.map((trade) => (
          <Card key={trade.id} className="bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Badge className={`flex items-center gap-2 ${getDirectionBg(trade.direction)} ${getDirectionColor(trade.direction)} border-none`}>
                    {getDirectionIcon(trade.direction)}
                    {trade.direction}
                  </Badge>
                  <Badge variant="outline">{trade.symbol}</Badge>
                  <Badge variant="outline">{trade.lotSize} lots</Badge>
                </div>
                <Badge variant={getPnLBadgeVariant(trade.pnl)} className="text-lg px-3 py-1">
                  ${trade.pnl.toFixed(2)}
                </Badge>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Entry Price</div>
                  <div className="font-medium">{trade.entryPrice.toFixed(4)}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Stop Loss</div>
                  <div className="font-medium text-red-500">{trade.stopLoss.toFixed(4)}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Take Profit</div>
                  <div className="font-medium text-green-500">{trade.takeProfit.toFixed(4)}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Risk</div>
                  <div className="font-medium">
                    ${(Math.abs(trade.entryPrice - trade.stopLoss) * trade.lotSize * 100000).toFixed(2)}
                  </div>
                </div>
              </div>

              {editingTrade === trade.id ? (
                <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Edit3 className="h-4 w-4" />
                    <span className="font-medium">Modify Position</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`sl-${trade.id}`}>New Stop Loss</Label>
                      <Input
                        id={`sl-${trade.id}`}
                        type="number"
                        step="0.0001"
                        placeholder={trade.stopLoss.toFixed(4)}
                        value={modificationForm.stopLoss || ''}
                        onChange={(e) => setModificationForm(prev => ({
                          ...prev,
                          stopLoss: parseFloat(e.target.value) || undefined
                        }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`tp-${trade.id}`}>New Take Profit</Label>
                      <Input
                        id={`tp-${trade.id}`}
                        type="number"
                        step="0.0001"
                        placeholder={trade.takeProfit.toFixed(4)}
                        value={modificationForm.takeProfit || ''}
                        onChange={(e) => setModificationForm(prev => ({
                          ...prev,
                          takeProfit: parseFloat(e.target.value) || undefined
                        }))}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => handleModifyTrade(trade.id)}
                      disabled={!modificationForm.stopLoss && !modificationForm.takeProfit}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Apply Changes
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => {
                        setEditingTrade(null);
                        setModificationForm({});
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setEditingTrade(trade.id)}
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Modify
                  </Button>
                  
                  <div className="flex gap-1">
                    <Input
                      type="number"
                      min="1"
                      max="99"
                      value={partialClosePercentage}
                      onChange={(e) => setPartialClosePercentage(parseInt(e.target.value) || 50)}
                      className="w-16 h-8 text-center"
                    />
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handlePartialClose(trade.id)}
                    >
                      % Close
                    </Button>
                  </div>
                  
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => onCloseTrade(trade.id)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Close All
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {/* Emergency Controls */}
        <Card className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="font-medium text-red-900 dark:text-red-100">Emergency Controls</span>
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="destructive" 
                size="sm"
                onClick={() => {
                  if (confirm('Are you sure you want to close ALL positions? This action cannot be undone.')) {
                    openTrades.forEach(trade => onCloseTrade(trade.id));
                  }
                }}
              >
                <Zap className="h-4 w-4 mr-2" />
                Close All Positions
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  if (confirm('Set stop loss to breakeven for all positions?')) {
                    openTrades.forEach(trade => {
                      onModifyTrade(trade.id, { stopLoss: trade.entryPrice });
                    });
                  }
                }}
              >
                <Shield className="h-4 w-4 mr-2" />
                Breakeven All
              </Button>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
};
