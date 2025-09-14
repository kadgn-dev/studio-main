"use client"

import React from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Globe,
  BarChart3,
  Volume2,
  Clock,
  Target
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import type { MarketOverview } from '@/services/market-data-service';

interface MarketOverviewWidgetProps {
  overview: MarketOverview;
  onSymbolClick?: (symbol: string) => void;
}

export function MarketOverviewWidget({ overview, onSymbolClick }: MarketOverviewWidgetProps) {
  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatPercentage = (value: number, decimals: number = 2) => {
    return `${formatNumber(value * 100, decimals)}%`;
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };

  const getMarketStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-red-100 text-red-800';
      case 'pre_market':
        return 'bg-yellow-100 text-yellow-800';
      case 'after_hours':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Market Status Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5" />
              <span>Market Overview</span>
            </div>
            <Badge className={getMarketStatusColor(overview.marketStatus)}>
              {overview.marketStatus.replace('_', ' ').toUpperCase()}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Total Symbols</p>
              <p className="text-2xl font-bold">{overview.totalSymbols}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Active Alerts</p>
              <p className="text-2xl font-bold">{overview.activeAlerts}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Market Indices</p>
              <p className="text-2xl font-bold">{overview.marketIndices.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Sectors</p>
              <p className="text-2xl font-bold">{overview.sectorPerformance.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Movers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Gainers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span>Top Gainers</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overview.topGainers?.slice(0, 5).map((item, index) => (
                <div 
                  key={item.symbol} 
                  className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
                  onClick={() => onSymbolClick?.(item.symbol)}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                    <span className="font-medium">{item.symbol}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatNumber(item.last, 4)}</p>
                    <p className={`text-sm ${getChangeColor(item.changePercent)}`}>
                      {getChangeIcon(item.changePercent)}
                      <span className="ml-1">{formatPercentage(item.changePercent)}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Losers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              <span>Top Losers</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overview.topLosers?.slice(0, 5).map((item, index) => (
                <div 
                  key={item.symbol} 
                  className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
                  onClick={() => onSymbolClick?.(item.symbol)}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                    <span className="font-medium">{item.symbol}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatNumber(item.last, 4)}</p>
                    <p className={`text-sm ${getChangeColor(item.changePercent)}`}>
                      {getChangeIcon(item.changePercent)}
                      <span className="ml-1">{formatPercentage(item.changePercent)}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Most Active */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Volume2 className="h-5 w-5" />
            <span>Most Active</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {overview.mostActive?.slice(0, 5).map((item, index) => (
              <div 
                key={item.symbol} 
                className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
                onClick={() => onSymbolClick?.(item.symbol)}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                  <span className="font-medium">{item.symbol}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-medium">{formatNumber(item.last, 4)}</p>
                    <p className={`text-sm ${getChangeColor(item.changePercent)}`}>
                      {formatPercentage(item.changePercent)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Volume</p>
                    <p className="font-medium">{formatVolume(item.volume)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Indices */}
      {overview.marketIndices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Market Indices</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overview.marketIndices.map((index) => (
                <div key={index.symbol} className="flex items-center justify-between p-2 hover:bg-muted rounded">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium">{index.symbol}</span>
                    <span className="text-sm text-muted-foreground">{index.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatNumber(index.value, 2)}</p>
                    <p className={`text-sm ${getChangeColor(index.changePercent)}`}>
                      {getChangeIcon(index.changePercent)}
                      <span className="ml-1">{formatPercentage(index.changePercent)}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sector Performance */}
      {overview.sectorPerformance.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Sector Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overview.sectorPerformance.map((sector) => (
                <div key={sector.sector} className="flex items-center justify-between p-2 hover:bg-muted rounded">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium">{sector.sector}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-medium">{formatNumber(sector.change, 2)}</p>
                      <p className={`text-sm ${getChangeColor(sector.changePercent)}`}>
                        {formatPercentage(sector.changePercent)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Volume</p>
                      <p className="font-medium">{formatVolume(sector.volume)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Market Cap</p>
                      <p className="font-medium">{formatVolume(sector.marketCap)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Last Update */}
      <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>Last updated: {new Date(overview.lastUpdate).toLocaleString()}</span>
      </div>
    </div>
  );
}
