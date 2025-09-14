

"use client";

import React, { useState, useEffect, Suspense } from "react";

import dynamic from "next/dynamic";

import { Power, Home, Settings, History, Hand, Zap, Cog, User, Shield, Users, Lock, Brain, AlertTriangle, Target, Cpu, TestTube, Bell, Smartphone, Activity, FileText, Search, X, DollarSign, Wifi, BrainCircuit, Bot, ShoppingCart, RefreshCw, Play, Clock, TrendingUp, BarChart3 } from "lucide-react";
import { BarChart } from "recharts";

import { Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarGroup, SidebarGroupLabel, SidebarSeparator } from "@/components/ui/sidebar";
import { useAuth } from "@/context/auth-context";
import { useAppState } from "@/hooks/use-app-state";
import { useBotWebSocket } from "@/hooks/use-bot-websocket";
import { useMobileResponsive } from "@/hooks/use-mobile-responsive";
import { useNavigationPreferences } from "@/hooks/use-navigation-preferences";

import { BreadcrumbNavigation } from "./breadcrumb-navigation";
import { DashboardHeader } from "./dashboard-header";
import { ErrorBoundary } from "./ErrorBoundary";
import { NavigationContextMenu } from "./navigation-context-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./ui/alert-dialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { TooltipProvider } from "./ui/tooltip";


// Dynamic imports for widgets to improve performance
const BotStatusWidget = dynamic(() => import("./widgets").then(mod => ({ default: mod.BotStatusWidget })), { ssr: false });
const AccountStatusWidget = dynamic(() => import("./widgets").then(mod => ({ default: mod.AccountStatusWidget })), { ssr: false });
const PnLWidget = dynamic(() => import("./widgets").then(mod => ({ default: mod.PnLWidget })), { ssr: false });
import TradingAccountCard from "./widgets/TradingAccountCard";

// Dynamic imports for heavy components with SSR disabled for better performance
const EventLogWidget = dynamic(() => import("./event-log-widget"), { ssr: false });
const SystemHealthWidget = dynamic(() => import("./system-health-widget"), { ssr: false });
const LiveSignalsWidget = dynamic(() => import("./live-trades-widget"), { ssr: false });
const AdvancedTradeExecutor = dynamic(() => import("./trading/advanced-trade-executor").then(mod => ({ default: mod.AdvancedTradeExecutor })), { ssr: false });
const PositionManager = dynamic(() => import("./trading/position-manager").then(mod => ({ default: mod.PositionManager })), { ssr: false });
const RiskManagementDashboard = dynamic(() => import("./trading/risk-management-dashboard").then(mod => ({ default: mod.RiskManagementDashboard })), { ssr: false });
const EnhancedOrderManagementDashboard = dynamic(() => import("./orders/enhanced-order-management-dashboard"), { ssr: false });
const OrderExecutionEngine = dynamic(() => import("./orders/order-execution-engine"), { ssr: false });
const MarketDataDashboard = dynamic(() => import("./market-data/market-data-dashboard"), { ssr: false });
const ChartingDashboard = dynamic(() => import("./charting/charting-dashboard"), { ssr: false });
const PortfolioRiskAnalytics = dynamic(() => import("./risk/portfolio-risk-analytics"), { ssr: false });
const AITradingAutomationDashboard = dynamic(() => import("./ai-trading/ai-trading-automation-dashboard"), { ssr: false });
const TradingConfigurationWidget = dynamic(() => import("./trading-configuration-widget").then(module => ({ default: module.TradingConfigurationWidget })), { ssr: false });
const RiskSummaryWidget = dynamic(() => import("./risk-summary-widget").then(module => ({ default: module.RiskSummaryWidget })), { ssr: false });
const SettingsDashboard = dynamic(() => import("./settings/settings-dashboard").then(mod => ({ default: mod.SettingsDashboard })), { ssr: false });
const BotControls = dynamic(() => import("./bot-controls"), { ssr: false });
const MT5MonitoringWidget = dynamic(() => import("./mt5-monitoring-widget"), { ssr: false });
// BotStatusWidget is now imported from widgets directory above
const PerformanceMonitoringWidget = dynamic(() => import("./performance-monitoring-widget").then(mod => mod.PerformanceMonitoringWidget), { ssr: false });
const UserProfile = dynamic(() => import("./auth/user-profile").then(mod => mod.UserProfile), { ssr: false });
const AuditLog = dynamic(() => import("./auth/audit-log").then(mod => mod.AuditLog), { ssr: false });
const MobileDashboard = dynamic(() => import("./mobile/mobile-dashboard").then(mod => mod.MobileDashboard), { ssr: false });
const CollaborationWidget = dynamic(() => import("./collaboration/collaboration-widget").then(mod => mod.CollaborationWidget), { ssr: false });
const SecurityWidget = dynamic(() => import("./security/security-widget").then(mod => mod.SecurityWidget), { ssr: false });
const SecurityDashboard = dynamic(() => import("./security/security-dashboard").then(mod => mod.SecurityDashboard), { ssr: false });
const AdvancedAnalyticsDashboard = dynamic(() => import("./analytics/advanced-analytics-dashboard").then(mod => mod.AdvancedAnalyticsDashboard), { ssr: false });
const MobileAnalyticsDashboard = dynamic(() => import("./mobile/mobile-analytics-dashboard").then(mod => mod.MobileAnalyticsDashboard), { ssr: false });
const AIInsightsWidget = dynamic(() => import("./analytics/ai-insights-widget").then(mod => mod.AIInsightsWidget), { ssr: false });
// Remove legacy import path if present
const RiskMonitoringWidget = dynamic(() => import("./risk/risk-monitoring-widget").then(mod => mod.default), { ssr: false });
const TelegramTestWidget = dynamic(() => import("./telegram/telegram-test-widget").then(mod => mod.TelegramTestWidget), { ssr: false });
const StrategyManagementDashboard = dynamic(() => import("./strategies/strategy-management-dashboard").then(mod => mod.default), { ssr: false });
const CriteriaBuilder = dynamic(() => import("./automation/criteria-builder").then(mod => mod.default), { ssr: false });
const EnhancedModelManagementDashboard = dynamic(() => import("./models/enhanced-model-management-dashboard").then(mod => mod.default), { ssr: false });
const CurrentModelDisplay = dynamic(() => import("./models/current-model-display").then(mod => mod.default), { ssr: false });
const ModelUploadDialog = dynamic(() => import("./models/model-upload-dialog").then(mod => mod.default), { ssr: false });
const BacktestingDashboard = dynamic(() => import("./backtesting/backtesting-dashboard").then(mod => mod.default), { ssr: false });
const SimulationDashboard = dynamic(() => import("./simulation/simulation-dashboard").then(mod => mod.SimulationDashboard), { ssr: false });
const StressTestingDashboard = dynamic(() => import("./stress/stress-testing-dashboard").then(mod => mod.default), { ssr: false });
const SystemHealthDashboard = dynamic(() => import("./health/system-health-dashboard").then(mod => mod.default), { ssr: false });
const TradingPerformanceDashboard = dynamic(() => import("./performance/trading-performance-dashboard").then(mod => mod.default), { ssr: false });
const MobileAITradingInterface = dynamic(() => import("./mobile/mobile-ai-trading-interface").then(mod => mod.MobileAITradingInterface), { ssr: false });
const MobileNotificationCenter = dynamic(() => import("./mobile/mobile-notification-center").then(mod => mod.MobileNotificationCenter), { ssr: false });

