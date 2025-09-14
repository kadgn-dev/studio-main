"use client";

import React from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppState } from '@/hooks/use-app-state';
import { useBotWebSocket } from '@/hooks/use-bot-websocket';

export const DebugDashboard: React.FC = () => {
  const { botStatus } = useBotWebSocket();
  const { state } = useAppState();
  const { analytics, trades, strategies, signals } = state;

  return (
    <div className="space-y-4 p-4">
      <h2 className="text-2xl font-bold">Dashboard Debug Info</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Bot Status</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs overflow-auto">
              {JSON.stringify(botStatus, null, 2)}
            </pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>App State</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p><strong>Analytics:</strong> {analytics ? 'Loaded' : 'Not loaded'}</p>
              <p><strong>Trades:</strong> {trades?.length || 0} items</p>
              <p><strong>Strategies:</strong> {strategies?.length || 0} items</p>
              <p><strong>Signals:</strong> {signals?.length || 0} items</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Component Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="p-2 border rounded">Card 1 - Should be visible</div>
              <div className="p-2 border rounded">Card 2 - Should be visible</div>
              <div className="p-2 border rounded">Card 3 - Should be visible</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Styling Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-green-600 font-bold">Green text</div>
              <div className="text-red-600 font-bold">Red text</div>
              <div className="text-blue-600 font-bold">Blue text</div>
              <div className="text-muted-foreground">Muted text</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
