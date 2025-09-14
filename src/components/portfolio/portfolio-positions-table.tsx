"use client"

import React, { useState, useMemo } from 'react';

import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Clock,
  DollarSign,
  Percent,
  Target,
  Eye,
  EyeOff,
  MoreHorizontal,
  Edit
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


import type { PortfolioPosition } from '@/services/portfolio-service';

interface PortfolioPositionsTableProps {
  positions: PortfolioPosition[];
  isLoading: boolean;
}

export function PortfolioPositionsTable({ 
  positions, 
  isLoading 
}: PortfolioPositionsTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'closed' | 'pending'>('all');
  const [filterType, setFilterType] = useState<'all' | 'volatility' | 'boom' | 'crash'>('all');
  const [sortField, setSortField] = useState<'symbol' | 'pnl' | 'margin' | 'openTime'>('symbol');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');



  const getInstrumentTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'forex':
        return <DollarSign className="h-4 w-4 text-blue-500" />;
      case 'stocks':
        return <Activity className="h-4 w-4 text-green-500" />;
      case 'crypto':
        return <Target className="h-4 w-4 text-orange-500" />;
      case 'commodities':
        return <TrendingUp className="h-4 w-4 text-yellow-500" />;
      case 'indices':
        return <Percent className="h-4 w-4 text-purple-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getInstrumentTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'forex':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'stocks':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'crypto':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'commodities':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'indices':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getSideColor = (side: string) => {
    switch (side) {
      case 'long':
        return 'bg-green-100 text-green-800';
      case 'short':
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getPnLColor = (pnl: number) => {
    if (pnl > 0) return 'text-green-600';
    if (pnl < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getPnLIcon = (pnl: number) => {
    if (pnl > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (pnl < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };

  const filteredAndSortedPositions = useMemo(() => {
    const filtered = positions.filter(position => {
      const matchesSearch = position.symbol.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || position.status === filterStatus;
      const matchesType = filterType === 'all' || position.instrumentType === filterType;
      return matchesSearch && matchesStatus && matchesType;
    });

    // Sort positions
    filtered.sort((a, b) => {
      let aValue: string | number, bValue: string | number;
      
      switch (sortField) {
        case 'symbol':
          aValue = a.symbol;
          bValue = b.symbol;
          break;
        case 'pnl':
          aValue = a.unrealizedPnL + a.realizedPnL;
          bValue = b.unrealizedPnL + b.realizedPnL;
          break;
        case 'margin':
          aValue = a.margin;
          bValue = b.margin;
          break;
        case 'openTime':
          aValue = new Date(a.openTime).getTime();
          bValue = new Date(b.openTime).getTime();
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
  }, [positions, searchQuery, filterStatus, filterType, sortField, sortDirection]);

  const handleSort = (field: 'symbol' | 'pnl' | 'margin' | 'openTime') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const totalPnL = useMemo(() => {
    return positions.reduce((sum, pos) => sum + pos.unrealizedPnL + pos.realizedPnL, 0);
  }, [positions]);

  const totalMargin = useMemo(() => {
    return positions.filter(pos => pos.status === 'open').reduce((sum, pos) => sum + pos.margin, 0);
  }, [positions]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Positions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading positions...</span>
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
          <h2 className="text-2xl font-bold">Portfolio Positions</h2>
          <p className="text-muted-foreground">
            Track and manage your synthetic instrument positions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            {filteredAndSortedPositions.length} positions
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total PnL</p>
                <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(totalPnL)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Open Positions</p>
                <p className="text-2xl font-bold">
                  {positions.filter(p => p.status === 'open').length}
                </p>
                <p className="text-xs text-muted-foreground">
                  of {positions.length} total
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Percent className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Margin</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(totalMargin)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Label htmlFor="search">Search Positions</Label>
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
              <Label htmlFor="status-filter">Filter by Status</Label>
              <select
                id="status-filter"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'open' | 'closed')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <div>
              <Label htmlFor="type-filter">Filter by Type</Label>
              <select
                id="type-filter"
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

      {/* Positions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Position Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAndSortedPositions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No positions found</p>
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
                        <span>Position</span>
                        {sortField === 'symbol' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Side</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Entry Price</TableHead>
                    <TableHead>Current Price</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('pnl')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>PnL</span>
                        {sortField === 'pnl' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('margin')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Margin</span>
                        {sortField === 'margin' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => handleSort('openTime')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Open Time</span>
                        {sortField === 'openTime' && (
                          <span className="text-xs">
                            {sortDirection === 'asc' ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedPositions.map((position) => (
                    <TableRow key={position.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getInstrumentTypeIcon(position.instrumentType)}
                          <div>
                            <p className="font-medium">{position.symbol}</p>
                            <p className="text-sm text-muted-foreground">ID: {position.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getInstrumentTypeColor(position.instrumentType)}>
                          {position.instrumentType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getSideColor(position.side)}>
                          {position.side.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">{formatNumber(position.lotSize)}</div>
                          <div className="text-muted-foreground">{position.leverage}:1</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {formatNumber(position.entryPrice)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {formatNumber(position.currentPrice)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {getPnLIcon(position.unrealizedPnL + position.realizedPnL)}
                          <div>
                            <div className={`font-medium ${getPnLColor(position.unrealizedPnL + position.realizedPnL)}`}>
                              {formatCurrency(position.unrealizedPnL + position.realizedPnL)}
                            </div>
                            {position.realizedPnL !== 0 && (
                              <div className="text-xs text-muted-foreground">
                                Realized: {formatCurrency(position.realizedPnL)}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">{formatCurrency(position.margin)}</div>
                          <div className="text-muted-foreground">
                            Level: {formatNumber(position.marginLevel)}%
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">{formatCurrency(position.riskAmount)}</div>
                          <div className="text-muted-foreground">
                            Max: {formatCurrency(position.maxRisk)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {position.status === 'open' ? (
                            <>
                              <Eye className="h-4 w-4 text-green-600" />
                              <span className="text-green-600 text-sm">Open</span>
                            </>
                          ) : position.status === 'closed' ? (
                            <>
                              <EyeOff className="h-4 w-4 text-gray-600" />
                              <span className="text-gray-600 text-sm">Closed</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-4 w-4 text-yellow-600" />
                              <span className="text-yellow-600 text-sm">Pending</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {formatDateTime(position.openTime)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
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
    </div>
  );
}
