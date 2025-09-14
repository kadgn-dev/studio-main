"use client";

import React from 'react';

import { 
  RefreshCw, 
  DollarSign, 
  Target
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePnLData } from '@/hooks/usePnLData';

export const PnLWidget: React.FC = () => {
  const { 
    status, 
    isOffline, 
    isConnecting, 
    hasError, 
    lastUpdated, 
    error, 
    retryCount, 
    nextRetryIn, 
    forceRefresh 
  } = usePnLData();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  if (isOffline || hasError) {
    return (
      <Card className="w-full border-destructive/50 bg-destructive/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-destructive" />
              <CardTitle className="text-lg text-destructive">P&L Summary</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={forceRefresh}
              disabled={isConnecting}
              title="Refresh P&L Data"
            >
              <RefreshCw className={`h-4 w-4 ${isConnecting ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-center py-4">
            <div className="text-destructive font-medium mb-2">Offline</div>
            <p className="text-sm text-muted-foreground">
              Unable to fetch P&L data
            </p>
            {error && (
              <p className="text-xs text-muted-foreground mt-2">
                {error}
              </p>
            )}
            {retryCount > 0 && (
              <div className="text-xs text-muted-foreground mt-2">
                Retry {retryCount}/3
                {nextRetryIn && ` • Next retry in ${nextRetryIn}s`}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const pnlData = status as unknown as Record<string, unknown>; // Type assertion for the PnL data

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-green-500" />
            <CardTitle className="text-lg">P&L Summary</CardTitle>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={forceRefresh}
            disabled={isConnecting}
            title="Refresh P&L Data"
          >
            <RefreshCw className={`h-4 w-4 ${isConnecting ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total P&L */}
        <div className="text-center">
          <div className={`text-3xl font-bold ${Number(pnlData?.totalPnL || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(Number(pnlData?.totalPnL || 0))}
          </div>
          <div className="text-sm text-muted-foreground">Total P&L</div>
        </div>

        {/* Period P&L */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className={`text-lg font-semibold ${Number(pnlData?.dailyPnL || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(Number(pnlData?.dailyPnL || 0))}
            </div>
            <div className="text-xs text-muted-foreground">Daily</div>
          </div>
          <div>
            <div className={`text-lg font-semibold ${Number(pnlData?.weeklyPnL || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(Number(pnlData?.weeklyPnL || 0))}
            </div>
            <div className="text-xs text-muted-foreground">Weekly</div>
          </div>
          <div>
            <div className={`text-lg font-semibold ${Number(pnlData?.monthlyPnL || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(Number(pnlData?.monthlyPnL || 0))}
            </div>
            <div className="text-xs text-muted-foreground">Monthly</div>
          </div>
        </div>

        {/* Trading Stats */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Total Trades:</span>
            <span className="font-medium">{Number(pnlData?.totalTrades || 0)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Win Rate:</span>
            <span className="font-medium">{Number(pnlData?.winRate || 0).toFixed(2)}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Profit Factor:</span>
            <span className="font-medium">{Number(pnlData?.profitFactor || 0).toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Max Drawdown:</span>
            <span className="font-medium">{formatCurrency(Number(pnlData?.maxDrawdown || 0))}</span>
          </div>
        </div>

        {/* Profit Factor */}
        <div className="flex items-center justify-between p-2 bg-muted rounded-md">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Profit Factor:</span>
          </div>
          <Badge variant={pnlData?.profitFactor && pnlData.profitFactor > 1 ? "default" : "destructive"}>
            {pnlData?.profitFactor ? pnlData.profitFactor.toFixed(2) : '0.00'}
          </Badge>
        </div>

        {/* Last Updated */}
        <div className="text-center text-xs text-muted-foreground">
          {lastUpdated ? (
            <>Last updated: {new Date(lastUpdated).toLocaleTimeString()}</>
          ) : (
            'No recent updates'
          )}
        </div>
      </CardContent>
    </Card>
  );
};
