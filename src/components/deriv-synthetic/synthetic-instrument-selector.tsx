"use client"

import React, { useState } from 'react';

import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Activity,
  Target,
  Eye,
  EyeOff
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


import type { DerivSyntheticInstrument } from '@/services/deriv-synthetic-service';

interface SyntheticInstrumentSelectorProps {
  instruments: DerivSyntheticInstrument[];
  selectedInstrument: string;
  onInstrumentSelect: (symbol: string) => void;
  isLoading: boolean;
}

export function SyntheticInstrumentSelector({ 
  instruments, 
  selectedInstrument, 
  onInstrumentSelect, 
  isLoading 
}: SyntheticInstrumentSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'volatility' | 'boom' | 'crash'>('all');
  const [sortField] = useState<'symbol' | 'volatility' | 'spread'>('symbol');
  const [sortDirection] = useState<'asc' | 'desc'>('asc');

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

  const getInstrumentTypeColor = (type: string) => {
    switch (type) {
      case 'volatility':
        return 'bg-purple-100 text-purple-800';
      case 'boom':
        return 'bg-green-100 text-green-800';
      case 'crash':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const filteredAndSortedInstruments = React.useMemo(() => {
    const filtered = instruments.filter(instrument => {
      const matchesSearch = instrument.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           instrument.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterType === 'all' || instrument.type === filterType;
      return matchesSearch && matchesFilter;
    });

    // Sort instruments
    filtered.sort((a, b) => {
      let aValue: string | number, bValue: string | number;
      
      switch (sortField) {
        case 'symbol':
          aValue = a.symbol;
          bValue = b.symbol;
          break;
        case 'volatility':
          aValue = a.volatility.current;
          bValue = b.volatility.current;
          break;
        case 'spread':
          aValue = a.specifications.spread;
          bValue = b.specifications.spread;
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
  }, [instruments, searchQuery, filterType, sortField, sortDirection]);


  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Deriv Synthetic Instruments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading instruments...</span>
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
          <h2 className="text-2xl font-bold">Deriv Synthetic Instruments</h2>
          <p className="text-muted-foreground">
            Select and configure synthetic instruments for CFD trading
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            {filteredAndSortedInstruments.length} instruments
          </Badge>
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
                  placeholder="Search by symbol or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="filter">Filter by Type</Label>
              <select
                id="filter"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | 'volatility' | 'boom' | 'crash')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">All Types</option>
                <option value="volatility">Volatility</option>
                <option value="boom">Boom</option>
                <option value="crash">Crash</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instruments Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Available Instruments</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAndSortedInstruments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No instruments found</p>
              <p className="text-sm">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Instrument</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Volatility</TableHead>
                    <TableHead>Spread</TableHead>
                    <TableHead>Leverage</TableHead>
                    <TableHead>Lot Size</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedInstruments.map((instrument) => (
                    <TableRow 
                      key={instrument.symbol}
                      className={`cursor-pointer hover:bg-muted ${
                        selectedInstrument === instrument.symbol ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => onInstrumentSelect(instrument.symbol)}
                    >
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getInstrumentTypeIcon(instrument.type)}
                          <div>
                            <p className="font-medium">{instrument.symbol}</p>
                            <p className="text-sm text-muted-foreground">{instrument.name}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getInstrumentTypeColor(instrument.type)}>
                          {instrument.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <span className="font-medium">
                            {formatNumber(instrument.volatility.current)}%
                          </span>
                          <div className="text-xs text-muted-foreground">
                            (avg: {formatNumber(instrument.volatility.average)}%)
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {formatNumber(instrument.specifications.spread)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {instrument.specifications.leverage}:1
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>Min: {formatNumber(instrument.specifications.minLotSize)}</div>
                          <div>Max: {formatNumber(instrument.specifications.maxLotSize)}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {instrument.isActive ? (
                            <>
                              <Eye className="h-4 w-4 text-green-600" />
                              <span className="text-green-600 text-sm">Active</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-4 w-4 text-gray-600" />
                              <span className="text-gray-600 text-sm">Inactive</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant={selectedInstrument === instrument.symbol ? "default" : "outline"}
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInstrumentSelect(instrument.symbol);
                          }}
                        >
                          {selectedInstrument === instrument.symbol ? 'Selected' : 'Select'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Instrument Details */}
      {selectedInstrument && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {getInstrumentTypeIcon(
                instruments.find(i => i.symbol === selectedInstrument)?.type || ''
              )}
              <span>Instrument Details - {selectedInstrument}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const instrument = instruments.find(i => i.symbol === selectedInstrument);
              if (!instrument) return null;

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-medium mb-2">Basic Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Name:</span>
                        <span className="font-medium">{instrument.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Category:</span>
                        <span className="font-medium">{instrument.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Description:</span>
                        <span className="font-medium text-right max-w-xs">
                          {instrument.description}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Trading Specifications</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Min Lot Size:</span>
                        <span className="font-medium">
                          {formatNumber(instrument.specifications.minLotSize)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Max Lot Size:</span>
                        <span className="font-medium">
                          {formatNumber(instrument.specifications.maxLotSize)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Lot Step:</span>
                        <span className="font-medium">
                          {formatNumber(instrument.specifications.lotStep)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Leverage:</span>
                        <span className="font-medium">
                          {instrument.specifications.leverage}:1
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Volatility & Costs</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Current Volatility:</span>
                        <span className="font-medium">
                          {formatNumber(instrument.volatility.current)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Average Volatility:</span>
                        <span className="font-medium">
                          {formatNumber(instrument.volatility.average)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Spread:</span>
                        <span className="font-medium">
                          {formatNumber(instrument.specifications.spread)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Commission:</span>
                        <span className="font-medium">
                          {formatNumber(instrument.specifications.commission)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
