"use client"

import React, { useState, useEffect } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  RefreshCw,
  BarChart3,
  Volume2,
  Eye,
  EyeOff
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { marketDataService } from '@/services/market-data-service';

import type { MarketDepth} from '@/services/market-data-service';

interface MarketDepthViewerProps {
  symbols: string[];
  isLoading: boolean;
}

export function MarketDepthViewer({ symbols, isLoading }: MarketDepthViewerProps) {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(symbols[0] || '');
  const [marketDepth, setMarketDepth] = useState<MarketDepth | null>(null);
  const [showVolumeBars, setShowVolumeBars] = useState(true);
  const [maxLevels, setMaxLevels] = useState(10);

  useEffect(() => {
    if (selectedSymbol) {
      loadMarketDepth(selectedSymbol);
    }
  }, [selectedSymbol]);

  useEffect(() => {
    if (selectedSymbol) {
      const unsubscribe = marketDataService.subscribe('market_depth_update', (data: Record<string, unknown>) => {
        const depth = data as unknown as MarketDepth;
        if (depth.symbol === selectedSymbol) {
          setMarketDepth(depth);
        }
      });

      return unsubscribe;
    }
  }, [selectedSymbol]);

  const loadMarketDepth = async (symbol: string) => {
    try {
      const depth = await marketDataService.getMarketDepth(symbol);
      setMarketDepth(depth);
    } catch (error) {
      console.error('Failed to load market depth:', error);
    }
  };

  const formatNumber = (value: number, decimals: number = 4) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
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

  const getVolumeBarWidth = (volume: number, maxVolume: number) => {
    return Math.min((volume / maxVolume) * 100, 100);
  };

  const getBestBid = () => {
    return marketDepth?.bids?.[0] || null;
  };

  const getBestAsk = () => {
    return marketDepth?.asks?.[0] || null;
  };

  const getSpread = () => {
    const bestBid = getBestBid();
    const bestAsk = getBestAsk();
    if (bestBid && bestAsk) {
      return bestAsk.price - bestBid.price;
    }
    return 0;
  };

  const getSpreadPercent = () => {
    const bestBid = getBestBid();
    const bestAsk = getBestAsk();
    if (bestBid && bestAsk) {
      return ((bestAsk.price - bestBid.price) / bestBid.price) * 100;
    }
    return 0;
  };

  const getMaxVolume = () => {
    if (!marketDepth) return 0;
    const allVolumes = [
      ...marketDepth.bids.map(level => level.volume),
      ...marketDepth.asks.map(level => level.volume)
    ];
    return Math.max(...allVolumes);
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Market Depth</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Symbol" />
                </SelectTrigger>
                <SelectContent>
                  {symbols.map(symbol => (
                    <SelectItem key={symbol} value={symbol}>
                      {symbol}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadMarketDepth(selectedSymbol)}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowVolumeBars(!showVolumeBars)}
                className={showVolumeBars ? 'bg-blue-50 text-blue-700' : ''}
              >
                {showVolumeBars ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Market Depth Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asks (Sell Orders) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-red-600">
              <TrendingUp className="h-4 w-4" />
              <span>Asks (Sell Orders)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                <span>Loading market depth...</span>
              </div>
            ) : !marketDepth || marketDepth.asks.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <BarChart3 className="h-8 w-8 mr-2" />
                <span>No ask data available</span>
              </div>
            ) : (
              <div className="space-y-1">
                {marketDepth.asks.slice(0, maxLevels).map((level, index) => (
                  <div key={index} className="relative">
                    <div className="flex items-center justify-between p-2 hover:bg-muted rounded">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-muted-foreground w-6">#{index + 1}</span>
                        <span className="font-medium text-red-600">
                          {formatNumber(level.price)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{formatVolume(level.volume)}</p>
                          <p className="text-xs text-muted-foreground">{level.orders} orders</p>
                        </div>
                        {showVolumeBars && (
                          <div className="w-20">
                            <Progress 
                              value={getVolumeBarWidth(level.volume, getMaxVolume())} 
                              className="h-2"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bids (Buy Orders) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-green-600">
              <TrendingDown className="h-4 w-4" />
              <span>Bids (Buy Orders)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                <span>Loading market depth...</span>
              </div>
            ) : !marketDepth || marketDepth.bids.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <BarChart3 className="h-8 w-8 mr-2" />
                <span>No bid data available</span>
              </div>
            ) : (
              <div className="space-y-1">
                {marketDepth.bids.slice(0, maxLevels).map((level, index) => (
                  <div key={index} className="relative">
                    <div className="flex items-center justify-between p-2 hover:bg-muted rounded">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-muted-foreground w-6">#{index + 1}</span>
                        <span className="font-medium text-green-600">
                          {formatNumber(level.price)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{formatVolume(level.volume)}</p>
                          <p className="text-xs text-muted-foreground">{level.orders} orders</p>
                        </div>
                        {showVolumeBars && (
                          <div className="w-20">
                            <Progress 
                              value={getVolumeBarWidth(level.volume, getMaxVolume())} 
                              className="h-2"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Market Summary */}
      {marketDepth && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Market Summary - {selectedSymbol}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Best Bid</p>
                <p className="text-lg font-bold text-green-600">
                  {getBestBid() ? formatNumber(getBestBid()!.price) : 'N/A'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getBestBid() ? formatVolume(getBestBid()!.volume) : ''}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Best Ask</p>
                <p className="text-lg font-bold text-red-600">
                  {getBestAsk() ? formatNumber(getBestAsk()!.price) : 'N/A'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getBestAsk() ? formatVolume(getBestAsk()!.volume) : ''}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Spread</p>
                <p className="text-lg font-bold">
                  {formatNumber(getSpread())}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatNumber(getSpreadPercent(), 2)}%
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Total Volume</p>
                <p className="text-lg font-bold">
                  {formatVolume(marketDepth.totalBidVolume + marketDepth.totalAskVolume)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Bid: {formatVolume(marketDepth.totalBidVolume)} | Ask: {formatVolume(marketDepth.totalAskVolume)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Volume2 className="h-5 w-5" />
            <span>Display Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label htmlFor="maxLevels" className="text-sm font-medium">
                Max Levels:
              </label>
              <Select value={maxLevels.toString()} onValueChange={(value) => setMaxLevels(Number(value))}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="15">15</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="showVolumeBars"
                checked={showVolumeBars}
                onChange={(e) => setShowVolumeBars(e.target.checked)}
                className="rounded border-gray-300"
              />
              <label htmlFor="showVolumeBars" className="text-sm font-medium">
                Show Volume Bars
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
