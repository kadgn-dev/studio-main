"use client"

import React, { useState, useCallback } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Play,
  Pause,
  Square,
  Zap,
  DollarSign,
  Activity,
  BarChart3,
  Settings
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';

interface MobileTradingInterfaceProps {
  className?: string;
}

export const MobileTradingInterface: React.FC<MobileTradingInterfaceProps> = ({ className }) => {
  const { state } = useAppState();
  const { getMobileSpacing, getMobilePadding } = useMobileResponsive();
  const [activeTab, setActiveTab] = useState<'signals' | 'positions' | 'controls' | 'history'>('signals');

  const { trades, signals, accountStatus, engineStatus } = state;

  const handleTradeAction = useCallback((action: string, tradeId?: string) => {
    console.log(`Mobile trade action: ${action}`, tradeId);
    
    // Implement mobile-specific trade actions
    switch (action) {
      case 'start':
        // Start trading engine
        console.log('Starting trading engine from mobile');
        break;
      case 'pause':
        // Pause trading engine
        console.log('Pausing trading engine from mobile');
        break;
      case 'emergency':
        // Emergency stop
        console.log('Emergency stop triggered from mobile');
        break;
      case 'close':
        if (tradeId) {
          // Close specific trade
          console.log(`Closing trade ${tradeId} from mobile`);
        }
        break;
      case 'details':
        if (tradeId) {
          // Show trade details
          console.log(`Showing details for trade ${tradeId} from mobile`);
        }
        break;
      default:
        console.log(`Unknown mobile trade action: ${action}`);
    }
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'paused': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'stopped': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const renderQuickActions = () => (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className="h-12 flex flex-col items-center gap-1"
            onClick={() => handleTradeAction('start')}
          >
            <Play className="h-4 w-4" />
            <span className="text-xs">Start</span>
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="h-12 flex flex-col items-center gap-1"
            onClick={() => handleTradeAction('pause')}
          >
            <Pause className="h-4 w-4" />
            <span className="text-xs">Pause</span>
          </Button>
        </div>
        <Button 
          variant="destructive" 
          size="sm"
          className="w-full h-10 flex items-center gap-2"
          onClick={() => handleTradeAction('emergency')}
        >
          <Square className="h-4 w-4" />
          Emergency Stop
        </Button>
      </CardContent>
    </Card>
  );

  const renderAccountSummary = () => (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Account
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold">{accountStatus.balance.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Balance</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{accountStatus.equity.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Equity</p>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Engine Status</span>
            <Badge className={getStatusColor(engineStatus)}>
              {engineStatus}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderSignals = () => (
    <div className="space-y-3">
      {signals.slice(0, 5).map((signal) => (
        <Card key={signal.id} className="p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {signal.direction === 'BUY' ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              <span className="font-medium">{signal.symbol}</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {signal.confidence}%
            </Badge>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">{signal.type}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="h-7 px-2">
                <Target className="h-3 w-3 mr-1" />
                Trade
              </Button>
              <Button size="sm" variant="ghost" className="h-7 px-2">
                <Settings className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );

  const renderPositions = () => (
    <div className="space-y-3">
      {trades.slice(0, 5).map((trade) => (
        <Card key={trade.id} className="p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {trade.direction === 'LONG' ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              <span className="font-medium">{trade.symbol}</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {trade.status}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-muted-foreground">Size</p>
              <p className="font-medium">{trade.lotSize} lots</p>
            </div>
            <div>
              <p className="text-muted-foreground">P&L</p>
              <p className={`font-medium ${getPnLColor(trade.pnl)}`}>
                ${trade.pnl.toFixed(2)}
              </p>
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant="outline" className="flex-1 h-7">
              Close
            </Button>
            <Button size="sm" variant="ghost" className="h-7 px-2">
              <Settings className="h-3 w-3" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );

  const renderControls = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Trading Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" className="h-10">
              <Play className="h-4 w-4 mr-2" />
              Start Trading
            </Button>
            <Button variant="outline" size="sm" className="h-10">
              <Pause className="h-4 w-4 mr-2" />
              Pause Trading
            </Button>
          </div>
          <Button variant="destructive" size="sm" className="w-full h-10">
            <Square className="h-4 w-4 mr-2" />
            Emergency Stop
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Risk Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Max Risk per Trade</span>
              <span className="text-sm font-medium">2%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Daily Loss Limit</span>
              <span className="text-sm font-medium">5%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Max Positions</span>
              <span className="text-sm font-medium">3</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className={`${className} ${getMobilePadding()}`}>
      <div className={`space-y-4 ${getMobileSpacing()}`}>
        {/* Quick Actions */}
        {renderQuickActions()}

        {/* Account Summary */}
        {renderAccountSummary()}

        {/* Trading Interface */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Trading
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'signals' | 'positions' | 'controls' | 'history')}>
              <TabsList className="grid w-full grid-cols-3 mx-4 mb-4">
                <TabsTrigger value="signals" className="text-xs">
                  Signals
                </TabsTrigger>
                <TabsTrigger value="positions" className="text-xs">
                  Positions
                </TabsTrigger>
                <TabsTrigger value="controls" className="text-xs">
                  Controls
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signals" className="px-4 pb-4">
                <ScrollArea className="h-[300px]">
                  {renderSignals()}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="positions" className="px-4 pb-4">
                <ScrollArea className="h-[300px]">
                  {renderPositions()}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="controls" className="px-4 pb-4">
                <ScrollArea className="h-[300px]">
                  {renderControls()}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
