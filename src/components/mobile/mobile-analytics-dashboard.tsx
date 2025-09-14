"use client"

import React, { useState, useEffect } from 'react';

import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Zap, 
  Shield, 
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';

interface MobileAnalyticsDashboardProps {
  className?: string;
}

export const MobileAnalyticsDashboard: React.FC<MobileAnalyticsDashboardProps> = ({ className }) => {
  const { state } = useAppState();
  const { 
    getMobileColumns
  } = useMobileResponsive();

  const { analytics, trades, signals, pnlData, accountStatus, engineStatus } = state;
  const [activeTab, setActiveTab] = useState('overview');
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    setLastRefresh(new Date());
  }, [analytics, trades, signals]);

  const handleRefresh = () => {
    setLastRefresh(new Date());
  };

  const handleNextTab = () => {
    const tabs = ['overview', 'performance', 'trades', 'signals'];
    const currentIndex = tabs.indexOf(activeTab);
    const nextIndex = (currentIndex + 1) % tabs.length;
    setActiveTab(tabs[nextIndex]);
  };

  const handlePreviousTab = () => {
    const tabs = ['overview', 'performance', 'trades', 'signals'];
    const currentIndex = tabs.indexOf(activeTab);
    const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    setActiveTab(tabs[prevIndex]);
  };



  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'paused': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'stopped': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Mobile Header */}
      <div className="flex items-center justify-between p-4 bg-background border-b">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-6 w-6 text-blue-600" />
          <h1 className="text-lg font-bold">Mobile Analytics</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleRefresh}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="px-4 py-2 bg-muted/50 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </span>
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(engineStatus)}>
              {engineStatus}
            </Badge>
          </div>
        </div>
      </div>

      {/* Overview Cards - Mobile Optimized */}
      <div className="px-4">
        <div className={`grid gap-3 ${getMobileColumns() === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Trades</p>
                <p className="text-xl font-bold">{analytics.keyStatistics.totalTrades}</p>
                <p className="text-xs text-muted-foreground">
                  {trades.filter(t => t.status === 'Open').length} open
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Win Rate</p>
                <p className="text-xl font-bold">{analytics.keyStatistics.winRate}</p>
                <p className="text-xs text-muted-foreground">
                  Profit Factor: {analytics.keyStatistics.profitFactor}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Signals</p>
                <p className="text-xl font-bold">{signals.length}</p>
                <p className="text-xs text-muted-foreground">
                  {signals.filter(s => s.status === 'PENDING REVIEW').length} pending
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Max Drawdown</p>
                <p className="text-xl font-bold">{analytics.keyStatistics.maxDrawdown}</p>
                <p className="text-xs text-muted-foreground">
                  Sharpe: {analytics.keyStatistics.sharpeRatio}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Tabs */}
      <div className="px-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
            <TabsTrigger value="performance" className="text-xs">Performance</TabsTrigger>
            <TabsTrigger value="trades" className="text-xs">Trades</TabsTrigger>
            <TabsTrigger value="signals" className="text-xs">Signals</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="space-y-4">
              {/* Account Summary */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Account Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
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
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Margin</span>
                      <span className="font-medium">{accountStatus.margin.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Free Margin</span>
                      <span className="font-medium">{accountStatus.freeMargin.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent P&L */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Recent P&L</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {pnlData.slice(-5).map((point, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm">{point.time}</span>
                        <span className={`font-medium ${
                          (point.value || point.pnl) >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ${(point.value || point.pnl).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-4 mt-4">
            <div className="space-y-4">
              {/* Key Statistics */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Key Statistics</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-xl font-bold">{analytics.keyStatistics.totalTrades}</p>
                      <p className="text-xs text-muted-foreground">Total Trades</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold">{analytics.keyStatistics.winRate}</p>
                      <p className="text-xs text-muted-foreground">Win Rate</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold">{analytics.keyStatistics.averageR}</p>
                      <p className="text-xs text-muted-foreground">Average R</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold">{analytics.keyStatistics.profitFactor}</p>
                      <p className="text-xs text-muted-foreground">Profit Factor</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Best/Worst Trades */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Best & Worst Trades</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-xl font-bold text-green-600">{analytics.keyStatistics.bestTrade}</p>
                      <p className="text-xs text-muted-foreground">Best Trade</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold text-red-600">{analytics.keyStatistics.worstTrade}</p>
                      <p className="text-xs text-muted-foreground">Worst Trade</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Trades Tab */}
          <TabsContent value="trades" className="space-y-4 mt-4">
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {trades.slice(0, 10).map((trade) => (
                  <Card key={trade.id} className="p-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {trade.direction === 'LONG' ? (
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          )}
                          <div>
                            <h4 className="font-medium text-sm">{trade.symbol}</h4>
                            <p className="text-xs text-muted-foreground">
                              {trade.direction} • {trade.lotSize} lots
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {trade.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Entry:</span>
                          <div className="font-medium">{trade.entryPrice.toFixed(5)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">P&L:</span>
                          <div className={`font-medium ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ${trade.pnl.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Signals Tab */}
          <TabsContent value="signals" className="space-y-4 mt-4">
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {signals.slice(0, 10).map((signal) => (
                  <Card key={signal.id} className="p-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {signal.direction === 'BUY' ? (
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          )}
                          <div>
                            <h4 className="font-medium text-sm">{signal.symbol}</h4>
                            <p className="text-xs text-muted-foreground">
                              {signal.type} • {signal.confidence}% confidence
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {signal.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Risk/Reward:</span>
                          <div className="font-medium">{signal.riskRewardRatio.toFixed(1)}R</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Auto Execute:</span>
                          <div className="font-medium">
                            {signal.autoExecutionQualified ? 'Yes' : 'No'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handlePreviousTab}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleRefresh}
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleNextTab}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};