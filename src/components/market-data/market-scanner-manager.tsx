"use client"

import React, { useState } from 'react';

import { 
  Search, 
  Plus, 
  Play, 
  Pause, 
  Edit, 
  Trash2, 
  Target,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  BarChart3
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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


import type { MarketScanner, ScannerCriteria } from '@/services/market-data-service';

interface MarketScannerManagerProps {
  scanners: MarketScanner[];
  onCreateScanner: (scanner: Omit<MarketScanner, 'id' | 'lastScan' | 'results'>) => Promise<void>;
  onRunScanner: (id: string) => Promise<void>;
  isLoading: boolean;
}

export function MarketScannerManager({ 
  scanners, 
  onCreateScanner, 
  onRunScanner, 
  isLoading 
}: MarketScannerManagerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    symbols: [] as string[],
    minVolume: '',
    maxVolume: '',
    minPrice: '',
    maxPrice: '',
    minChange: '',
    maxChange: '',
    minVolatility: '',
    maxVolatility: '',
    timeframes: [] as string[]
  });

  const handleCreateScanner = async () => {
    if (!formData.name) {
      return;
    }

    try {
      const criteria: ScannerCriteria = {
        symbols: formData.symbols.length > 0 ? formData.symbols : undefined,
        minVolume: formData.minVolume ? parseFloat(formData.minVolume) : undefined,
        maxVolume: formData.maxVolume ? parseFloat(formData.maxVolume) : undefined,
        minPrice: formData.minPrice ? parseFloat(formData.minPrice) : undefined,
        maxPrice: formData.maxPrice ? parseFloat(formData.maxPrice) : undefined,
        minChange: formData.minChange ? parseFloat(formData.minChange) : undefined,
        maxChange: formData.maxChange ? parseFloat(formData.maxChange) : undefined,
        minVolatility: formData.minVolatility ? parseFloat(formData.minVolatility) : undefined,
        maxVolatility: formData.maxVolatility ? parseFloat(formData.maxVolatility) : undefined,
        timeframes: formData.timeframes.length > 0 ? formData.timeframes : undefined
      };

      await onCreateScanner({
        name: formData.name,
        criteria,
        isActive: true
      });

      setFormData({
        name: '',
        symbols: [],
        minVolume: '',
        maxVolume: '',
        minPrice: '',
        maxPrice: '',
        minChange: '',
        maxChange: '',
        minVolatility: '',
        maxVolatility: '',
        timeframes: []
      });
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Failed to create scanner:', error);
    }
  };

  const handleRunScanner = async (id: string) => {
    try {
      await onRunScanner(id);
    } catch (error) {
      console.error('Failed to run scanner:', error);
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
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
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

  const activeScanners = scanners.filter(scanner => scanner.isActive);
  const inactiveScanners = scanners.filter(scanner => !scanner.isActive);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Market Scanner</h2>
          <p className="text-muted-foreground">
            Scan markets for trading opportunities based on custom criteria
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Scanner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Market Scanner</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Scanner Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., High Volume Breakouts"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minVolume">Min Volume</Label>
                  <Input
                    id="minVolume"
                    type="number"
                    value={formData.minVolume}
                    onChange={(e) => setFormData(prev => ({ ...prev, minVolume: e.target.value }))}
                    placeholder="e.g., 100000"
                  />
                </div>
                <div>
                  <Label htmlFor="maxVolume">Max Volume</Label>
                  <Input
                    id="maxVolume"
                    type="number"
                    value={formData.maxVolume}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxVolume: e.target.value }))}
                    placeholder="e.g., 1000000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minPrice">Min Price</Label>
                  <Input
                    id="minPrice"
                    type="number"
                    step="0.0001"
                    value={formData.minPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, minPrice: e.target.value }))}
                    placeholder="e.g., 1.0000"
                  />
                </div>
                <div>
                  <Label htmlFor="maxPrice">Max Price</Label>
                  <Input
                    id="maxPrice"
                    type="number"
                    step="0.0001"
                    value={formData.maxPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxPrice: e.target.value }))}
                    placeholder="e.g., 2.0000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minChange">Min Change %</Label>
                  <Input
                    id="minChange"
                    type="number"
                    step="0.01"
                    value={formData.minChange}
                    onChange={(e) => setFormData(prev => ({ ...prev, minChange: e.target.value }))}
                    placeholder="e.g., 0.5"
                  />
                </div>
                <div>
                  <Label htmlFor="maxChange">Max Change %</Label>
                  <Input
                    id="maxChange"
                    type="number"
                    step="0.01"
                    value={formData.maxChange}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxChange: e.target.value }))}
                    placeholder="e.g., 5.0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minVolatility">Min Volatility %</Label>
                  <Input
                    id="minVolatility"
                    type="number"
                    step="0.01"
                    value={formData.minVolatility}
                    onChange={(e) => setFormData(prev => ({ ...prev, minVolatility: e.target.value }))}
                    placeholder="e.g., 1.0"
                  />
                </div>
                <div>
                  <Label htmlFor="maxVolatility">Max Volatility %</Label>
                  <Input
                    id="maxVolatility"
                    type="number"
                    step="0.01"
                    value={formData.maxVolatility}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxVolatility: e.target.value }))}
                    placeholder="e.g., 10.0"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateScanner}>
                  Create Scanner
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Scanners</p>
                <p className="text-2xl font-bold">{scanners.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Play className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold">{activeScanners.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Pause className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold">{inactiveScanners.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scanners List */}
      <div className="space-y-4">
        {scanners.map((scanner) => (
          <Card key={scanner.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>{scanner.name}</span>
                  </CardTitle>
                  <Badge variant={scanner.isActive ? "default" : "outline"}>
                    {scanner.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRunScanner(scanner.id)}
                    disabled={isLoading}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Run Scan
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Scanner Criteria */}
                <div>
                  <h4 className="font-medium mb-2">Criteria</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {scanner.criteria.minVolume && (
                      <div>
                        <span className="text-muted-foreground">Min Volume:</span>
                        <span className="ml-1 font-medium">{formatVolume(scanner.criteria.minVolume)}</span>
                      </div>
                    )}
                    {scanner.criteria.maxVolume && (
                      <div>
                        <span className="text-muted-foreground">Max Volume:</span>
                        <span className="ml-1 font-medium">{formatVolume(scanner.criteria.maxVolume)}</span>
                      </div>
                    )}
                    {scanner.criteria.minChange && (
                      <div>
                        <span className="text-muted-foreground">Min Change:</span>
                        <span className="ml-1 font-medium">{formatPercentage(scanner.criteria.minChange)}</span>
                      </div>
                    )}
                    {scanner.criteria.maxChange && (
                      <div>
                        <span className="text-muted-foreground">Max Change:</span>
                        <span className="ml-1 font-medium">{formatPercentage(scanner.criteria.maxChange)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Last Scan Info */}
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>Last scan: {formatDate(scanner.lastScan)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <BarChart3 className="h-4 w-4" />
                    <span>Results: {scanner.results.length}</span>
                  </div>
                </div>

                {/* Scanner Results */}
                {scanner.results.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Top Results</h4>
                    <div className="border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Symbol</TableHead>
                            <TableHead>Score</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Change</TableHead>
                            <TableHead>Volume</TableHead>
                            <TableHead>Matches</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {scanner.results.slice(0, 5).map((result, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <span className="font-medium">{result.symbol}</span>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{result.score.toFixed(1)}</Badge>
                              </TableCell>
                              <TableCell>
                                <span className="font-medium">{formatNumber(result.price, 4)}</span>
                              </TableCell>
                              <TableCell>
                                <div className={`flex items-center space-x-1 ${getChangeColor(result.changePercent)}`}>
                                  {getChangeIcon(result.changePercent)}
                                  <span>{formatPercentage(result.changePercent)}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <span className="text-muted-foreground">{formatVolume(result.volume)}</span>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-wrap gap-1">
                                  {result.matches.slice(0, 2).map((match, i) => (
                                    <Badge key={i} variant="secondary" className="text-xs">
                                      {match}
                                    </Badge>
                                  ))}
                                  {result.matches.length > 2 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{result.matches.length - 2}
                                    </Badge>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {scanners.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center py-8 text-muted-foreground">
              <Search className="h-12 w-12 mb-4" />
              <p className="text-lg font-medium">No scanners created</p>
              <p className="text-sm">Create your first market scanner to find trading opportunities</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
