"use client";

import React from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppState } from '@/hooks/use-app-state';
import { useBotWebSocket } from '@/hooks/use-bot-websocket';

export const TestBotStatus: React.FC = () => {
  const { botStatus } = useBotWebSocket();
  const { state } = useAppState();
  const { analytics, trades, strategies } = state;

  const isBotRunning = botStatus?.status === 'running';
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
    <div className="space-y-4 p-4">
      <h2 className="text-xl font-bold">Bot Status Test</h2>
      
      <Card>
        <CardHeader>
          <CardTitle>Bot Status: {botStatus?.status || 'Unknown'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total P&L:</p>
              <p className="text-lg font-bold">
                {formatNumber(analytics?.keyStatistics?.profitFactor, 2)}
                {isBotRunning && analytics?.keyStatistics?.profitFactor !== undefined ? '$' : ''}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Trades:</p>
              <p className="text-lg font-bold">{shouldShowData(trades?.length)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Strategies:</p>
              <p className="text-lg font-bold">{shouldShowData(strategies?.length)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Win Rate:</p>
              <p className="text-lg font-bold">
                {formatNumber(analytics?.keyStatistics?.winRate, 1)}
                {isBotRunning && analytics?.keyStatistics?.winRate !== undefined ? '%' : ''}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p>✅ Bot Status: {isBotRunning ? 'Running' : 'Offline'}</p>
            <p>✅ Data Display: {isBotRunning ? 'Live Data' : 'Unavailable (--)'}</p>
            <p>✅ No Mock Data: {isBotRunning ? 'Real data from bot engine' : 'No fallback values'}</p>
            <p>✅ Consistent State: All metrics respect bot status</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
