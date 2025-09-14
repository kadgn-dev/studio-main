"use client"

import React, { useState, useEffect } from 'react';

import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Zap, 
  Shield, 
  AlertTriangle,
  RefreshCw,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Square
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';

interface MobileAITradingInterfaceProps {
  className?: string;
}

export const MobileAITradingInterface: React.FC<MobileAITradingInterfaceProps> = ({ className }) => {
  const { state } = useAppState();
  const { 
    getMobileColumns
  } = useMobileResponsive();

  const { analytics, trades, signals, engineStatus } = state;
  const [activeTab, setActiveTab] = useState('overview');
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [aiStatus, setAiStatus] = useState<'active' | 'learning' | 'paused'>('active');

  useEffect(() => {
    setLastRefresh(new Date());
  }, [analytics, trades, signals]);

  const handleRefresh = () => {
    setLastRefresh(new Date());
  };

  const handleNextTab = () => {
    const tabs = ['overview', 'models', 'predictions', 'automation'];
    const currentIndex = tabs.indexOf(activeTab);
    const nextIndex = (currentIndex + 1) % tabs.length;
    setActiveTab(tabs[nextIndex]);
  };

  const handlePreviousTab = () => {
    const tabs = ['overview', 'models', 'predictions', 'automation'];
    const currentIndex = tabs.indexOf(activeTab);
    const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    setActiveTab(tabs[prevIndex]);
  };

  const handleAIAction = (action: string) => {
    console.log(`AI action: ${action}`);
    switch (action) {
      case 'start':
        setAiStatus('active');
        break;
      case 'pause':
        setAiStatus('paused');
        break;
      case 'stop':
        setAiStatus('paused');
        break;
      case 'learn':
        setAiStatus('learning');
        break;
    }
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return formatNumber(value * 100, 1) + '%';
  };

  const getAIStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'learning': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'paused': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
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
          <Brain className="h-6 w-6 text-purple-600" />
          <h1 className="text-lg font-bold">AI Trading</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={getAIStatusColor(aiStatus)}>
            {aiStatus}
          </Badge>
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

      {/* AI Control Panel */}
      <div className="px-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-sm">AI Control Panel</h3>
            <Badge className={getAIStatusColor(aiStatus)}>
              {aiStatus}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="outline" 
              size="sm"
              className="h-12 flex flex-col items-center gap-1"
              onClick={() => handleAIAction('start')}
            >
              <Play className="h-4 w-4" />
              <span className="text-xs">Start AI</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="h-12 flex flex-col items-center gap-1"
              onClick={() => handleAIAction('pause')}
            >
              <Pause className="h-4 w-4" />
              <span className="text-xs">Pause AI</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="h-12 flex flex-col items-center gap-1"
              onClick={() => handleAIAction('learn')}
            >
              <Brain className="h-4 w-4" />
              <span className="text-xs">Learn Mode</span>
            </Button>
            <Button 
              variant="destructive" 
              size="sm"
              className="h-12 flex flex-col items-center gap-1"
              onClick={() => handleAIAction('stop')}
            >
              <Square className="h-4 w-4" />
              <span className="text-xs">Stop AI</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Overview Cards - Mobile Optimized */}
      <div className="px-4">
        <div className={`grid gap-3 ${getMobileColumns() === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">AI Models</p>
                <p className="text-xl font-bold">3</p>
                <p className="text-xs text-muted-foreground">
                  2 active, 1 learning
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">AI Signals</p>
                <p className="text-xl font-bold">{signals.length}</p>
                <p className="text-xs text-muted-foreground">
                  {signals.filter(s => s.status === 'PENDING REVIEW').length} pending
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">AI Accuracy</p>
                <p className="text-xl font-bold">87.5%</p>
                <p className="text-xs text-muted-foreground">
                  Last 30 days
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-3">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Risk Score</p>
                <p className="text-xl font-bold">Low</p>
                <p className="text-xs text-muted-foreground">
                  AI managed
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
            <TabsTrigger value="models" className="text-xs">Models</TabsTrigger>
            <TabsTrigger value="predictions" className="text-xs">Predictions</TabsTrigger>
            <TabsTrigger value="automation" className="text-xs">Automation</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="space-y-4">
              {/* AI Performance */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">AI Performance</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Signal Accuracy</span>
                      <span className="text-sm font-medium">87.5%</span>
                    </div>
                    <Progress value={87.5} className="h-2" />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Trade Success Rate</span>
                      <span className="text-sm font-medium">82.3%</span>
                    </div>
                    <Progress value={82.3} className="h-2" />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Risk Management</span>
                      <span className="text-sm font-medium">94.1%</span>
                    </div>
                    <Progress value={94.1} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              {/* Recent AI Activity */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Recent AI Activity</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Brain className="h-4 w-4 text-purple-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">AI Model Updated</p>
                        <p className="text-xs text-muted-foreground">2 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Target className="h-4 w-4 text-green-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">New Signal Generated</p>
                        <p className="text-xs text-muted-foreground">5 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Risk Assessment Updated</p>
                        <p className="text-xs text-muted-foreground">10 minutes ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Models Tab */}
          <TabsContent value="models" className="space-y-4 mt-4">
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {[
                  { name: 'LightGBM Vol75', type: 'lightgbm', accuracy: 0.875, status: 'active' },
                  { name: 'XGBoost Vol75', type: 'xgboost', accuracy: 0.823, status: 'active' },
                  { name: 'Neural Network', type: 'neural', accuracy: 0.791, status: 'learning' }
                ].map((model, index) => (
                  <Card key={index} className="p-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Brain className="h-4 w-4 text-purple-600" />
                          <div>
                            <h4 className="font-medium text-sm">{model.name}</h4>
                            <p className="text-xs text-muted-foreground">
                              {model.type.toUpperCase()} Model
                            </p>
                          </div>
                        </div>
                        <Badge className={model.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>
                          {model.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Accuracy:</span>
                          <span className="font-medium">{formatPercentage(model.accuracy)}</span>
                        </div>
                        <Progress value={model.accuracy * 100} className="h-1" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Predictions Tab */}
          <TabsContent value="predictions" className="space-y-4 mt-4">
            <div className="space-y-4">
              {/* Market Predictions */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Market Predictions</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {[
                      { symbol: 'Vol75', direction: 'UP', confidence: 0.87, timeframe: '1H' },
                      { symbol: 'Vol75', direction: 'DOWN', confidence: 0.73, timeframe: '4H' },
                      { symbol: 'Vol75', direction: 'UP', confidence: 0.91, timeframe: '1D' }
                    ].map((prediction, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {prediction.direction === 'UP' ? (
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          )}
                          <div>
                            <h4 className="font-medium text-sm">{prediction.symbol}</h4>
                            <p className="text-xs text-muted-foreground">
                              {prediction.timeframe} • {prediction.direction}
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-blue-100 text-blue-800">
                          {formatPercentage(prediction.confidence)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* AI Insights */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">AI Insights</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <Lightbulb className="h-4 w-4 text-yellow-600 mt-1" />
                      <div>
                        <p className="text-sm font-medium">Market Regime Change Detected</p>
                        <p className="text-xs text-muted-foreground">
                          AI detected a shift from trending to ranging market conditions.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="h-4 w-4 text-orange-600 mt-1" />
                      <div>
                        <p className="text-sm font-medium">Risk Level Increased</p>
                        <p className="text-xs text-muted-foreground">
                          Volatility spike detected, reducing position sizes.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Automation Tab */}
          <TabsContent value="automation" className="space-y-4 mt-4">
            <div className="space-y-4">
              {/* Automation Settings */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Automation Settings</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Auto Execute Trades</span>
                      <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Risk Management</span>
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Model Learning</span>
                      <Badge className="bg-blue-100 text-blue-800">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Emergency Stop</span>
                      <Badge className="bg-red-100 text-red-800">Ready</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Automation Stats */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Automation Stats</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-xl font-bold">24</p>
                      <p className="text-xs text-muted-foreground">Auto Trades Today</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold">3</p>
                      <p className="text-xs text-muted-foreground">Risk Interventions</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold">12</p>
                      <p className="text-xs text-muted-foreground">Model Updates</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold">0</p>
                      <p className="text-xs text-muted-foreground">Emergency Stops</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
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