"use client";

import React from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBotStatus } from '@/hooks/useBotStatus';

export const TradingAccountCard: React.FC = () => {
  const { status: botStatus, isOffline } = useBotStatus();


  const isBotRunning = botStatus?.status === 'running';
  
  const safe = (botStatus && typeof botStatus === 'object' && botStatus !== null) ? {
    ...(botStatus as Record<string, unknown>),
  } : {
    account_balance: 0,
    account_equity: 0,
    open_positions: 0,
    daily_pnl: 0,
    mt5_connected: false
  };

  const mt5Connected = isBotRunning ? Boolean((safe as any).mt5_connected) : false;
  const balance = isBotRunning ? Number((safe as any).account_balance || 0) : 0;
  const equity = isBotRunning ? Number((safe as any).account_equity || 0) : 0;
  const openPositions = isBotRunning ? Number((safe as any).open_positions || 0) : 0;
  const dailyPnl = isBotRunning ? Number((safe as any).daily_pnl || 0) : 0;

  const shouldShowData = (value: any) => {
    return isBotRunning ? value : '--';
  };

  // Safe number formatting helper
  const formatNumber = (value: any, decimals: number = 2) => {
    if (!isBotRunning) return '--';
    if (value === null || value === undefined || value === '' || isNaN(Number(value))) return '--';
    const numValue = Number(value);
    if (!isFinite(numValue)) return '--';
    return numValue.toFixed(decimals);
  };

  return (
    <Card className="w-full rounded-xl shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className={`text-lg ${!isBotRunning ? 'text-muted-foreground' : ''}`}>Trading Account</CardTitle>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${!isBotRunning ? 'bg-red-500' : (mt5Connected ? 'bg-green-500' : 'bg-red-500')}`} />
            <span className="text-xs text-muted-foreground">
              {!isBotRunning ? 'Bot Offline' : (mt5Connected ? 'MT5 Connected' : 'MT5 Disconnected')}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="text-center">
            <div className="text-muted-foreground">Balance</div>
            <div className={`font-medium ${!isBotRunning ? 'text-muted-foreground' : ''}`}>
              {formatNumber(balance, 2)}
              {isBotRunning ? '$' : ''}
            </div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground">Equity</div>
            <div className={`font-medium ${!isBotRunning ? 'text-muted-foreground' : ''}`}>
              {formatNumber(equity, 2)}
              {isBotRunning ? '$' : ''}
            </div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground">Open Positions</div>
            <div className={`font-medium ${!isBotRunning ? 'text-muted-foreground' : ''}`}>
              {shouldShowData(openPositions)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground">Daily P&L</div>
            <div className={`font-medium ${!isBotRunning ? 'text-muted-foreground' : (dailyPnl >= 0 ? 'text-green-600' : 'text-red-600')}`}>
              {formatNumber(dailyPnl, 2)}
              {isBotRunning ? '$' : ''}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TradingAccountCard;


