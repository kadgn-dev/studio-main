
"use client"
import { useState } from "react";

import { LineChart, BarChart2, CandlestickChart } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ComposedChart } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import type { ChartConfig} from "@/components/ui/chart";
import type { PriceDataPoint } from "@/types";



const chartConfig = {
  price: {
    label: "Price ($)",
    color: "hsl(var(--chart-1))",
  },
  ohlc: {
    label: "Price",
  }
} satisfies ChartConfig;

type ChartType = "line" | "bar" | "candle";


interface AssetChartWidgetProps {
    priceData: PriceDataPoint[];
    assetName: string;
}

export default function AssetChartWidget({ priceData, assetName }: AssetChartWidgetProps) {
    const [chartType, setChartType] = useState<ChartType>("line");

    const latestPrice = priceData.length > 0 ? priceData[priceData.length - 1].close : 0;
    const priceChange = priceData.length > 1 ? latestPrice - priceData[priceData.length - 2].close : 0;
    const priceChangeColor = priceChange >= 0 ? 'text-green-400' : 'text-red-400';
    
    const yDomain = () => {
        if (priceData.length === 0) return [0, 1];
        const min = Math.min(...priceData.map(p => p.low));
        const max = Math.max(...priceData.map(p => p.high));
        const padding = (max - min) * 0.1;
        return [min - padding, max + padding];
    }

    const renderChart = () => {
        switch(chartType) {
            case 'bar':
                return (
                     <BarChart data={priceData}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis domain={yDomain()} tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `${typeof value === 'number' ? value.toFixed(4) : ''}`} width={80} />
                        <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent indicator="dot" />} />
                        <Bar dataKey="close" fill="var(--color-price)" />
                    </BarChart>
                );
            case 'candle':
                 return (
                    <ComposedChart data={priceData}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis domain={yDomain()} tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `${typeof value === 'number' ? value.toFixed(4) : ''}`} width={80} />
                        <Tooltip cursor={{ stroke: 'hsl(var(--border))' }} content={<ChartTooltipContent />} />
                        <Area dataKey="openClose" strokeWidth={0} activeDot={false} fill="none" />
                    </ComposedChart>
                 );
            case 'line':
            default:
                return (
                    <AreaChart data={priceData}>
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-price)" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="var(--color-price)" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis 
                            dataKey="time" 
                            tickLine={false} 
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value, index) => {
                                if (priceData.length <= 10) return value;
                                if (index % 5 === 0) return value;
                                return "";
                            }}
                        />
                        <YAxis
                            domain={yDomain()}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => `${typeof value === 'number' ? value.toFixed(4) : ''}`}
                            width={80}
                        />
                        <Tooltip
                            cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 2, strokeDasharray: '3 3' }}
                            content={<ChartTooltipContent indicator="line" />}
                        />
                        <Area 
                            type="monotone" 
                            dataKey="close"
                            stroke="var(--color-price)" 
                            fillOpacity={1} 
                            fill="url(#colorPrice)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                );
        }
    }


  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>{assetName || 'Asset Price Chart'}</CardTitle>
                <CardDescription>
                    Live Price: 
                    <span className={`font-bold ml-2 ${priceChangeColor}`}>
                        {latestPrice.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                    </span>
                </CardDescription>
            </div>
            <ToggleGroup type="single" value={chartType} onValueChange={(value: ChartType) => value && setChartType(value)} aria-label="Chart Type">
                <ToggleGroupItem value="line" aria-label="Line chart">
                    <LineChart className="h-4 w-4" />
                </ToggleGroupItem>
                <ToggleGroupItem value="bar" aria-label="Bar chart">
                    <BarChart2 className="h-4 w-4" />
                </ToggleGroupItem>
                <ToggleGroupItem value="candle" aria-label="Candlestick chart">
                    <CandlestickChart className="h-4 w-4" />
                </ToggleGroupItem>
            </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
            {renderChart()}
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
