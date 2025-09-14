"use client"

import React, { useState, useMemo } from 'react';

import { 
  PieChart, 
  TrendingUp, 
  DollarSign,
  Target,
  BarChart3,
  PieChart as PieChartIcon,
  BarChart
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';


import type { PortfolioAllocation, PortfolioPosition } from '@/services/portfolio-service';

interface PortfolioAllocationChartProps {
  allocation: PortfolioAllocation[];
  positions: PortfolioPosition[];
  isLoading: boolean;
}

export function PortfolioAllocationChart({ 
  allocation, 
  isLoading 
}: PortfolioAllocationChartProps) {
  const [selectedView, setSelectedView] = useState<'allocation' | 'performance' | 'risk'>('allocation');
  const [selectedChart, setSelectedChart] = useState<'pie' | 'bar' | 'table'>('pie');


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

  const getInstrumentTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'forex':
        return <DollarSign className="h-4 w-4 text-blue-500" />;
      case 'stocks':
        return <BarChart3 className="h-4 w-4 text-green-500" />;
      case 'crypto':
        return <Target className="h-4 w-4 text-orange-500" />;
      case 'commodities':
        return <TrendingUp className="h-4 w-4 text-yellow-500" />;
      case 'indices':
        return <PieChartIcon className="h-4 w-4 text-purple-500" />;
      default:
        return <BarChart className="h-4 w-4 text-gray-500" />;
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

  const getPnLColor = (pnl: number) => {
    if (pnl > 0) return 'text-green-600';
    if (pnl < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const totalValue = useMemo(() => {
    return allocation.reduce((sum, item) => sum + item.value, 0);
  }, [allocation]);

  const totalPnL = useMemo(() => {
    return allocation.reduce((sum, item) => sum + item.pnl, 0);
  }, [allocation]);

  const totalRisk = useMemo(() => {
    return allocation.reduce((sum, item) => sum + item.risk, 0);
  }, [allocation]);

  const allocationByType = useMemo(() => {
    const typeMap = new Map<string, { value: number; pnl: number; risk: number; count: number }>();
    
    allocation.forEach(item => {
      const existing = typeMap.get(item.instrumentType) || { value: 0, pnl: 0, risk: 0, count: 0 };
      typeMap.set(item.instrumentType, {
        value: existing.value + item.value,
        pnl: existing.pnl + item.pnl,
        risk: existing.risk + item.risk,
        count: existing.count + 1
      });
    });
    
    return Array.from(typeMap.entries()).map(([type, data]) => ({
      type,
      ...data,
      weight: totalValue > 0 ? (data.value / totalValue) * 100 : 0
    }));
  }, [allocation, totalValue]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Allocation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading allocation data...</span>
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
          <h2 className="text-2xl font-bold">Portfolio Allocation</h2>
          <p className="text-muted-foreground">
            Asset allocation and performance distribution
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={selectedView === 'allocation' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedView('allocation')}
          >
            Allocation
          </Button>
          <Button
            variant={selectedView === 'performance' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedView('performance')}
          >
            Performance
          </Button>
          <Button
            variant={selectedView === 'risk' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedView('risk')}
          >
            Risk
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(totalValue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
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
              <Target className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Risk</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(totalRisk)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Chart Type:</span>
              <Button
                variant={selectedChart === 'pie' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedChart('pie')}
              >
                <PieChartIcon className="h-4 w-4 mr-2" />
                Pie
              </Button>
              <Button
                variant={selectedChart === 'bar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedChart('bar')}
              >
                <BarChart className="h-4 w-4 mr-2" />
                Bar
              </Button>
              <Button
                variant={selectedChart === 'table' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedChart('table')}
              >
                <Table className="h-4 w-4 mr-2" />
                Table
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Allocation by Type */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <PieChart className="h-5 w-5" />
            <span>Allocation by Instrument Type</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allocationByType.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <PieChart className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No allocation data available</p>
              <p className="text-sm">Allocation data will appear as positions are opened</p>
            </div>
          ) : (
            <div className="space-y-4">
              {allocationByType.map((item) => (
                <div key={item.type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getInstrumentTypeIcon(item.type)}
                      <span className="font-medium capitalize">{item.type}</span>
                      <Badge className={getInstrumentTypeColor(item.type)}>
                        {item.count} positions
                      </Badge>
                    </div>
                    <div className="text-right">
                      <span className="font-medium">{formatNumber(item.weight)}%</span>
                      <div className="text-sm text-muted-foreground">
                        {formatCurrency(item.value)}
                      </div>
                    </div>
                  </div>
                  <Progress value={item.weight} className="h-2" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Allocation Table */}
      {selectedChart === 'table' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Detailed Allocation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {allocation.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg font-medium">No allocation data available</p>
                <p className="text-sm">Allocation data will appear as positions are opened</p>
              </div>
            ) : (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Symbol</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Allocation</TableHead>
                      <TableHead>Weight</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>PnL</TableHead>
                      <TableHead>Risk</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allocation.map((item) => (
                      <TableRow key={item.symbol} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getInstrumentTypeIcon(item.instrumentType)}
                            <span className="font-medium">{item.symbol}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getInstrumentTypeColor(item.instrumentType)}>
                            {item.instrumentType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {formatCurrency(item.allocation)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <span className="font-medium">
                              {formatNumber(item.weight)}%
                            </span>
                            <Progress value={item.weight} className="h-2" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {formatCurrency(item.value)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={`font-medium ${getPnLColor(item.pnl)}`}>
                            {formatCurrency(item.pnl)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {formatCurrency(item.risk)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Performance by Type */}
      {selectedView === 'performance' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Performance by Type</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allocationByType.map((item) => (
                <div key={item.type} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getInstrumentTypeIcon(item.type)}
                      <span className="font-medium capitalize">{item.type}</span>
                    </div>
                    <Badge className={getInstrumentTypeColor(item.type)}>
                      {item.count} positions
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total PnL</p>
                      <p className={`font-medium ${getPnLColor(item.pnl)}`}>
                        {formatCurrency(item.pnl)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Avg PnL per Position</p>
                      <p className={`font-medium ${getPnLColor(item.pnl / item.count)}`}>
                        {formatCurrency(item.pnl / item.count)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Return on Allocation</p>
                      <p className={`font-medium ${getPnLColor((item.pnl / item.value) * 100)}`}>
                        {formatNumber((item.pnl / item.value) * 100)}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk by Type */}
      {selectedView === 'risk' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Risk by Type</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allocationByType.map((item) => (
                <div key={item.type} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getInstrumentTypeIcon(item.type)}
                      <span className="font-medium capitalize">{item.type}</span>
                    </div>
                    <Badge className={getInstrumentTypeColor(item.type)}>
                      {item.count} positions
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Risk</p>
                      <p className="font-medium">
                        {formatCurrency(item.risk)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Risk per Position</p>
                      <p className="font-medium">
                        {formatCurrency(item.risk / item.count)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Risk/Value Ratio</p>
                      <p className="font-medium">
                        {formatNumber((item.risk / item.value) * 100)}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
