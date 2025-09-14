

"use client";

import React, { useState, useMemo, useEffect, Suspense, lazy } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppState } from "@/hooks/use-app-state";
import { APIService } from "@/lib/api";
import { 
  automatedTradingService
} from '@/services/automated-trading-service';

import LiveSignalsWidget from "./live-trades-widget";
import { AdvancedTradeExecutor } from "./trading/advanced-trade-executor";
import { PositionManager } from "./trading/position-manager";
import { RiskManagementDashboard } from "./trading/risk-management-dashboard";

// Lazy load heavy components
const EnhancedOrderManagementDashboard = lazy(() => import("./orders/enhanced-order-management-dashboard"));
const OrderExecutionEngine = lazy(() => import("./orders/order-execution-engine"));
const MarketDataDashboard = lazy(() => import("./market-data/market-data-dashboard"));
const ChartingDashboard = lazy(() => import("./charting/charting-dashboard"));
const RiskMonitoringWidget = lazy(() => import("./risk/risk-monitoring-widget"));
const PortfolioRiskAnalytics = lazy(() => import("./risk/portfolio-risk-analytics"));
const DerivSyntheticDashboard = lazy(() => import("./deriv-synthetic/deriv-synthetic-dashboard"));
const SyntheticInstrumentManagement = lazy(() => import("./deriv-synthetic/synthetic-instrument-management"));
const AITradingAutomationDashboard = lazy(() => import("./ai-trading/ai-trading-automation-dashboard"));
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

import type { Signal, PriceDataPoint, Strategy, AvailableSymbol, Trade } from "@/types";

import { Wifi, BrainCircuit, Zap, Activity, Shield, Target, ShoppingCart, TrendingUp, Bot, Settings, Play, CheckCircle, XCircle, Clock, Trash2 } from "lucide-react";



// Loading component for lazy-loaded components
const ComponentLoader = () => (
    <div className="flex items-center justify-center p-8">
        <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-sm text-muted-foreground">Loading component...</span>
        </div>
    </div>
);
import type {
  TradingCriteria,
  AutomationRule,
  AutomationEvent,
  AutomationStatistics
} from '@/services/automated-trading-service';


interface TradingViewProps {
    signals: Signal[];
    onApproveTrade: (signalId: string) => void;
    onRejectTrade: (signalId:string) => void;
    priceData: PriceDataPoint[];
    strategies: Strategy[];
    trades?: Trade[];
}


const LOCAL_STORAGE_KEY = 'tradevision-selected-symbol';

