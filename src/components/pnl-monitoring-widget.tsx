"use client"
import { useMemo, useState } from "react";

import { Activity } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, LineChart } from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

import type { ChartConfig} from "@/components/ui/chart";
import type { PnLDataPoint } from "@/types";



const chartConfig = {
  pnl: {
    label: "PnL ($)",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig;

interface PnLMonitoringWidgetProps {
    pnlData: PnLDataPoint[];
}

export default function PnLMonitoringWidget({pnlData}: PnLMonitoringWidgetProps) {
    const [chartType, setChartType] = useState<'area' | 'line'>('area');
    
    const metrics = useMemo(() => {
        if (!pnlData.length) return null;
        
        const totalPnl = pnlData[pnlData.length - 1].pnl;
        const maxPnl = Math.max(...pnlData.map(d => d.pnl));
        const minPnl = Math.min(...pnlData.map(d => d.pnl));
        const maxDrawdown = maxPnl - minPnl;
        
        // Calculate daily PnL change
        const lastPnl = pnlData[pnlData.length - 1]?.pnl || 0;
        const prevPnl = pnlData[pnlData.length - 2]?.pnl || 0;
        const dailyChange = lastPnl - prevPnl;
        const dailyChangePercent = prevPnl !== 0 ? (dailyChange / Math.abs(prevPnl)) * 100 : 0;
        
        // Calculate volatility (standard deviation of PnL changes)
        const changes = pnlData.slice(1).map((d, i) => d.pnl - pnlData[i].pnl);
        const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;
        const volatility = Math.sqrt(changes.reduce((a, b) => a + Math.pow(b - avgChange, 2), 0) / changes.length);
        
        return {
            totalPnl,
            maxPnl,
            minPnl,
            maxDrawdown,
            dailyChange,
            dailyChangePercent,
            volatility,
            isPositive: totalPnl >= 0,
            isDailyPositive: dailyChange >= 0
        };
    }, [pnlData]);

    if (!metrics) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        Profit & Loss
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-64 text-muted-foreground">
                        No P&L data available
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5" />
                            Profit & Loss
                        </CardTitle>
                        <CardDescription>
                            Real-time trading performance tracking
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant={chartType === 'area' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setChartType('area')}
                        >
                            Area
                        </Button>
                        <Button
                            variant={chartType === 'line' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setChartType('line')}
                        >
                            Line
                        </Button>
                    </div>
                </div>
                
                {/* Enhanced Metrics Display */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div className="text-center">
                        <div className={`text-2xl font-bold ${metrics.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                            {metrics.totalPnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                        </div>
                        <div className="text-xs text-muted-foreground">Total P&L</div>
                    </div>
                    <div className="text-center">
                        <div className={`text-lg font-bold ${metrics.isDailyPositive ? 'text-green-500' : 'text-red-500'}`}>
                            {metrics.dailyChange >= 0 ? '+' : ''}{metrics.dailyChange.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                        </div>
                        <div className="text-xs text-muted-foreground">Daily Change</div>
                    </div>
                    <div className="text-center">
                        <div className="text-lg font-bold text-orange-600">
                            {metrics.maxDrawdown.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                        </div>
                        <div className="text-xs text-muted-foreground">Max Drawdown</div>
                    </div>
                    <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">
                            {metrics.volatility.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                        </div>
                        <div className="text-xs text-muted-foreground">Volatility</div>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    {chartType === 'area' ? (
                        <AreaChart
                            data={pnlData}
                            margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--color-pnl)" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="var(--color-pnl)" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="time" 
                                tickLine={false} 
                                axisLine={false}
                                tickMargin={8}
                                tickFormatter={(value, index) => {
                                    if (pnlData.length <= 10) return value;
                                    if (index % 5 === 0) return value;
                                    return "";
                                }}
                            />
                            <YAxis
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
                                dataKey="pnl"
                                stroke="var(--color-pnl)" 
                                fillOpacity={1} 
                                fill="url(#colorPnl)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    ) : (
                        <LineChart
                            data={pnlData}
                            margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
                        >
                            <CartesianGrid vertical={false} strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="time" 
                                tickLine={false} 
                                axisLine={false}
                                tickMargin={8}
                                tickFormatter={(value, index) => {
                                    if (pnlData.length <= 10) return value;
                                    if (index % 5 === 0) return value;
                                    return "";
                                }}
                            />
                            <YAxis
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
                            <Line 
                                type="monotone" 
                                dataKey="pnl"
                                stroke="var(--color-pnl)" 
                                strokeWidth={3}
                                dot={{ fill: 'var(--color-pnl)', strokeWidth: 2, r: 4 }}
                                activeDot={{ r: 6, stroke: 'var(--color-pnl)', strokeWidth: 2 }}
                            />
                        </LineChart>
                    )}
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