// Loading component for dynamic imports
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-32">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

export default function Dashboard() {
  const { state, closeTrade, toggleStrategy, emergencyStop, approveTrade, rejectTrade, setTradingMode } = useAppState();
  const { accountStatus, trades, strategies, logEvents, signals, analytics, mt5Status } = state;
  const { botStatus } = useBotWebSocket();
  const { hasRole } = useAuth();
  const { shouldShowMobileMenu } = useMobileResponsive();
  const [activeView, setActiveView] = useState("overview");
  const [, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [contextMenu, setContextMenu] = useState<{
    view: string;
    label: string;
    position: { x: number; y: number };
  } | null>(null);
  
  // Navigation preferences
  const { 
    preferences, 
    setSidebarCollapsed, 
    addToRecentViews, 
    toggleFavorite, 
    addToSearchHistory,
    updatePreferences
  } = useNavigationPreferences();
  
  const removeFromRecent = (view: string) => {
    updatePreferences({
      recentViews: preferences.recentViews.filter(v => v !== view)
    });
  };
  
  const sidebarCollapsed = preferences.sidebarCollapsed;

  // Utility functions
  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  // Check if bot is running and data should be displayed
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

  // Get bot status display text
  const getBotStatusText = () => {
    if (!botStatus) return 'Unknown';
    return botStatus.status === 'running' ? 'Running' : 'Offline';
  };

  // Navigation data structure
  const navigationData = [
    {
      group: "Core Trading",
      items: [
        { view: "overview", icon: Home, label: "Overview", tooltip: "Dashboard Overview" },
        { view: "trading", icon: Hand, label: "Trading", tooltip: "Trading Interface" },
        { view: "performance", icon: TrendingUp, label: "Performance", tooltip: "Performance Analytics" },
        { view: "strategies", icon: Target, label: "Strategies", tooltip: "Trading Strategies" }
      ]
    },
    {
      group: "Analysis & Testing",
      items: [
        { view: "analytics", icon: Brain, label: "Analytics", tooltip: "Advanced Analytics" },
        { view: "backtesting", icon: TestTube, label: "Backtesting", tooltip: "Strategy Backtesting" },
        { view: "simulation", icon: Play, label: "Simulation", tooltip: "ML Trading Simulation" },
        { view: "model-management", icon: Cpu, label: "Model Management", tooltip: "AI Model Management" },
        { view: "stress-testing", icon: Shield, label: "Stress Testing", tooltip: "Risk Stress Testing" }
      ]
    },
    {
      group: "System & Security",
      items: [
        { view: "health", icon: Activity, label: "System Health", tooltip: "System Health Monitor" },
        { view: "security", icon: Lock, label: "Security", tooltip: "Security Dashboard" },
        { view: "settings", icon: Settings, label: "Settings", tooltip: "Application Settings" },
        { view: "history", icon: History, label: "History", tooltip: "Event History" }
      ]
    },
    {
      group: "User & Collaboration",
      items: [
        { view: "collaboration", icon: Users, label: "Collaboration", tooltip: "Team Collaboration" },
        { view: "profile", icon: User, label: "Profile", tooltip: "User Profile" },
        { view: "audit", icon: FileText, label: "Audit Log", tooltip: "Audit Log (Admin Only)", requiresRole: "admin" }
      ]
    },
    {
      group: "Mobile Features",
      items: [
        { view: "mobile-ai", icon: Smartphone, label: "Mobile AI", tooltip: "Mobile AI Trading" },
        { view: "mobile-analytics", icon: BarChart3, label: "Mobile Analytics", tooltip: "Mobile Analytics Dashboard" },
        { view: "mobile-notifications", icon: Bell, label: "Mobile Notifications", tooltip: "Mobile Notifications" }
      ]
    }
  ];

  // Filter navigation based on search query and user role
  const filteredNavigation = navigationData.map(group => ({
    ...group,
    items: group.items.filter(item => {
      // Check role requirements
      if (item.requiresRole && !hasRole(item.requiresRole)) {
        return false;
      }
      
      // Check search query
      if (searchQuery) {
        return item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
               item.tooltip.toLowerCase().includes(searchQuery.toLowerCase()) ||
               item.view.toLowerCase().includes(searchQuery.toLowerCase());
      }
      
      return true;
    })
  })).filter(group => group.items.length > 0);

  // Add favorites section if there are favorites
  const favoritesSection = preferences.favoriteViews.length > 0 ? {
    group: "Favorites",
    items: preferences.favoriteViews.map(view => {
      const allItems = navigationData.flatMap(group => group.items);
      return allItems.find(item => item.view === view);
    }).filter((item): item is NonNullable<typeof item> => item !== undefined)
  } : null;

  // Add recent section if there are recent views
  const recentSection = preferences.recentViews.length > 0 ? {
    group: "Recent",
    items: preferences.recentViews.slice(0, 5).map(view => {
      const allItems = navigationData.flatMap(group => group.items);
      return allItems.find(item => item.view === view);
    }).filter((item): item is NonNullable<typeof item> => item !== undefined)
  } : null;

  // Helper function to create menu items with collapsed state support
  const createMenuItem = (view: string, icon: React.ComponentType<{ className?: string }>, label: string, tooltip: string) => {
    const isFavorite = preferences.favoriteViews.includes(view);
    
    return (
      <SidebarMenuItem key={view}>
        <SidebarMenuButton 
          onClick={() => {
            setActiveView(view);
            addToRecentViews(view);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            setContextMenu({
              view,
              label,
              position: { x: e.clientX, y: e.clientY }
            });
          }}
          isActive={activeView === view}
          tooltip={tooltip}
        >
          {React.createElement(icon, { className: "h-4 w-4" })}
          <span className={sidebarCollapsed ? 'sr-only' : ''}>{label}</span>
          {!sidebarCollapsed && isFavorite && (
            <span className="ml-auto text-yellow-500">★</span>
          )}
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  // Enhanced keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Sidebar toggle
      if (event.ctrlKey && event.key === 'b') {
        event.preventDefault();
        setSidebarCollapsed(!sidebarCollapsed);
        return;
      }

      // Search focus
      if (event.ctrlKey && event.key === 'k') {
        event.preventDefault();
        const searchInput = document.querySelector('[data-search-input]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
        return;
      }

      // Clear search
      if (event.key === 'Escape' && searchQuery) {
        setSearchQuery("");
        return;
      }

      // Quick navigation shortcuts
      if (event.ctrlKey) {
        switch (event.key) {
          case '1':
            event.preventDefault();
            setActiveView("overview");
            break;
          case '2':
            event.preventDefault();
            setActiveView("trading");
            break;
          case '3':
            event.preventDefault();
            setActiveView("performance");
            break;
          case '4':
            event.preventDefault();
            setActiveView("analytics");
            break;
          case '5':
            event.preventDefault();
            setActiveView("settings");
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarCollapsed, searchQuery]);

  // Generate breadcrumb items based on current view
  const getBreadcrumbItems = () => {
    const allItems = navigationData.flatMap(group => group.items);
    const currentItem = allItems.find(item => item.view === activeView);
    
    if (!currentItem) return [{ label: "Dashboard", view: "overview", onClick: () => setActiveView("overview") }];
    
    // Find the group for the current item
    const currentGroup = navigationData.find(group => 
      group.items.some(item => item.view === activeView)
    );
    
    const items = [
      { label: "Dashboard", view: "overview", onClick: () => setActiveView("overview") }
    ];
    
    if (currentGroup && currentGroup.group !== "Core Trading") {
      items.push({ label: currentGroup.group, view: "", onClick: () => {} });
    }
    
    items.push({ label: currentItem.label, view: "", onClick: () => {} });
    
    return items;
  };

  // Mobile detection and automatic switching
  if (shouldShowMobileMenu()) {
    return (
      <div className="min-h-screen bg-background">
        <MobileDashboard />
      </div>
    );
  }


  const handleCloseTrade = (tradeId: string) => {
    closeTrade(tradeId);
  };

  const renderContent = () => {
    switch(activeView) {
      case "overview":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <div className="space-y-6">
              {/* Header Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h1 className="text-3xl font-bold tracking-tight">Trading Dashboard</h1>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Live</span>
                  </div>
                </div>
                <p className="text-muted-foreground text-base">
                  Monitor your trading bot performance, account status, and system health in real-time.
                </p>
              </div>

              {/* System Status Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Status
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Bot Controls (left on md+) */}
                  <ErrorBoundary widgetName="Bot Controls" fallback={<div className="p-4 border rounded-lg bg-muted/50">Bot Controls unavailable</div>}>
                    <BotControls />
                  </ErrorBoundary>

                  {/* Bot Status (right on md+), span two rows to balance height */}
                  <div className="md:row-span-2">
                    <ErrorBoundary widgetName="Bot Status" fallback={<div className="p-4 border rounded-lg bg-muted/50">Bot Status unavailable</div>}>
                      <BotStatusWidget />
                    </ErrorBoundary>
                  </div>

                  {/* Engine Uptime (left on next row) */}
                  <Card className="p-4 rounded-xl shadow">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Engine Uptime</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {botStatus?.uptime ? formatUptime(botStatus.uptime) : '0h 0m'}
                        </p>
                      </div>
                      <Clock className="h-8 w-8 text-blue-600" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Last heartbeat: {botStatus?.timestamp ? new Date(botStatus.timestamp).toLocaleTimeString() : 'Never'}
                    </p>
                  </Card>

                  {/* Trading Account spans full row */}
                  <div className="md:col-span-2">
                    <ErrorBoundary widgetName="Trading Account" fallback={<div className="p-4 border rounded-lg bg-muted/50">Trading Account unavailable</div>}>
                      <TradingAccountCard />
                    </ErrorBoundary>
                  </div>
                </div>
              </section>

              {/* Key Metrics Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Key Metrics
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total P&L</p>
                      <p className={`text-2xl font-bold ${isBotRunning ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {analytics?.keyStatistics?.profitFactor ? formatNumber(analytics.keyStatistics.profitFactor, 2) : '0.00'}
                        {isBotRunning && analytics?.keyStatistics?.profitFactor !== undefined ? '$' : ''}
                      </p>
                      </div>
                      <TrendingUp className={`h-8 w-8 ${isBotRunning ? 'text-green-600' : 'text-muted-foreground'}`} />
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Active Trades</p>
                        <p className={`text-2xl font-bold ${isBotRunning ? 'text-blue-600' : 'text-muted-foreground'}`}>
                          {shouldShowData(trades?.length)}
                        </p>
                      </div>
                      <Hand className={`h-8 w-8 ${isBotRunning ? 'text-blue-600' : 'text-muted-foreground'}`} />
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Strategies</p>
                        <p className={`text-2xl font-bold ${isBotRunning ? 'text-purple-600' : 'text-muted-foreground'}`}>
                          {shouldShowData(strategies?.length)}
                        </p>
                      </div>
                      <BarChart className={`h-8 w-8 ${isBotRunning ? 'text-purple-600' : 'text-muted-foreground'}`} />
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Win Rate</p>
                      <p className={`text-2xl font-bold ${isBotRunning ? 'text-orange-600' : 'text-muted-foreground'}`}>
                        {formatNumber(analytics?.keyStatistics?.winRate, 1)}
                        {isBotRunning && analytics?.keyStatistics?.winRate !== undefined ? '%' : ''}
                      </p>
                      </div>
                      <Target className={`h-8 w-8 ${isBotRunning ? 'text-orange-600' : 'text-muted-foreground'}`} />
                    </div>
                  </Card>
                </div>
              </section>

              {/* Financial Overview Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Financial Overview
                </h2>
                <ErrorBoundary widgetName="P&L Summary" fallback={<div className="p-4 border rounded-lg bg-muted/50">P&L Summary unavailable</div>}>
                  <PnLWidget />
                </ErrorBoundary>
                <ErrorBoundary widgetName="Account Status" fallback={<div className="p-4 border rounded-lg bg-muted/50">Account Status unavailable</div>}>
                  <AccountStatusWidget />
                </ErrorBoundary>
              </section>

              {/* Performance & Optimization Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Performance & Optimization
                  </h2>
                <ErrorBoundary widgetName="Performance Monitoring" fallback={<div className="p-4 border rounded-lg bg-muted/50">Performance Monitoring unavailable</div>}>
                    <PerformanceMonitoringWidget />
                  </ErrorBoundary>
              </section>

              {/* Security & Risk Management Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Security & Risk Management
                  </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <ErrorBoundary widgetName="Security" fallback={<div className="p-4 border rounded-lg bg-muted/50">Security Widget unavailable</div>}>
                      <SecurityWidget />
                    </ErrorBoundary>
                  <ErrorBoundary widgetName="Risk Monitoring" fallback={<div className="p-4 border rounded-lg bg-muted/50">Risk Monitoring unavailable</div>}>
                      <RiskMonitoringWidget />
                    </ErrorBoundary>
                  </div>
                <ErrorBoundary widgetName="Risk Summary" fallback={<div className="p-4 border rounded-lg bg-muted/50">Risk Summary unavailable</div>}>
                    <RiskSummaryWidget summary={state.riskSummary} />
                  </ErrorBoundary>
              </section>

              {/* Trading Configuration Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Cog className="h-5 w-5" />
                    Trading Configuration
                  </h2>
                <ErrorBoundary widgetName="Trading Configuration" fallback={<div className="p-4 border rounded-lg bg-muted/50">Trading Configuration unavailable</div>}>
                    <TradingConfigurationWidget config={state.tradingConfiguration} />
                  </ErrorBoundary>
              </section>

              {/* System Alerts Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  System Alerts
                </h2>
                <Card className="border-amber-200 bg-amber-50/50">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span className="text-amber-700">Bot engine is offline - Check connection</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-blue-700">No active trading strategies</span>
                  </div>
                </div>
                  </CardContent>
                </Card>
              </section>

              {/* Analytics & Insights Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    Analytics & Insights
                  </h2>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <ErrorBoundary widgetName="AI Insights" fallback={<div className="p-4 border rounded-lg bg-muted/50">AI Insights unavailable</div>}>
                      <AIInsightsWidget events={logEvents} />
                    </ErrorBoundary>
                  <ErrorBoundary widgetName="Event Log" fallback={<div className="p-4 border rounded-lg bg-muted/50">Event Log unavailable</div>}>
                      <EventLogWidget events={logEvents} />
                    </ErrorBoundary>
                  </div>
              </section>
            </div>
          </React.Suspense>
        );
      case "strategies":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <div className="space-y-6">
              {/* Header Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h1 className="text-3xl font-bold tracking-tight">Strategy Management</h1>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh
                    </Button>
                  </div>
                </div>
                <p className="text-muted-foreground text-base">
                  Manage and monitor your trading strategies with real-time performance analytics.
                </p>
              </div>

              {/* Active Signals Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Active Signals
                </h2>
                <ErrorBoundary widgetName="Active Signals" fallback={<div className="p-4 border rounded-lg bg-muted/50">Active Signals unavailable</div>}>
                  <Card className="border-l-4 border-l-blue-500">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5" />
                        Active Signals ({signals?.length || 0})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {signals && signals.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                          {signals.slice(0, 6).map((signal) => (
                            <Card key={signal.id} className="relative">
                              <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-2">
                                    <Brain className="h-5 w-5" />
                                    <CardTitle className="text-lg">{signal.symbol}</CardTitle>
                                  </div>
                                  <Badge variant="outline">{signal.type}</Badge>
                                </div>
                                <CardDescription>Signal Type: {signal.type}</CardDescription>
                              </CardHeader>
                              <CardContent className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-muted-foreground">Direction</span>
                                  <Badge variant={signal.direction === 'BUY' ? 'default' : 'destructive'}>
                                    {signal.direction}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-muted-foreground">Confidence</span>
                                  <span className="font-medium">{signal.confidence}%</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-muted-foreground">Entry Price</span>
                                  <span className="font-medium">{signal.entryPrice}</span>
                                </div>
                                <Button 
                                  onClick={() => approveTrade(signal.id)}
                                  className="w-full"
                                  size="sm"
                                >
                                  <Play className="h-4 w-4 mr-2" />
                                  Execute Signal
                                </Button>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          <AlertTriangle className="h-12 w-12 mx-auto mb-2" />
                          <p>No active signals</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
            </ErrorBoundary>
              </section>

              {/* Strategy Management Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  Strategy Management
                </h2>
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 lg:grid-cols-5">
                    <TabsTrigger value="overview" className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      <span className="hidden sm:inline">Overview</span>
                      <span className="sm:hidden">Overview</span>
                    </TabsTrigger>
                    <TabsTrigger value="ict" className="flex items-center gap-2">
                      <Brain className="h-4 w-4" />
                      <span className="hidden sm:inline">ICT</span>
                      <span className="sm:hidden">ICT</span>
                    </TabsTrigger>
                    <TabsTrigger value="smc" className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      <span className="hidden sm:inline">SMC</span>
                      <span className="sm:hidden">SMC</span>
                    </TabsTrigger>
                    <TabsTrigger value="confluence" className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      <span className="hidden sm:inline">Confluence</span>
                      <span className="sm:hidden">Conf</span>
                    </TabsTrigger>
                    <TabsTrigger value="performance" className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      <span className="hidden sm:inline">Performance</span>
                      <span className="sm:hidden">Perf</span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <Card className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Strategies</p>
                            <p className="text-2xl font-bold">{strategies?.length || 0}</p>
                          </div>
                          <Brain className="h-8 w-8 text-blue-600" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">All strategy types</p>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Active Strategies</p>
                            <p className="text-2xl font-bold">{strategies?.filter(s => s.enabled).length || 0}</p>
                          </div>
                          <Play className="h-8 w-8 text-green-600" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">Currently running</p>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Signals</p>
                            <p className="text-2xl font-bold">{signals?.length || 0}</p>
                          </div>
                          <AlertTriangle className="h-8 w-8 text-orange-600" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">Generated today</p>
                      </Card>
                      <Card className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Win Rate</p>
                            <p className={`text-2xl font-bold ${isBotRunning ? 'text-purple-600' : 'text-muted-foreground'}`}>
                              {formatNumber(analytics?.keyStatistics?.winRate, 1)}
                              {isBotRunning && analytics?.keyStatistics?.winRate !== undefined ? '%' : ''}
                            </p>
                          </div>
                          <Target className={`h-8 w-8 ${isBotRunning ? 'text-purple-600' : 'text-muted-foreground'}`} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">7-day average</p>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="ict" className="space-y-4">
                    <ErrorBoundary widgetName="ICT Strategies" fallback={<div className="p-4 border rounded-lg bg-muted/50">ICT Strategies unavailable</div>}>
                      <div className="grid gap-4 md:grid-cols-2">
                        {strategies?.filter(s => s.name.includes('ICT')).map((strategy) => (
                          <Card key={strategy.id}>
                            <CardHeader>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Brain className="h-5 w-5" />
                                  <CardTitle className="text-lg">{strategy.name}</CardTitle>
                                </div>
                                <Switch
                                  checked={strategy.enabled}
                                  onCheckedChange={(checked) => toggleStrategy(strategy.id, checked)}
                                />
                              </div>
                              <CardDescription>{strategy.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="text-center">
                                  <div className={`text-2xl font-bold ${isBotRunning ? 'text-green-600' : 'text-muted-foreground'}`}>
                                    {formatNumber(analytics?.keyStatistics?.winRate, 1)}
                                    {isBotRunning && analytics?.keyStatistics?.winRate !== undefined ? '%' : ''}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Win Rate</div>
                                </div>
                                <div className="text-center">
                                  <div className={`text-2xl font-bold ${isBotRunning ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                    {formatNumber(analytics?.keyStatistics?.profitFactor, 2)}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Profit Factor</div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )) || (
                          <div className="col-span-2 text-center text-muted-foreground py-8">
                            <Brain className="h-12 w-12 mx-auto mb-2" />
                            <p>No ICT strategies configured</p>
                          </div>
                        )}
                      </div>
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="smc" className="space-y-4">
                    <ErrorBoundary widgetName="SMC Strategies" fallback={<div className="p-4 border rounded-lg bg-muted/50">SMC Strategies unavailable</div>}>
                      <div className="grid gap-4 md:grid-cols-2">
                        {strategies?.filter(s => s.name.includes('SMC')).map((strategy) => (
                          <Card key={strategy.id}>
                            <CardHeader>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <TrendingUp className="h-5 w-5" />
                                  <CardTitle className="text-lg">{strategy.name}</CardTitle>
                                </div>
                                <Switch
                                  checked={strategy.enabled}
                                  onCheckedChange={(checked) => toggleStrategy(strategy.id, checked)}
                                />
                              </div>
                              <CardDescription>{strategy.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="text-center">
                                  <div className={`text-2xl font-bold ${isBotRunning ? 'text-green-600' : 'text-muted-foreground'}`}>
                                    {formatNumber(analytics?.keyStatistics?.winRate, 1)}
                                    {isBotRunning && analytics?.keyStatistics?.winRate !== undefined ? '%' : ''}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Win Rate</div>
                                </div>
                                <div className="text-center">
                                  <div className={`text-2xl font-bold ${isBotRunning ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                    {formatNumber(analytics?.keyStatistics?.profitFactor, 2)}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Profit Factor</div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )) || (
                          <div className="col-span-2 text-center text-muted-foreground py-8">
                            <TrendingUp className="h-12 w-12 mx-auto mb-2" />
                            <p>No SMC strategies configured</p>
                          </div>
                        )}
                      </div>
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="confluence" className="space-y-4">
                    <ErrorBoundary widgetName="Confluence Strategies" fallback={<div className="p-4 border rounded-lg bg-muted/50">Confluence Strategies unavailable</div>}>
                      <div className="grid gap-4 md:grid-cols-2">
                        {strategies?.filter(s => s.name.includes('Confluence')).map((strategy) => (
                          <Card key={strategy.id}>
                            <CardHeader>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Target className="h-5 w-5" />
                                  <CardTitle className="text-lg">{strategy.name}</CardTitle>
                                </div>
                                <Switch
                                  checked={strategy.enabled}
                                  onCheckedChange={(checked) => toggleStrategy(strategy.id, checked)}
                                />
                              </div>
                              <CardDescription>{strategy.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="text-center">
                                  <div className={`text-2xl font-bold ${isBotRunning ? 'text-green-600' : 'text-muted-foreground'}`}>
                                    {formatNumber(analytics?.keyStatistics?.winRate, 1)}
                                    {isBotRunning && analytics?.keyStatistics?.winRate !== undefined ? '%' : ''}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Win Rate</div>
                                </div>
                                <div className="text-center">
                                  <div className={`text-2xl font-bold ${isBotRunning ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                    {formatNumber(analytics?.keyStatistics?.profitFactor, 2)}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Profit Factor</div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )) || (
                          <div className="col-span-2 text-center text-muted-foreground py-8">
                            <Target className="h-12 w-12 mx-auto mb-2" />
                            <p>No Confluence strategies configured</p>
                          </div>
                        )}
                      </div>
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="performance" className="space-y-4">
                    <ErrorBoundary widgetName="Strategy Performance" fallback={<div className="p-4 border rounded-lg bg-muted/50">Strategy Performance unavailable</div>}>
                      <Card>
                        <CardHeader>
                          <CardTitle>Strategy Performance Analytics</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
                            <div className="text-center text-muted-foreground">
                              <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                              <p>Performance charts will be displayed here</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </ErrorBoundary>
                  </TabsContent>
                </Tabs>
              </section>
            </div>
          </React.Suspense>
        );
      case "history":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <ErrorBoundary widgetName="Event Log" fallback={<div className="p-4 border rounded-md bg-muted">Event Log unavailable</div>}>
              <EventLogWidget events={logEvents} />
            </ErrorBoundary>
          </React.Suspense>
        );
      case "trading":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <div className="space-y-6">
              {/* Header Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h1 className="text-3xl font-bold tracking-tight">Trading Center</h1>
                  <Badge variant={state.connectionStatus === 'connected' ? 'default' : 'destructive'} className="gap-2 bg-green-500/20 text-green-400 border-none">
                    <Wifi className="h-4 w-4" />
                    {state.connectionStatus === 'connected' ? 'Live Feed Active' : 'Feed Disconnected'}
                  </Badge>
                </div>
                <p className="text-muted-foreground text-base">
                  Execute trades, manage positions, and monitor market data in real-time.
                </p>
              </div>

              {/* Trading Mode Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Trading Configuration
                </h2>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <BrainCircuit className="h-6 w-6 text-muted-foreground" />
                        <div className="space-y-0.5">
                          <Label htmlFor="trading-mode" className="text-base font-semibold">
                            {state.tradingConfiguration.tradingMode === 'Fully-Automated' ? "Fully Automated Mode" : "Semi-Automated Mode"}
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            {state.tradingConfiguration.tradingMode === 'Fully-Automated' 
                              ? "Automatic execution - No manual approval required"
                              : "Manual approval required for all trades."}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">Semi-Automated</span>
                        <Switch
                          id="trading-mode"
                          checked={state.tradingConfiguration.tradingMode === 'Fully-Automated'}
                          onCheckedChange={(isAutomated) => {
                            const newMode = isAutomated ? "live" : "simulation";
                            setTradingMode(newMode);
                          }}
                          aria-label="Toggle trading mode"
                          disabled={state.connectionStatus !== 'connected'}
                        />
                        <span className="text-sm">Fully-Automated</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* Market Analysis Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Market Analysis
                </h2>
                <ErrorBoundary widgetName="Charting Dashboard" fallback={<div className="p-4 border rounded-lg bg-muted/50">Charting Dashboard unavailable</div>}>
                  <Suspense fallback={<div className="h-96 bg-muted/50 rounded-lg animate-pulse" />}>
                    <ChartingDashboard />
                  </Suspense>
            </ErrorBoundary>
              </section>

              {/* Core Trading Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Core Trading
                </h2>
                <Tabs defaultValue="signals" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                    <TabsTrigger value="signals" className="flex items-center gap-2">
                      <Zap className="h-4 w-4" />
                      <span className="hidden sm:inline">Live Signals</span>
                      <span className="sm:hidden">Signals</span>
                    </TabsTrigger>
                    <TabsTrigger value="executor" className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      <span className="hidden sm:inline">Trade Executor</span>
                      <span className="sm:hidden">Executor</span>
                    </TabsTrigger>
                    <TabsTrigger value="positions" className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      <span className="hidden sm:inline">Positions</span>
                      <span className="sm:hidden">Positions</span>
                    </TabsTrigger>
                    <TabsTrigger value="orders" className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4" />
                      <span className="hidden sm:inline">Orders</span>
                      <span className="sm:hidden">Orders</span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="signals" className="space-y-4">
                    <ErrorBoundary widgetName="Live Signals" fallback={<div className="p-4 border rounded-lg bg-muted/50">Live Signals unavailable</div>}>
                      <LiveSignalsWidget 
                        signals={signals} 
                        onApproveTrade={approveTrade} 
                        onRejectTrade={rejectTrade} 
                        tradingMode={state.tradingConfiguration.tradingMode} 
                      />
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="executor" className="space-y-4">
                    <ErrorBoundary widgetName="Trade Executor" fallback={<div className="p-4 border rounded-lg bg-muted/50">Trade Executor unavailable</div>}>
                      <AdvancedTradeExecutor
                        signals={signals}
                        onExecuteTrade={(tradeData) => console.log('Executing trade:', tradeData)}
                        onCloseTrade={handleCloseTrade}
                        onModifyTrade={(tradeId, modifications) => console.log('Modifying trade:', tradeId, modifications)}
                      />
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="positions" className="space-y-4">
                    <ErrorBoundary widgetName="Position Manager" fallback={<div className="p-4 border rounded-lg bg-muted/50">Position Manager unavailable</div>}>
                      <PositionManager
                        trades={trades}
                        onCloseTrade={handleCloseTrade}
                        onModifyTrade={(tradeId, modifications) => console.log('Modifying trade:', tradeId, modifications)}
                        onClosePartial={(tradeId, percentage) => console.log('Partial close:', tradeId, percentage)}
                      />
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="orders" className="space-y-4">
                    <div className="space-y-4">
                      <ErrorBoundary widgetName="Order Management" fallback={<div className="p-4 border rounded-lg bg-muted/50">Order Management unavailable</div>}>
                        <Suspense fallback={<div className="h-64 bg-muted/50 rounded-lg animate-pulse" />}>
                          <EnhancedOrderManagementDashboard />
                        </Suspense>
                      </ErrorBoundary>
                      <ErrorBoundary widgetName="Order Execution" fallback={<div className="p-4 border rounded-lg bg-muted/50">Order Execution unavailable</div>}>
                        <Suspense fallback={<div className="h-64 bg-muted/50 rounded-lg animate-pulse" />}>
                          <OrderExecutionEngine />
                        </Suspense>
                      </ErrorBoundary>
                    </div>
                  </TabsContent>
                </Tabs>
              </section>

              {/* Advanced Features Section */}
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5" />
                  Advanced Features
                </h2>
                <Tabs defaultValue="market-data" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                    <TabsTrigger value="market-data" className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      <span className="hidden sm:inline">Market Data</span>
                      <span className="sm:hidden">Market</span>
                    </TabsTrigger>
                    <TabsTrigger value="risk" className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      <span className="hidden sm:inline">Risk Management</span>
                      <span className="sm:hidden">Risk</span>
                    </TabsTrigger>
                    <TabsTrigger value="automation" className="flex items-center gap-2">
                      <Bot className="h-4 w-4" />
                      <span className="hidden sm:inline">Automation</span>
                      <span className="sm:hidden">Auto</span>
                    </TabsTrigger>
                    <TabsTrigger value="ai-trading" className="flex items-center gap-2">
                      <BrainCircuit className="h-4 w-4" />
                      <span className="hidden sm:inline">AI Trading</span>
                      <span className="sm:hidden">AI</span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="market-data" className="space-y-4">
                    <ErrorBoundary widgetName="Market Data" fallback={<div className="p-4 border rounded-lg bg-muted/50">Market Data unavailable</div>}>
                      <Suspense fallback={<div className="h-64 bg-muted/50 rounded-lg animate-pulse" />}>
                        <MarketDataDashboard features={{}} />
                      </Suspense>
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="risk" className="space-y-4">
                    <div className="space-y-4">
                      <ErrorBoundary widgetName="Risk Management" fallback={<div className="p-4 border rounded-lg bg-muted/50">Risk Management unavailable</div>}>
                        <RiskManagementDashboard
                          trades={trades}
                          accountStatus={state.accountStatus}
                          onUpdateRiskSettings={(settings) => console.log('Updating risk settings:', settings)}
                        />
                      </ErrorBoundary>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <ErrorBoundary widgetName="Risk Monitoring" fallback={<div className="p-4 border rounded-lg bg-muted/50">Risk Monitoring unavailable</div>}>
                          <Suspense fallback={<div className="h-64 bg-muted/50 rounded-lg animate-pulse" />}>
                            <RiskMonitoringWidget />
                          </Suspense>
                        </ErrorBoundary>
                        <ErrorBoundary widgetName="Portfolio Risk" fallback={<div className="p-4 border rounded-lg bg-muted/50">Portfolio Risk unavailable</div>}>
                          <Suspense fallback={<div className="h-64 bg-muted/50 rounded-lg animate-pulse" />}>
                            <PortfolioRiskAnalytics />
                          </Suspense>
                        </ErrorBoundary>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="automation" className="space-y-4">
                    <ErrorBoundary widgetName="Trading Automation" fallback={<div className="p-4 border rounded-lg bg-muted/50">Trading Automation unavailable</div>}>
                      <Suspense fallback={<div className="h-64 bg-muted/50 rounded-lg animate-pulse" />}>
                        <AITradingAutomationDashboard />
                      </Suspense>
                    </ErrorBoundary>
                  </TabsContent>

                  <TabsContent value="ai-trading" className="space-y-4">
                    <ErrorBoundary widgetName="AI Trading" fallback={<div className="p-4 border rounded-lg bg-muted/50">AI Trading unavailable</div>}>
                      <Suspense fallback={<div className="h-64 bg-muted/50 rounded-lg animate-pulse" />}>
                        <AITradingAutomationDashboard />
                      </Suspense>
                    </ErrorBoundary>
                  </TabsContent>
                </Tabs>
              </section>
            </div>
          </React.Suspense>
        );
      case "performance":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <ErrorBoundary widgetName="Trading Performance" fallback={<div className="p-4 border rounded-lg bg-muted/50">Performance Dashboard unavailable</div>}>
              <TradingPerformanceDashboard />
            </ErrorBoundary>
          </React.Suspense>
        );
      case "health":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <div className="space-y-6">
              <SystemHealthWidget />
              <MT5MonitoringWidget 
                data={{
                  health: {
                    connected: isBotRunning && mt5Status === 'online',
                    health_score: isBotRunning && mt5Status === 'online' ? 100 : 0,
                    error_rate: isBotRunning && mt5Status === 'online' ? 0 : 100,
                    latency_ms: isBotRunning && mt5Status === 'online' ? 50 : 1000,
                    uptime_seconds: isBotRunning && mt5Status === 'online' ? 3600 : 0,
                    auto_reconnect_enabled: true,
                    connection_attempts: 1,
                    success_count: isBotRunning && mt5Status === 'online' ? 1 : 0,
                    error_count: isBotRunning && mt5Status === 'online' ? 0 : 1
                  },
                  account: {
                    balance: isBotRunning ? (accountStatus?.balance || 0) : 0,
                    equity: isBotRunning ? (accountStatus?.equity || 0) : 0,
                    margin: isBotRunning ? (accountStatus?.margin || 0) : 0,
                    free_margin: isBotRunning ? (accountStatus?.freeMargin || 0) : 0,
                    margin_level: isBotRunning ? (accountStatus?.marginLevel || 0) : 0,
                    currency: 'USD',
                    leverage: 100,
                    total_positions: isBotRunning ? 0 : 0,
                    total_orders: isBotRunning ? 0 : 0
                  },
                  performance: {
                    total_trades: isBotRunning ? (analytics?.keyStatistics?.totalTrades || 0) : 0,
                    winning_trades: isBotRunning ? Math.round((analytics?.keyStatistics?.totalTrades || 0) * parseFloat(analytics?.keyStatistics?.winRate?.replace('%', '') || '0') / 100) : 0,
                    losing_trades: isBotRunning ? Math.round((analytics?.keyStatistics?.totalTrades || 0) * (100 - parseFloat(analytics?.keyStatistics?.winRate?.replace('%', '') || '0')) / 100) : 0,
                    win_rate: isBotRunning ? parseFloat(analytics?.keyStatistics?.winRate?.replace('%', '') || '0') : 0,
                    average_win: isBotRunning ? (analytics?.keyStatistics?.bestTrade ? parseFloat(analytics.keyStatistics.bestTrade.replace('$', '')) : 0) : 0,
                    average_loss: isBotRunning ? (analytics?.keyStatistics?.worstTrade ? parseFloat(analytics.keyStatistics.worstTrade.replace('$', '')) : 0) : 0,
                    profit_factor: isBotRunning ? (analytics?.keyStatistics?.profitFactor || 0) : 0,
                    total_pnl: isBotRunning ? (analytics?.keyStatistics?.profitFactor || 0) : 0,
                    daily_pnl: isBotRunning ? (analytics?.keyStatistics?.profitFactor || 0) : 0,
                    max_drawdown: isBotRunning ? parseFloat(analytics?.keyStatistics?.maxDrawdown?.replace('%', '') || '0') : 0
                  },
                  active_symbols: ['Volatility 75 Index']
                }}
                onRefresh={() => {
                  // Trigger refresh of app state
                  console.log('Refreshing MT5 data...');
                }}
                onReconnect={() => {
                  // Trigger reconnection
                  console.log('Reconnecting to MT5...');
                }}
                isLoading={false}
              />
            </div>
          </React.Suspense>
        );
      case "analytics":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <ErrorBoundary widgetName="Advanced Analytics" fallback={<div className="p-4 border rounded-lg bg-muted/50">Analytics Dashboard unavailable</div>}>
            <AdvancedAnalyticsDashboard />
            </ErrorBoundary>
          </React.Suspense>
        );
      case "settings":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <div className="space-y-6">
              <SettingsDashboard />
              <TelegramTestWidget />
            </div>
          </React.Suspense>
        );
      case "collaboration":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <CollaborationWidget />
          </React.Suspense>
        );
      case "security":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <SecurityDashboard />
          </React.Suspense>
        );
      case "profile":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <UserProfile />
          </React.Suspense>
        );
      case "audit":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <AuditLog />
          </React.Suspense>
        );
      case "stress-testing":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <StressTestingDashboard />
          </React.Suspense>
        );
              case "criteria-builder":
          return (
            <React.Suspense fallback={<LoadingFallback />}>
              <CriteriaBuilder
                onSave={(criteria) => {
                  console.log('Criteria saved:', criteria);
                  setActiveView('automation');
                }}
                onCancel={() => setActiveView('automation')}
              />
            </React.Suspense>
          );
        case "model-management":
          return (
            <React.Suspense fallback={<LoadingFallback />}>
              <ErrorBoundary widgetName="Enhanced Model Management" fallback={<div className="p-4 border rounded-lg bg-muted/50">Model Management unavailable</div>}>
                <EnhancedModelManagementDashboard />
              </ErrorBoundary>
            </React.Suspense>
          );
        case "current-model":
          return (
            <React.Suspense fallback={<LoadingFallback />}>
              <ErrorBoundary widgetName="Current Model Display" fallback={<div className="p-4 border rounded-lg bg-muted/50">Current Model unavailable</div>}>
                <CurrentModelDisplay />
              </ErrorBoundary>
            </React.Suspense>
          );
        case "system-health":
          return (
            <React.Suspense fallback={<LoadingFallback />}>
              <ErrorBoundary widgetName="System Health" fallback={<div className="p-4 border rounded-lg bg-muted/50">System Health unavailable</div>}>
                <SystemHealthDashboard />
              </ErrorBoundary>
            </React.Suspense>
          );
              case "backtesting":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <BacktestingDashboard />
          </React.Suspense>
        );
      case "simulation":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <SimulationDashboard />
          </React.Suspense>
        );
      case "mobile-ai":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <MobileAITradingInterface />
          </React.Suspense>
        );
      case "mobile-notifications":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <MobileNotificationCenter />
          </React.Suspense>
        );
      case "mobile-analytics":
        return (
          <React.Suspense fallback={<LoadingFallback />}>
            <MobileAnalyticsDashboard />
          </React.Suspense>
        );
        case "model-upload":
          return (
            <React.Suspense fallback={<LoadingFallback />}>
              <ModelUploadDialog
                onUpload={() => setActiveView('model-management')}
                onCancel={() => setActiveView('model-management')}
              />
            </React.Suspense>
          );
      default:
        return (
          <div className="text-center py-8">
            <h2 className="text-2xl font-semibold text-muted-foreground">Select a view from the sidebar</h2>
          </div>
        );
    }
  };

  // Show mobile dashboard for mobile devices
  if (shouldShowMobileMenu()) {
    return (
      <React.Suspense fallback={<LoadingFallback />}>
        <MobileDashboard />
      </React.Suspense>
    );
  }

  return (
    <TooltipProvider>
      <div 
        className="flex h-screen bg-background"
        onClick={() => setContextMenu(null)}
      >
        <Sidebar 
          className={`hidden md:flex transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-64'}`}
          collapsible="icon"
        >
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
              {!sidebarCollapsed && <span className="font-semibold">NeuraTradic</span>}
            </div>
            {!sidebarCollapsed && (
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  data-search-input
                  placeholder="Search navigation... (Ctrl+K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      addToSearchHistory(searchQuery.trim());
                    }
                  }}
                  className="pl-10 pr-10 h-8 text-sm"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                    onClick={() => setSearchQuery("")}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            )}
          </SidebarHeader>
          <SidebarContent>
            {/* Show favorites and recent sections when not searching */}
            {!searchQuery && (
              <>
                {favoritesSection && (
                  <>
                    <SidebarGroup>
                      {!sidebarCollapsed && <SidebarGroupLabel>{favoritesSection.group}</SidebarGroupLabel>}
            <SidebarMenu>
                        {favoritesSection.items.map(item => createMenuItem(item.view, item.icon, item.label, item.tooltip))}
            </SidebarMenu>
                    </SidebarGroup>
            <SidebarSeparator />
                  </>
                )}
                
                {recentSection && (
                  <>
            <SidebarGroup>
                      {!sidebarCollapsed && <SidebarGroupLabel>{recentSection.group}</SidebarGroupLabel>}
              <SidebarMenu>
                        {recentSection.items.map(item => createMenuItem(item.view, item.icon, item.label, item.tooltip))}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarSeparator />
                  </>
                )}
              </>
            )}

            {/* Regular navigation groups */}
            {filteredNavigation.map((group, groupIndex) => (
              <React.Fragment key={group.group}>
                <SidebarGroup>
                  {!sidebarCollapsed && <SidebarGroupLabel>{group.group}</SidebarGroupLabel>}
            <SidebarMenu>
                    {group.items.map(item => createMenuItem(item.view, item.icon, item.label, item.tooltip))}
                  </SidebarMenu>
                </SidebarGroup>
                {groupIndex < filteredNavigation.length - 1 && <SidebarSeparator />}
              </React.Fragment>
            ))}
            
            {filteredNavigation.length === 0 && searchQuery && (
              <div className="p-4 text-center text-muted-foreground">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No results found for &quot;{searchQuery}&quot;</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => setSearchQuery("")}
                >
                  Clear search
                </Button>
              </div>
            )}
          </SidebarContent>
          <SidebarFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <Power className="h-4 w-4 mr-2" />
                  Emergency Stop
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Emergency Stop</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will immediately stop all trading activities and close all positions. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={emergencyStop} className="bg-destructive text-destructive-foreground">
                    Emergency Stop
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <DashboardHeader 
            onMenuClick={() => setMobileSidebarOpen(true)}
            onSidebarToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
            sidebarCollapsed={sidebarCollapsed}
          />
          
          <main className="flex-1 overflow-auto p-6">
            <div className="mb-4">
              <BreadcrumbNavigation 
                items={getBreadcrumbItems()}
                onNavigate={setActiveView}
              />
            </div>
            {renderContent()}
          </main>
        </div>
        
        {/* Context Menu */}
        {contextMenu && (
          <NavigationContextMenu
            view={contextMenu.view}
            label={contextMenu.label}
            isFavorite={preferences.favoriteViews.includes(contextMenu.view)}
            onToggleFavorite={toggleFavorite}
            onRemoveFromRecent={removeFromRecent}
            onClose={() => setContextMenu(null)}
            position={contextMenu.position}
          />
        )}
      </div>
    </TooltipProvider>
  );
}
