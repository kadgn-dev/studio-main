
"use client";

import React, { useMemo, useState } from "react";

import dynamic from "next/dynamic";

import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target, 
  BarChart3, 
  PieChart as PieChartIcon,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react";
import {
  CartesianGrid,
  AreaChart,
  Area,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
  Pie,
  PieChart
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { ChartContainer, ChartTooltipContent, ChartLegend, ChartLegendContent } from "./ui/chart";

import type { ChartConfig} from "./ui/chart";
import type { PnLDataPoint, KeyStatistics, EquityDataPoint, PieChartDataPoint, Trade } from "@/types";



// Dynamic import for heavy chart components with SSR disabled
const DynamicPnLMonitoringWidget = dynamic(() => import("./pnl-monitoring-widget"), { ssr: false });

const KeyStatisticsWidget = ({ stats }: { stats: KeyStatistics }) => {
  const getStatColor = (value: string | number) => {
    if (typeof value === 'string') {
      if (value.startsWith('+') || (value.endsWith('%') && parseFloat(value) > 0)) return 'text-green-400';
      if (value.startsWith('-')) return 'text-red-400';
    }
    if (typeof value === 'number' && value >= 0) return 'text-green-400';
    if (typeof value === 'number' && value < 0) return 'text-red-400';
    return '';
  };

  const getStatIcon = (key: string) => {
    switch (key) {
      case 'totalTrades': return <Activity className="h-4 w-4" />;
      case 'winRate': return <Target className="h-4 w-4" />;
      case 'profitFactor': return <TrendingUp className="h-4 w-4" />;
      case 'maxDrawdown': return <TrendingDown className="h-4 w-4" />;
      case 'sharpeRatio': return <BarChart3 className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Key Statistics
        </CardTitle>
        <CardDescription>Performance metrics and trading statistics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                {getStatIcon(key)}
                <span className="text-sm font-medium">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
              </div>
              <Badge variant={getStatColor(value).includes('green') ? 'default' : getStatColor(value).includes('red') ? 'destructive' : 'secondary'}>
                <span className={`font-bold ${getStatColor(value)}`}>{value}</span>
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

const equityChartConfig = {
  equity: {
    label: "Equity ($)",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;


const EquityCurveWidget = ({ data }: { data: EquityDataPoint[] }) => {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | 'ALL'>('ALL');
  
  const filteredData = useMemo(() => {
    if (timeframe === 'ALL') return data;
    
    const now = new Date();
    const cutoff = new Date();
    
    switch (timeframe) {
      case '1D':
        cutoff.setDate(now.getDate() - 1);
        break;
      case '1W':
        cutoff.setDate(now.getDate() - 7);
        break;
      case '1M':
        cutoff.setMonth(now.getMonth() - 1);
        break;
    }
    
    return data.filter(point => new Date(point.date) >= cutoff);
  }, [data, timeframe]);

  const performanceMetrics = useMemo(() => {
    if (!filteredData.length) return null;
    
    const startEquity = filteredData[0]?.equity || 0;
    const endEquity = filteredData[filteredData.length - 1]?.equity || 0;
    const maxEquity = Math.max(...filteredData.map(d => d.equity));
    const minEquity = Math.min(...filteredData.map(d => d.equity));
    
    const totalReturn = ((endEquity - startEquity) / startEquity) * 100;
    const maxDrawdown = ((maxEquity - minEquity) / maxEquity) * 100;
    
    return {
      totalReturn,
      maxDrawdown,
      startEquity,
      endEquity,
      maxEquity,
      minEquity
    };
  }, [filteredData]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Equity Curve
            </CardTitle>
            <CardDescription>Portfolio value over time</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {['1D', '1W', '1M', 'ALL'].map((tf) => (
              <Button
                key={tf}
                variant={timeframe === tf ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeframe(tf as any)}
              >
                {tf}
              </Button>
            ))}
          </div>
        </div>
        {performanceMetrics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="text-center">
              <div className="text-lg font-bold text-primary">
                {performanceMetrics.totalReturn.toFixed(2)}%
              </div>
              <div className="text-xs text-muted-foreground">Total Return</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-orange-600">
                {performanceMetrics.maxDrawdown.toFixed(2)}%
              </div>
              <div className="text-xs text-muted-foreground">Max Drawdown</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                ${performanceMetrics.maxEquity.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Peak Equity</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">
                ${performanceMetrics.endEquity.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Current Equity</div>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent>
         <ChartContainer config={equityChartConfig} className="h-[350px] w-full">
            <AreaChart
                accessibilityLayer
                data={filteredData}
                margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
            >
                <defs>
                    <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-equity)" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="var(--color-equity)" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                    width={80}
                />
                <Tooltip
                    cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 2, strokeDasharray: '3 3' }}
                    content={<ChartTooltipContent indicator="line" />}
                />
                <Area 
                    type="monotone" 
                    dataKey="equity"
                    stroke="var(--color-equity)" 
                    fillOpacity={1} 
                    fill="url(#colorEquity)"
                    strokeWidth={2}
                />
            </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

const PieChartWidget = ({ title, data, chartConfig, icon }: { title: string; data: any[], chartConfig: ChartConfig, icon?: React.ReactNode }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  return (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {icon}
              {title}
            </CardTitle>
            <CardDescription>Total: {total} trades</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
             <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square h-[280px]"
            >
                <PieChart>
                    <Tooltip 
                      content={<ChartTooltipContent nameKey="value" hideLabel />}
                      formatter={(value: number, name: string) => [
                        `${value} (${((value / total) * 100).toFixed(1)}%)`,
                        name
                      ]}
                    />
                    <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        strokeWidth={5}
                    >
                         {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Pie>
                     <ChartLegend
                        content={<ChartLegendContent nameKey="name" layout="vertical" verticalAlign="middle" payload={[]} />}
                        
                    />
                </PieChart>
            </ChartContainer>
        </CardContent>
    </Card>
  );
};

const setupDistributionChartConfig = {
    value: { label: "Setups" },
    BOS: { label: "BOS", color: "hsl(var(--chart-1))" },
    CHOCH: { label: "CHOCH", color: "hsl(var(--chart-2))" },
    "OB Bounce": { label: "OB Bounce", color: "hsl(var(--chart-3))" },
    "FVG Fill": { label: "FVG Fill", color: "hsl(var(--chart-4))" },
} satisfies ChartConfig;

const tradeOutcomesChartConfig = {
    value: { label: "Outcomes" },
    TP1: { label: "TP1", color: "hsl(var(--chart-1))" },
    TP2: { label: "TP2", color: "hsl(var(--chart-2))" },
    TP3: { label: "TP3", color: "hsl(var(--chart-3))" },
    SL: { label: "SL", color: "hsl(var(--chart-5))" },
} satisfies ChartConfig;


// Enhanced Performance Insights Component
const PerformanceInsightsWidget = ({ stats, trades }: { stats: KeyStatistics, trades: Trade[] }) => {
  const insights = useMemo(() => {
    const insights = [];
    
    // Win rate analysis
    const winRate = parseFloat(stats.winRate.replace('%', ''));
    if (winRate > 70) {
      insights.push({
        type: 'success',
        icon: <CheckCircle className="h-4 w-4" />,
        title: 'Excellent Win Rate',
        message: `Your ${winRate}% win rate is above the 70% threshold, indicating strong strategy performance.`
      });
    } else if (winRate < 50) {
      insights.push({
        type: 'warning',
        icon: <AlertTriangle className="h-4 w-4" />,
        title: 'Low Win Rate',
        message: `Your ${winRate}% win rate is below 50%. Consider reviewing your entry criteria.`
      });
    }
    
    // Profit factor analysis
    if (stats.profitFactor > 2.0) {
      insights.push({
        type: 'success',
        icon: <TrendingUp className="h-4 w-4" />,
        title: 'Strong Profit Factor',
        message: `Your profit factor of ${stats.profitFactor} indicates profitable trading.`
      });
    } else if (stats.profitFactor < 1.2) {
      insights.push({
        type: 'warning',
        icon: <AlertTriangle className="h-4 w-4" />,
        title: 'Low Profit Factor',
        message: `Your profit factor of ${stats.profitFactor} suggests room for improvement.`
      });
    }
    
    // Drawdown analysis
    const maxDrawdown = parseFloat(stats.maxDrawdown.replace('%', ''));
    if (maxDrawdown > 10) {
      insights.push({
        type: 'error',
        icon: <AlertTriangle className="h-4 w-4" />,
        title: 'High Drawdown',
        message: `Your ${maxDrawdown}% max drawdown is concerning. Consider reducing position sizes.`
      });
    }
    
    // Trade frequency analysis
    if (stats.totalTrades > 100) {
      insights.push({
        type: 'info',
        icon: <Activity className="h-4 w-4" />,
        title: 'Active Trading',
        message: `You've executed ${stats.totalTrades} trades, showing good market participation.`
      });
    }
    
    return insights;
  }, [stats, trades]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Performance Insights
        </CardTitle>
        <CardDescription>AI-powered analysis of your trading performance</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {insights.length > 0 ? (
            insights.map((insight, index) => (
              <div key={index} className={`p-3 rounded-lg border-l-4 ${
                insight.type === 'success' ? 'bg-green-50 border-green-500 dark:bg-green-950' :
                insight.type === 'warning' ? 'bg-yellow-50 border-yellow-500 dark:bg-yellow-950' :
                insight.type === 'error' ? 'bg-red-50 border-red-500 dark:bg-red-950' :
                'bg-blue-50 border-blue-500 dark:bg-blue-950'
              }`}>
                <div className="flex items-start gap-2">
                  <div className={`${
                    insight.type === 'success' ? 'text-green-600' :
                    insight.type === 'warning' ? 'text-yellow-600' :
                    insight.type === 'error' ? 'text-red-600' :
                    'text-blue-600'
                  }`}>
                    {insight.icon}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{insight.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">{insight.message}</div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-4">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No insights available yet. Keep trading to generate performance analysis.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

interface AnalyticsViewProps {
  pnlData: PnLDataPoint[];
  equityCurve: EquityDataPoint[];
  keyStatistics: KeyStatistics;
  setupDistribution: PieChartDataPoint[];
  tradeOutcomes: PieChartDataPoint[];
  trades?: Trade[];
}

export default function AnalyticsView({pnlData, equityCurve, keyStatistics, setupDistribution, tradeOutcomes, trades = []}: AnalyticsViewProps) {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Performance Analytics</h1>
          <p className="text-muted-foreground">Comprehensive trading performance analysis and insights</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <EquityCurveWidget data={equityCurve} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <React.Suspense fallback={<div className="h-64 bg-muted animate-pulse rounded-lg" />}>
                <DynamicPnLMonitoringWidget pnlData={pnlData} />
              </React.Suspense>
            </div>
            <KeyStatisticsWidget stats={keyStatistics} />
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <EquityCurveWidget data={equityCurve} />
          </div>
          <div className="grid grid-cols-1 gap-6">
            <React.Suspense fallback={<div className="h-64 bg-muted animate-pulse rounded-lg" />}>
              <DynamicPnLMonitoringWidget pnlData={pnlData} />
            </React.Suspense>
          </div>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PieChartWidget 
              title="Setup Distribution" 
              data={setupDistribution} 
              chartConfig={setupDistributionChartConfig}
              icon={<PieChartIcon className="h-5 w-5" />}
            />
            <PieChartWidget 
              title="Trade Outcomes" 
              data={tradeOutcomes} 
              chartConfig={tradeOutcomesChartConfig}
              icon={<Target className="h-5 w-5" />}
            />
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PerformanceInsightsWidget stats={keyStatistics} trades={trades} />
            <KeyStatisticsWidget stats={keyStatistics} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
