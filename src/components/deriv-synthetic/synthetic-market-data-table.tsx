"use client"

import React, { useState, useMemo } from 'react';

import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Zap,
  Volume2,
  RefreshCw,
  Clock
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';


import type { SyntheticMarketData, DerivSyntheticInstrument } from '@/services/deriv-synthetic-service';

interface SyntheticMarketDataTableProps {
  data: SyntheticMarketData[];
  instruments: DerivSyntheticInstrument[];
  isLoading: boolean;
}

export function SyntheticMarketDataTable({ 
  data, 
  instruments, 
  isLoading 
}: SyntheticMarketDataTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'symbol' | 'last' | 'change' | 'volume' | 'volatility'>('symbol');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filterTrend, setFilterTrend] = useState<'all' | 'bullish' | 'bearish' | 'sideways'>('all');

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'bullish':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'bearish':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'sideways':
        return <Activity className="h-4 w-4 text-gray-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'bullish':
        return 'bg-green-100 text-green-800';
      case 'bearish':
        return 'bg-red-100 text-red-800';
      case 'sideways':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };


  const filteredAndSortedData = useMemo(() => {
    const filtered = data.filter(item => {
      const matchesSearch = item.symbol.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTrend = filterTrend === 'all' || item.trend === filterTrend;
      return matchesSearch && matchesTrend;
    });

    // Sort data
    filtered.sort((a, b) => {
      let aValue: string | number, bValue: string | number;
      
      switch (sortField) {
        case 'symbol':
          aValue = a.symbol;
          bValue = b.symbol;
          break;
        case 'last':
          aValue = a.last;
          bValue = b.last;
          break;
        case 'change':
          aValue = a.change;
          bValue = b.change;
          break;
        case 'volume':
          aValue = a.volume;
          bValue = b.volume;
          break;
        case 'volatility':
          aValue = a.volatility;
          bValue = b.volatility;
          break;
        default:
          aValue = a.symbol;
          bValue = b.symbol;
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [data, searchQuery, sortField, sortDirection, filterTrend]);

  const handleSort = (field: 'symbol' | 'last' | 'change' | 'volume' | 'volatility') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getInstrumentType = (symbol: string) => {
    const instrument = instruments.find(i => i.symbol === symbol);
    return instrument?.type || 'unknown';
  };

  const getInstrumentTypeIcon = (type: string) => {
    switch (type) {
      case 'volatility':
        return <Zap className="h-4 w-4 text-purple-600" />;
      case 'boom':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'crash':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Synthetic Market Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading market data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Synthetic Market Data</h2>
          <p className="text-muted-foreground">
            Real-time market data for Deriv synthetic instruments
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            {filteredAndSortedData.length} instruments
          </Badge>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Label htmlFor="search">Search Instruments</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by symbol..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="trend-filter">Filter by Trend</Label>
              <select
                id="trend-filter"
                value={filterTrend}
                onChange={(e) => setFilterTrend(e.target.value as 'all' | 'bullish' | 'bearish' | 'sideways')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">All Trends</option>
                <option value="bullish">Bullish</option>
                <option value="bearish">Bearish</option>
                <option value="sideways">Sideways</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Market Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Live Market Data</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAndSortedData.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No market data available</p>
              <p className="text-sm">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('symbol')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Symbol</span>
                        {sortField === 'symbol' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('last')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Last Price</span>
                        {sortField === 'last' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Bid/Ask</TableHead>
                    <TableHead>High/Low</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('change')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Change</span>
                        {sortField === 'change' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('volume')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Volume</span>
                        {sortField === 'volume' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('volatility')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Volatility</span>
                        {sortField === 'volatility' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead>Last Update</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedData.map((item) => (
                    <TableRow key={item.symbol} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getInstrumentTypeIcon(getInstrumentType(item.symbol))}
                          <div>
                            <p className="font-medium">{item.symbol}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getInstrumentType(item.symbol)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {formatNumber(item.last)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">
                            {formatNumber(item.bid)} / {formatNumber(item.ask)}
                          </div>
                          <div className="text-muted-foreground">
                            Spread: {formatNumber(item.spread)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">
                            {formatNumber(item.high)} / {formatNumber(item.low)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {item.change > 0 ? (
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          ) : item.change < 0 ? (
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          ) : (
                            <Activity className="h-4 w-4 text-gray-600" />
                          )}
                          <div>
                            <div className={`font-medium ${getChangeColor(item.change)}`}>
                              {formatNumber(Math.abs(item.change))}
                            </div>
                            <div className={`text-sm ${getChangeColor(item.change)}`}>
                              ({formatNumber(Math.abs(item.changePercent))}%)
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Volume2 className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">
                            {item.volume.toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Zap className="h-4 w-4 text-purple-600" />
                          <span className="font-medium">
                            {formatNumber(item.volatility * 100)}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getTrendColor(item.trend)}>
                          <div className="flex items-center space-x-1">
                            {getTrendIcon(item.trend)}
                            <span className="capitalize">{item.trend}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>
                            {new Date(item.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Bullish</p>
                <p className="text-2xl font-bold">
                  {data.filter(d => d.trend === 'bullish').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Bearish</p>
                <p className="text-2xl font-bold">
                  {data.filter(d => d.trend === 'bearish').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-sm text-muted-foreground">Sideways</p>
                <p className="text-2xl font-bold">
                  {data.filter(d => d.trend === 'sideways').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Volume2 className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Volume</p>
                <p className="text-2xl font-bold">
                  {data.reduce((sum, d) => sum + d.volume, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
