"use client"

import React, { useState, useMemo } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Search, 
  Eye, 
  EyeOff,
  RefreshCw,
  BarChart3,
  Volume2,
  Clock
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';


import type { MarketData } from '@/services/market-data-service';

interface MarketDataTableProps {
  data: MarketData[];
  selectedSymbols: string[];
  onSymbolSelect: (symbols: string[]) => void;
  isLoading: boolean;
}

export function MarketDataTable({ 
  data, 
  selectedSymbols, 
  onSymbolSelect, 
  isLoading 
}: MarketDataTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<keyof MarketData>('symbol');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [showOnlySelected, setShowOnlySelected] = useState(false);

  const filteredAndSortedData = useMemo(() => {
    let filtered = data;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(item => 
        item.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by selected symbols
    if (showOnlySelected) {
      filtered = filtered.filter(item => selectedSymbols.includes(item.symbol));
    }

    // Sort data
    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });

    return filtered;
  }, [data, searchQuery, sortField, sortDirection, showOnlySelected, selectedSymbols]);

  const handleSort = (field: keyof MarketData) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSymbolToggle = (symbol: string) => {
    if (selectedSymbols.includes(symbol)) {
      onSymbolSelect(selectedSymbols.filter(s => s !== symbol));
    } else {
      onSymbolSelect([...selectedSymbols, symbol]);
    }
  };

  const handleSelectAll = () => {
    if (selectedSymbols.length === filteredAndSortedData.length) {
      onSymbolSelect([]);
    } else {
      onSymbolSelect(filteredAndSortedData.map(item => item.symbol));
    }
  };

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
      return `${formatNumber(volume / 1000000, 1)}M`;
    }
    if (volume >= 1000) {
      return `${formatNumber(volume / 1000, 1)}K`;
    }
    return formatNumber(volume);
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

  const getSortIcon = (field: keyof MarketData) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Live Market Data</span>
            <Badge variant="outline">{filteredAndSortedData.length} symbols</Badge>
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowOnlySelected(!showOnlySelected)}
              className={showOnlySelected ? 'bg-blue-50 text-blue-700' : ''}
            >
              {showOnlySelected ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
              {showOnlySelected ? 'Show Selected' : 'Show All'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
            >
              {selectedSymbols.length === filteredAndSortedData.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search and Filters */}
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search symbols..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">
              {selectedSymbols.length} selected
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedSymbols.length === filteredAndSortedData.length && filteredAndSortedData.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted"
                  onClick={() => handleSort('symbol')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Symbol</span>
                    <span className="text-xs">{getSortIcon('symbol')}</span>
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted text-right"
                  onClick={() => handleSort('last')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Last Price</span>
                    <span className="text-xs">{getSortIcon('last')}</span>
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted text-right"
                  onClick={() => handleSort('change')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Change</span>
                    <span className="text-xs">{getSortIcon('change')}</span>
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted text-right"
                  onClick={() => handleSort('changePercent')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Change %</span>
                    <span className="text-xs">{getSortIcon('changePercent')}</span>
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted text-right"
                  onClick={() => handleSort('high')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>High</span>
                    <span className="text-xs">{getSortIcon('high')}</span>
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted text-right"
                  onClick={() => handleSort('low')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Low</span>
                    <span className="text-xs">{getSortIcon('low')}</span>
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted text-right"
                  onClick={() => handleSort('volume')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <Volume2 className="h-4 w-4" />
                    <span>Volume</span>
                    <span className="text-xs">{getSortIcon('volume')}</span>
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted text-right"
                  onClick={() => handleSort('spread')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Spread</span>
                    <span className="text-xs">{getSortIcon('spread')}</span>
                  </div>
                </TableHead>
                <TableHead className="text-right">
                  <Clock className="h-4 w-4" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    <div className="flex items-center justify-center space-x-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Loading market data...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredAndSortedData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    <div className="flex flex-col items-center space-y-2">
                      <BarChart3 className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">No market data available</p>
                      {searchQuery && (
                        <p className="text-sm text-muted-foreground">
                          No symbols match &quot;{searchQuery}&quot;
                        </p>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSortedData.map((item) => (
                  <TableRow 
                    key={item.symbol}
                    className={`hover:bg-muted/50 ${selectedSymbols.includes(item.symbol) ? 'bg-blue-50' : ''}`}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedSymbols.includes(item.symbol)}
                        onCheckedChange={() => handleSymbolToggle(item.symbol)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{item.symbol}</span>
                        {selectedSymbols.includes(item.symbol) && (
                          <Badge variant="secondary" className="text-xs">Selected</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-medium">{formatNumber(item.last, 4)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className={`flex items-center justify-end space-x-1 ${getChangeColor(item.change)}`}>
                        {getChangeIcon(item.change)}
                        <span className="font-medium">{formatNumber(item.change, 4)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className={`flex items-center justify-end space-x-1 ${getChangeColor(item.changePercent)}`}>
                        <span className="font-medium">{formatPercentage(item.changePercent)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-muted-foreground">{formatNumber(item.high, 4)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-muted-foreground">{formatNumber(item.low, 4)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-muted-foreground">{formatVolume(item.volume)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-muted-foreground">{formatNumber(item.spread, 4)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        {filteredAndSortedData.length > 0 && (
          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center space-x-4">
              <span>
                Showing {filteredAndSortedData.length} of {data.length} symbols
              </span>
              {selectedSymbols.length > 0 && (
                <span>
                  {selectedSymbols.length} selected
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <span>Last update:</span>
              <span className="font-medium">
                {data.length > 0 ? new Date(data[0].timestamp).toLocaleTimeString() : 'Never'}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