export default function TradingView({ signals, onApproveTrade, onRejectTrade, strategies, trades = [] }: TradingViewProps) {
    const { state, setTradingMode, dispatch } = useAppState();
    const tradingMode = state.tradingConfiguration.tradingMode;
    
    const [availableSymbols, setAvailableSymbols] = useState<AvailableSymbol[]>([]);
    const [selectedSymbol, setSelectedSymbol] = useState<string>("");
    
    // Automation state
    const [criteria, setCriteria] = useState<TradingCriteria[]>([]);
    const [rules, setRules] = useState<AutomationRule[]>([]);
    const [events, setEvents] = useState<AutomationEvent[]>([]);
    const [statistics, setStatistics] = useState<AutomationStatistics | null>(null);

    useEffect(() => {
        const getSymbols = async () => {
            const symbols = await APIService.get<AvailableSymbol[]>('symbols');
            const tradeableSymbols = strategies.flatMap(s => s.symbols);
            const available = (symbols || []).filter(s => s && s.value && tradeableSymbols.includes(s.value));
            setAvailableSymbols(available);

            const storedSymbol = typeof window !== "undefined" ? localStorage.getItem(LOCAL_STORAGE_KEY) : null;
            if (storedSymbol && tradeableSymbols.includes(storedSymbol)) {
                setSelectedSymbol(storedSymbol);
            } else if (tradeableSymbols.length > 0) {
                const initialSymbol = tradeableSymbols[0];
                setSelectedSymbol(initialSymbol);
                // Fetch initial price data for the first available symbol
                const initialPriceData = await APIService.get<PriceDataPoint[]>(`price?symbol=${initialSymbol}`);
                dispatch({ type: 'UPDATE_PRICE_DATA', payload: initialPriceData });
            }
        };
        getSymbols();
    }, [strategies]); // Remove dispatch from dependencies as it's stable

    // Load automation data
    useEffect(() => {
        const loadAutomationData = async () => {
            try {
                const [criteriaData, rulesData, eventsData, statisticsData] = await Promise.all([
                    automatedTradingService.getCriteria(),
                    automatedTradingService.getRules(),
                    automatedTradingService.getEvents(),
                    automatedTradingService.getStatistics()
                ]);
                
                setCriteria(criteriaData);
                setRules(rulesData);
                setEvents(eventsData);
                setStatistics(statisticsData);
            } catch (error) {
                console.error('Failed to load automation data:', error);
            }
        };
        
        loadAutomationData();
        
        // Subscribe to automation updates
        const unsubscribeCriteria = automatedTradingService.subscribe('criteria_updated', (data) => {
          if (Array.isArray(data)) {
            setCriteria(data as TradingCriteria[]);
          }
        });
        const unsubscribeRules = automatedTradingService.subscribe('rules_updated', (data) => {
          if (Array.isArray(data)) {
            setRules(data as AutomationRule[]);
          }
        });
        const unsubscribeEvents = automatedTradingService.subscribe('events_updated', (data) => {
          if (Array.isArray(data)) {
            setEvents(data as AutomationEvent[]);
          }
        });
        const unsubscribeStatistics = automatedTradingService.subscribe('statistics_updated', (data) => {
          if (typeof data === 'object' && data !== null && 'totalRules' in data) {
            setStatistics(data as unknown as AutomationStatistics);
          }
        });

        return () => {
            unsubscribeCriteria();
            unsubscribeRules();
            unsubscribeEvents();
            unsubscribeStatistics();
        };
    }, []);

    // Automation helper functions
    const toggleRule = async (ruleId: string, enabled: boolean) => {
        try {
            await automatedTradingService.toggleRule(ruleId, enabled);
        } catch (error) {
            console.error('Failed to toggle rule:', error);
        }
    };

    const executeRule = async (ruleId: string) => {
        try {
            await automatedTradingService.executeRule(ruleId);
        } catch (error) {
            console.error('Failed to execute rule:', error);
        }
    };

    const deleteRule = async (ruleId: string) => {
        try {
            await automatedTradingService.deleteRule(ruleId);
        } catch (error) {
            console.error('Failed to delete rule:', error);
        }
    };

    const deleteCriteria = async (criteriaId: string) => {
        try {
            await automatedTradingService.deleteCriteria(criteriaId);
        } catch (error) {
            console.error('Failed to delete criteria:', error);
        }
    };

    const recentEvents = events.slice(0, 10);

    useEffect(() => {
        if (selectedSymbol && typeof window !== "undefined") {
            localStorage.setItem(LOCAL_STORAGE_KEY, selectedSymbol);
            const fetchNewPriceData = async () => {
                // In a real app, you'd fetch data for the specific symbol.
                // We simulate this by calling our mock API again.
                const newPriceData = await APIService.get<PriceDataPoint[]>(`price?symbol=${selectedSymbol}`);
                // Replace the existing price data with the new data
                dispatch({ type: 'UPDATE_PRICE_DATA', payload: newPriceData });
            }
            fetchNewPriceData();
        }
    }, [selectedSymbol, dispatch]);


    const handleModeToggle = (isAutomated: boolean) => {
        const newMode = isAutomated ? "live" : "simulation";
        setTradingMode(newMode);
    }
    
    const filteredSignals = useMemo(() => {
        if (!selectedSymbol) return signals;
        return signals.filter(s => s.symbol === selectedSymbol);
    }, [signals, selectedSymbol]);


    // Trading action handlers
    const handleExecuteTrade = (tradeData: Record<string, unknown>) => {
        console.log('Executing trade:', tradeData);
        // Implement trade execution logic
    };

    const handleCloseTrade = (tradeId: string) => {
        console.log('Closing trade:', tradeId);
        // Implement trade closing logic
    };

    const handleModifyTrade = (tradeId: string, modifications: Record<string, unknown>) => {
        console.log('Modifying trade:', tradeId, modifications);
        // Implement trade modification logic
    };

    const handleClosePartial = (tradeId: string, percentage: number) => {
        console.log('Partial close:', tradeId, percentage);
        // Implement partial close logic
    };

    const handleUpdateRiskSettings = (settings: Record<string, unknown>) => {
        console.log('Updating risk settings:', settings);
        // Implement risk settings update logic
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <h1 className="text-3xl font-bold text-foreground">Trading Center</h1>
                     {availableSymbols.length > 0 && (
                        <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
                            <SelectTrigger className="w-[220px]">
                                <SelectValue placeholder="Select Symbol" />
                            </SelectTrigger>
                            <SelectContent>
                                {availableSymbols.map(symbol => (
                                    <SelectItem key={symbol.value} value={symbol.value}>{symbol.label || symbol.value}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </div>
                <Badge variant={state.connectionStatus === 'connected' ? 'default' : 'destructive'} className="gap-2 bg-green-500/20 text-green-400 border-none">
                   <Wifi className={`h-4 w-4`} />
                   {state.connectionStatus === 'connected' ? 'Live Feed Active' : 'Feed Disconnected'}
                </Badge>
            </div>
            
            <Suspense fallback={<ComponentLoader />}>
                <ChartingDashboard />
            </Suspense>

            <Card>
                <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <BrainCircuit className="h-6 w-6 text-muted-foreground" />
                        <div className="space-y-0.5">
                            <Label htmlFor="trading-mode" className="text-base font-semibold">
                                {tradingMode === 'Fully-Automated' ? "Fully Automated Mode" : "Semi-Automated Mode"}
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                {tradingMode === 'Fully-Automated' 
                                    ? "Automatic execution - No manual approval required"
                                    : "Manual approval required for all trades."}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">Semi-Automated</span>
                        <Switch
                            id="trading-mode"
                            checked={tradingMode === 'Fully-Automated'}
                            onCheckedChange={handleModeToggle}
                            aria-label="Toggle trading mode"
                            disabled={state.connectionStatus !== 'connected'}
                        />
                         <span className="text-sm">Fully-Automated</span>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="signals" className="w-full">
                <TabsList className="grid w-full grid-cols-9">
                    <TabsTrigger value="signals" className="flex items-center gap-2">
                        <Zap className="h-4 w-4" />
                        Live Signals
                    </TabsTrigger>
                    <TabsTrigger value="executor" className="flex items-center gap-2">
                        <Target className="h-4 w-4" />
                        Trade Executor
                    </TabsTrigger>
                    <TabsTrigger value="positions" className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        Positions
                    </TabsTrigger>
                    <TabsTrigger value="orders" className="flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4" />
                        Order Management
                    </TabsTrigger>
                    <TabsTrigger value="market-data" className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Market Data
                    </TabsTrigger>
                    <TabsTrigger value="risk" className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Risk Management
                    </TabsTrigger>
                    <TabsTrigger value="automation" className="flex items-center gap-2">
                        <Bot className="h-4 w-4" />
                        Automation
                    </TabsTrigger>
                    <TabsTrigger value="synthetic" className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Synthetic
                    </TabsTrigger>
                    <TabsTrigger value="ai-trading" className="flex items-center gap-2">
                        <BrainCircuit className="h-4 w-4" />
                        AI Trading
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="signals" className="space-y-6">
                    <LiveSignalsWidget 
                        signals={filteredSignals} 
                        onApproveTrade={onApproveTrade} 
                        onRejectTrade={onRejectTrade} 
                        tradingMode={tradingMode} 
                    />
                </TabsContent>

                <TabsContent value="executor" className="space-y-6">
                    <AdvancedTradeExecutor
                        signals={filteredSignals}
                        onExecuteTrade={handleExecuteTrade}
                        onCloseTrade={handleCloseTrade}
                        onModifyTrade={handleModifyTrade}
                    />
                </TabsContent>

                <TabsContent value="positions" className="space-y-6">
                    <PositionManager
                        trades={trades}
                        onCloseTrade={handleCloseTrade}
                        onModifyTrade={handleModifyTrade}
                        onClosePartial={handleClosePartial}
                    />
                </TabsContent>

                <TabsContent value="orders" className="space-y-6">
                    <div className="space-y-6">
                        <Suspense fallback={<ComponentLoader />}>
                            <EnhancedOrderManagementDashboard />
                        </Suspense>
                        <Suspense fallback={<ComponentLoader />}>
                            <OrderExecutionEngine />
                        </Suspense>
                    </div>
                </TabsContent>

                <TabsContent value="market-data" className="space-y-6">
                    <Suspense fallback={<ComponentLoader />}>
                        <MarketDataDashboard />
                    </Suspense>
                </TabsContent>


                <TabsContent value="risk" className="space-y-6">
                    <div className="space-y-6">
                        <RiskManagementDashboard
                            trades={trades}
                            accountStatus={state.accountStatus}
                            onUpdateRiskSettings={handleUpdateRiskSettings}
                        />
                        <Suspense fallback={<ComponentLoader />}>
                            <RiskMonitoringWidget />
                        </Suspense>
                        <Suspense fallback={<ComponentLoader />}>
                            <PortfolioRiskAnalytics />
                        </Suspense>
                    </div>
                </TabsContent>

                <TabsContent value="automation" className="space-y-6">
                    <div className="space-y-6">
                        {/* Automation Overview */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Active Rules</p>
                                            <p className="text-2xl font-bold">{rules.filter(r => r.enabled).length}</p>
                                        </div>
                                        <Bot className="h-8 w-8 text-blue-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Total Rules</p>
                                            <p className="text-2xl font-bold">{rules.length}</p>
                                        </div>
                                        <Settings className="h-8 w-8 text-green-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Trading Criteria</p>
                                            <p className="text-2xl font-bold">{criteria.length}</p>
                                        </div>
                                        <Target className="h-8 w-8 text-purple-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                                            <p className="text-2xl font-bold">
                                                {statistics ? `${(statistics.averageSuccessRate * 100).toFixed(1)}%` : '0%'}
                                            </p>
                                        </div>
                                        <CheckCircle className="h-8 w-8 text-orange-600" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Automation Tabs */}
                        <Tabs defaultValue="rules" className="space-y-4">
                            <TabsList>
                                <TabsTrigger value="rules">Automation Rules</TabsTrigger>
                                <TabsTrigger value="criteria">Trading Criteria</TabsTrigger>
                                <TabsTrigger value="events">Recent Events</TabsTrigger>
                                <TabsTrigger value="performance">Performance</TabsTrigger>
                            </TabsList>

                            {/* Automation Rules Tab */}
                            <TabsContent value="rules" className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    {rules.map((rule) => (
                                        <Card key={rule.id}>
                                            <CardHeader className="pb-3">
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="text-lg">{rule.name}</CardTitle>
                                                    <div className="flex items-center space-x-2">
                                                        <Switch
                                                            checked={rule.enabled}
                                                            onCheckedChange={(enabled) => toggleRule(rule.id, enabled)}
                                                        />
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => executeRule(rule.id)}
                                                        >
                                                            <Play className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => deleteRule(rule.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                                <CardDescription>{rule.description}</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span>Status:</span>
                                                        <Badge variant={rule.enabled ? "default" : "secondary"}>
                                                            {rule.enabled ? "Active" : "Inactive"}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span>Mode:</span>
                                                        <span>{rule.mode}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span>Created:</span>
                                                        <span>{new Date(rule.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* Trading Criteria Tab */}
                            <TabsContent value="criteria" className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    {criteria.map((criterion) => (
                                        <Card key={criterion.id}>
                                            <CardHeader className="pb-3">
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="text-lg">{criterion.name}</CardTitle>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => deleteCriteria(criterion.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                                <CardDescription>{criterion.description}</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span>Priority:</span>
                                                        <Badge variant="outline">{criterion.priority || 1}</Badge>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span>Enabled:</span>
                                                        <span>{criterion.enabled ? "Yes" : "No"}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span>Conditions:</span>
                                                        <span>{criterion.conditions.length}</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* Recent Events Tab */}
                            <TabsContent value="events" className="space-y-4">
                                <div className="space-y-4">
                                    {recentEvents.map((event) => (
                                        <Card key={event.id}>
                                            <CardContent className="p-4">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-3">
                                                        <div className={`p-2 rounded-full ${
                                                            event.eventType === 'EXECUTION_COMPLETED' ? 'bg-green-100' :
                                                            event.eventType === 'EXECUTION_FAILED' ? 'bg-red-100' :
                                                            'bg-blue-100'
                                                        }`}>
                                                            {event.eventType === 'EXECUTION_COMPLETED' ? <CheckCircle className="h-4 w-4 text-green-600" /> :
                                                             event.eventType === 'EXECUTION_FAILED' ? <XCircle className="h-4 w-4 text-red-600" /> :
                                                             <Clock className="h-4 w-4 text-blue-600" />}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{event.message}</p>
                                                            <p className="text-sm text-muted-foreground">
                                                                {new Date(event.timestamp).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Badge variant={event.eventType === 'EXECUTION_COMPLETED' ? 'default' : event.eventType === 'EXECUTION_FAILED' ? 'destructive' : 'secondary'}>
                                                        {event.eventType || 'info'}
                                                    </Badge>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* Performance Tab */}
                            <TabsContent value="performance" className="space-y-4">
                                {statistics && (
                                    <div className="grid gap-4">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <Card>
                                                <CardContent className="p-6">
                                                    <div className="text-center">
                                                        <p className="text-sm font-medium text-muted-foreground">Total Executions</p>
                                                        <p className="text-3xl font-bold">{statistics?.totalExecutions || 0}</p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardContent className="p-6">
                                                    <div className="text-center">
                                                        <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                                                        <p className="text-3xl font-bold text-green-600">
                                                            {(statistics.averageSuccessRate * 100).toFixed(1)}%
                                                        </p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardContent className="p-6">
                                                    <div className="text-center">
                                                        <p className="text-sm font-medium text-muted-foreground">Avg Execution Time</p>
                                                        <p className="text-3xl font-bold">{(statistics?.averageExecutionTime || 0).toFixed(2)}ms</p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </div>
                                )}
                            </TabsContent>
                        </Tabs>
                    </div>
                </TabsContent>

                <TabsContent value="synthetic" className="space-y-6">
                    <div className="space-y-6">
                        <Suspense fallback={<ComponentLoader />}>
                            <DerivSyntheticDashboard />
                        </Suspense>
                        <Suspense fallback={<ComponentLoader />}>
                            <SyntheticInstrumentManagement />
                        </Suspense>
                    </div>
                </TabsContent>

                <TabsContent value="ai-trading" className="space-y-6">
                    <Suspense fallback={<ComponentLoader />}>
                        <AITradingAutomationDashboard />
                    </Suspense>
                </TabsContent>
            </Tabs>
        </div>
    );
}
