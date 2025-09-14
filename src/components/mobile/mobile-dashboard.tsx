"use client"

import React, { useState, useEffect } from 'react';

import dynamic from 'next/dynamic';

import { 
  Home, 
  TrendingUp, 
  Activity, 
  DollarSign,
  Target,
  BarChart3,
  Bell,
  Zap,
  Power
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';
import { notificationService } from '@/services/notification-service';

import { MobileSidebar } from './mobile-sidebar';
import { MobileTradingInterface } from './mobile-trading-interface';



// Dynamic imports for mobile components
const MobileAITradingInterface = dynamic(() => import('./mobile-ai-trading-interface').then(mod => ({ default: mod.MobileAITradingInterface })), { ssr: false });
const MobileAnalyticsDashboard = dynamic(() => import('./mobile-analytics-dashboard').then(mod => ({ default: mod.MobileAnalyticsDashboard })), { ssr: false });
const MobileNotificationCenter = dynamic(() => import('./mobile-notification-center').then(mod => ({ default: mod.MobileNotificationCenter })), { ssr: false });

interface MobileDashboardProps {
  className?: string;
}

export const MobileDashboard: React.FC<MobileDashboardProps> = ({ className }) => {
  const { state } = useAppState();
  const { 
    isMobile, 
    getMobileSpacing, 
    getMobilePadding, 
    getMobileCardLayout,
    shouldShowMobileMenu 
  } = useMobileResponsive();
  
  const [activeView, setActiveView] = useState('overview');
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const { 
    accountStatus, 
    trades, 
    signals, 
    logEvents, 
    pnlData, 
    analytics, 
    engineStatus, 
    connectionStatus 
  } = state;

  // Get unread notification count
  useEffect(() => {
    const unsubscribe = (notificationService as any).subscribe((notifications: any[]) => {
      const unread = notifications.filter(n => !n.read).length;
      setUnreadNotifications(unread);
    });
    return () => unsubscribe();
  }, []);

  const handleEmergencyStop = () => {
    console.log('Emergency stop triggered from mobile');
    // Implement emergency stop logic
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'disconnected': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'connecting': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getEngineStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'paused': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'stopped': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const renderOverview = () => (
    <div className={`space-y-4 ${getMobileSpacing()}`}>
      {/* Status Cards */}
      <div className={`grid ${getMobileCardLayout()} gap-3`}>
        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Connection</p>
              <Badge className={getStatusColor(connectionStatus)}>
                {connectionStatus}
              </Badge>
            </div>
            <Activity className="h-5 w-5 text-muted-foreground" />
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Engine</p>
              <Badge className={getEngineStatusColor(engineStatus)}>
                {engineStatus}
              </Badge>
            </div>
            <Power className="h-5 w-5 text-muted-foreground" />
          </div>
        </Card>

        {!isMobile && (
          <>
            <Card className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Trades</p>
                  <p className="text-lg font-semibold">{trades.length}</p>
                </div>
                <Target className="h-5 w-5 text-muted-foreground" />
              </div>
            </Card>

            <Card className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Signals</p>
                  <p className="text-lg font-semibold">{signals.length}</p>
                </div>
                <Zap className="h-5 w-5 text-muted-foreground" />
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Account Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Account Summary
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

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-32">
            <div className="space-y-2">
              {logEvents.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center gap-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${
                    log.type === 'System' ? 'bg-blue-500' :
                    log.type === 'Trade' ? 'bg-green-500' :
                    log.type === 'Risk' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`} />
                  <span className="flex-1 truncate">{log.message}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalytics = () => (
    <div className={`space-y-4 ${getMobileSpacing()}`}>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{analytics.keyStatistics.totalTrades}</p>
              <p className="text-xs text-muted-foreground">Total Trades</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{analytics.keyStatistics.winRate}</p>
              <p className="text-xs text-muted-foreground">Win Rate</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{analytics.keyStatistics.profitFactor}</p>
              <p className="text-xs text-muted-foreground">Profit Factor</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{analytics.keyStatistics.maxDrawdown}</p>
              <p className="text-xs text-muted-foreground">Max Drawdown</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            P&L Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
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
  );

  const renderNotifications = () => (
    <div className={`space-y-4 ${getMobileSpacing()}`}>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
            {unreadNotifications > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadNotifications}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="space-y-2">
              {logEvents.slice(0, 10).map((log) => (
                <div key={log.id} className="p-3 border rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      log.type === 'System' ? 'bg-blue-500' :
                      log.type === 'Trade' ? 'bg-green-500' :
                      log.type === 'Risk' ? 'bg-yellow-500' : 'bg-gray-500'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{log.type}</p>
                      <p className="text-sm text-muted-foreground">{log.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return renderOverview();
      case 'trading':
        return <MobileTradingInterface />;
      case 'analytics':
        return renderAnalytics();
      case 'notifications':
        return renderNotifications();
      case 'mobile-ai':
        return (
          <React.Suspense fallback={<div className="flex items-center justify-center h-32">Loading AI Trading...</div>}>
            <MobileAITradingInterface />
          </React.Suspense>
        );
      case 'mobile-analytics':
        return (
          <React.Suspense fallback={<div className="flex items-center justify-center h-32">Loading Analytics...</div>}>
            <MobileAnalyticsDashboard />
          </React.Suspense>
        );
      case 'mobile-notifications':
        return (
          <React.Suspense fallback={<div className="flex items-center justify-center h-32">Loading Notifications...</div>}>
            <MobileNotificationCenter />
          </React.Suspense>
        );
      default:
        return renderOverview();
    }
  };

  if (!shouldShowMobileMenu()) {
    return null;
  }

  return (
    <div className={`min-h-screen bg-background ${className}`}>
      {/* Mobile Sidebar */}
      <MobileSidebar
        activeView={activeView}
        onViewChange={setActiveView}
        onEmergencyStop={handleEmergencyStop}
      />

      {/* Main Content */}
      <div className="pt-16">
        <div className={`${getMobilePadding()}`}>
          <Tabs value={activeView} onValueChange={(value) => setActiveView(value as 'overview' | 'trading' | 'analytics' | 'notifications')}>
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="overview" className="text-xs">
                <Home className="h-4 w-4 mr-1" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="trading" className="text-xs">
                <Target className="h-4 w-4 mr-1" />
                Trading
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs">
                <BarChart3 className="h-4 w-4 mr-1" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="notifications" className="text-xs">
                <Bell className="h-4 w-4 mr-1" />
                {unreadNotifications > 0 && (
                  <Badge variant="destructive" className="ml-1 text-xs">
                    {unreadNotifications}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeView} className="mt-0">
              {renderContent()}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};
