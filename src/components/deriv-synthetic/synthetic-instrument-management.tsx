"use client"

import React, { useState, useEffect } from 'react';

import { 
  Plus, 
  Trash2, 
  Play, 
  Pause,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
  Zap,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { APIService } from '@/lib/api';

import type { DerivSyntheticInstrument } from '@/services/deriv-synthetic-service';

interface SyntheticInstrumentManagementProps {
  className?: string;
}

interface InstrumentFormData {
  symbol: string;
  name: string;
  type: 'volatility' | 'boom' | 'crash';
  min_lot: number;
  max_lot: number;
  spread_limit: number;
  enabled: boolean;
  point_value: number;
  volatility_threshold: number;
  risk_level: 'low' | 'medium' | 'high';
}

export default function SyntheticInstrumentManagement({ className }: SyntheticInstrumentManagementProps) {
  const [instruments, setInstruments] = useState<DerivSyntheticInstrument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [formData, setFormData] = useState<InstrumentFormData>({
    symbol: '',
    name: '',
    type: 'volatility',
    min_lot: 0.01,
    max_lot: 10.0,
    spread_limit: 0.5,
    enabled: true,
    point_value: 1.0,
    volatility_threshold: 0.02,
    risk_level: 'medium'
  });

  useEffect(() => {
    loadInstruments();
  }, []);

  const loadInstruments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get instruments from bot engine - single source of truth
      const response = await APIService.syntheticInstruments.getInstruments() as { data: { instruments: DerivSyntheticInstrument[] } };
      
      if (response && response.data && response.data.instruments) {
        setInstruments(response.data.instruments);
      } else {
        throw new Error('Failed to load instruments from bot engine');
      }
    } catch (err) {
      console.error('Failed to load instruments:', err);
      setError(err instanceof Error ? err.message : 'Failed to load instruments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddInstrument = async (formData: InstrumentFormData) => {
    try {
      setLoading(true);
      setError(null);

      // Convert form data to DerivSyntheticInstrument format
      const config: DerivSyntheticInstrument = {
        symbol: formData.symbol,
        name: formData.name,
        type: formData.type,
        category: formData.type === 'volatility' ? 'Volatility Indices' : formData.type === 'boom' ? 'Boom Indices' : 'Crash Indices',
        description: `${formData.name} - ${formData.type} synthetic instrument`,
        isActive: formData.enabled,
        tradingHours: {
          open: '00:00',
          close: '23:59',
          timezone: 'UTC'
        },
        specifications: {
          minLotSize: formData.min_lot,
          maxLotSize: formData.max_lot,
          lotStep: 0.01,
          leverage: 100,
          spread: formData.spread_limit,
          commission: 0.0,
          swapLong: -0.5,
          swapShort: -0.5
        },
        volatility: {
          current: formData.volatility_threshold * 100,
          average: formData.volatility_threshold * 100,
          high: formData.volatility_threshold * 120,
          low: formData.volatility_threshold * 80
        },
        lastUpdate: new Date().toISOString()
      };

      // Send request to bot engine
      const response = await APIService.syntheticInstruments.addInstrument(config) as { status: string; message?: string };

      if (response && response.status === 'success') {
        // Refresh instruments list from bot engine
        await loadInstruments();
        setShowAddDialog(false);
        resetForm();
      } else {
        throw new Error(response?.message || 'Failed to add instrument');
      }
    } catch (err) {
      console.error('Failed to add instrument:', err);
      setError(err instanceof Error ? err.message : 'Failed to add instrument');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInstrument = async (symbol: string) => {
    try {
      setLoading(true);
      setError(null);

      // Send request to bot engine
      const response = await APIService.syntheticInstruments.deleteInstrument(symbol) as { status: string; message?: string };

      if (response && response.status === 'success') {
        // Refresh instruments list from bot engine
        await loadInstruments();
      } else {
        throw new Error(response?.message || 'Failed to delete instrument');
      }
    } catch (err) {
      console.error('Failed to delete instrument:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete instrument');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleInstrument = async (symbol: string, enabled: boolean) => {
    try {
      setLoading(true);
      setError(null);

      // Send request to bot engine
      const response = (enabled 
        ? await APIService.syntheticInstruments.enableInstrument(symbol)
        : await APIService.syntheticInstruments.disableInstrument(symbol)) as { status: string; message?: string };

      if (response && response.status === 'success') {
        // Refresh instruments list from bot engine
        await loadInstruments();
      } else {
        throw new Error(response?.message || `Failed to ${enabled ? 'enable' : 'disable'} instrument`);
      }
    } catch (err) {
      console.error(`Failed to ${enabled ? 'enable' : 'disable'} instrument:`, err);
      setError(err instanceof Error ? err.message : `Failed to ${enabled ? 'enable' : 'disable'} instrument`);
    } finally {
      setLoading(false);
    }
  };


  const resetForm = () => {
    setFormData({
      symbol: '',
      name: '',
      type: 'volatility',
      min_lot: 0.01,
      max_lot: 10.0,
      spread_limit: 0.5,
      enabled: true,
      point_value: 1.0,
      volatility_threshold: 0.02,
      risk_level: 'medium'
    });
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

  const getStatusIcon = (enabled: boolean) => {
    return enabled ? 
      <CheckCircle className="h-4 w-4 text-green-500" /> : 
      <XCircle className="h-4 w-4 text-red-500" />;
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Synthetic Instrument Management</h2>
          <p className="text-muted-foreground">
            Manage synthetic trading instruments. Bot Engine is the single source of truth.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            {instruments.length} instruments
          </Badge>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Instrument
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Synthetic Instrument</DialogTitle>
                <DialogDescription>
                  Add a new synthetic trading instrument. The Bot Engine will handle registration and activation.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="symbol">Symbol *</Label>
                  <Input
                    id="symbol"
                    value={formData.symbol}
                    onChange={(e) => setFormData({...formData, symbol: e.target.value})}
                    placeholder="e.g., V75, V100, BOOM1000"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., Volatility 75 Index"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(value: any) => setFormData({...formData, type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="volatility">Volatility</SelectItem>
                      <SelectItem value="boom">Boom</SelectItem>
                      <SelectItem value="crash">Crash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="risk_level">Risk Level</Label>
                  <Select value={formData.risk_level} onValueChange={(value: any) => setFormData({...formData, risk_level: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="min_lot">Min Lot Size</Label>
                  <Input
                    id="min_lot"
                    type="number"
                    step="0.01"
                    value={formData.min_lot}
                    onChange={(e) => setFormData({...formData, min_lot: parseFloat(e.target.value)})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="max_lot">Max Lot Size</Label>
                  <Input
                    id="max_lot"
                    type="number"
                    step="0.01"
                    value={formData.max_lot}
                    onChange={(e) => setFormData({...formData, max_lot: parseFloat(e.target.value)})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="spread_limit">Spread Limit</Label>
                  <Input
                    id="spread_limit"
                    type="number"
                    step="0.01"
                    value={formData.spread_limit}
                    onChange={(e) => setFormData({...formData, spread_limit: parseFloat(e.target.value)})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="point_value">Point Value</Label>
                  <Input
                    id="point_value"
                    type="number"
                    step="0.01"
                    value={formData.point_value}
                    onChange={(e) => setFormData({...formData, point_value: parseFloat(e.target.value)})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="volatility_threshold">Volatility Threshold</Label>
                  <Input
                    id="volatility_threshold"
                    type="number"
                    step="0.001"
                    value={formData.volatility_threshold}
                    onChange={(e) => setFormData({...formData, volatility_threshold: parseFloat(e.target.value)})}
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="enabled"
                    checked={formData.enabled}
                    onCheckedChange={(checked) => setFormData({...formData, enabled: checked})}
                  />
                  <Label htmlFor="enabled">Enabled</Label>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => handleAddInstrument(formData)} disabled={loading}>
                  {loading ? 'Adding...' : 'Add Instrument'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2 text-red-800">
              <AlertTriangle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instruments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Active Instruments</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Activity className="h-6 w-6 animate-spin mr-2" />
              Loading instruments...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Lot Range</TableHead>
                  <TableHead>Point Value</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {instruments.map((instrument) => (
                  <TableRow key={instrument.symbol}>
                    <TableCell className="font-medium">
                      {instrument.symbol}
                    </TableCell>
                    <TableCell>{instrument.name}</TableCell>
                    <TableCell>
                      <Badge className={getInstrumentTypeColor(instrument.type)}>
                        {getInstrumentTypeIcon(instrument.type)}
                        <span className="ml-1 capitalize">{instrument.type}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(Boolean(instrument.enabled))}
                        <span className={instrument.enabled ? 'text-green-600' : 'text-red-600'}>
                          {instrument.enabled ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getRiskLevelColor(String(instrument.risk_level))}>
                        {String(instrument.risk_level)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {String(instrument.min_lot)} - {String(instrument.max_lot)}
                    </TableCell>
                    <TableCell>{String(instrument.point_value)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleInstrument(instrument.symbol, !instrument.enabled)}
                          disabled={loading}
                        >
                          {instrument.enabled ? (
                            <>
                              <Pause className="h-3 w-3 mr-1" />
                              Disable
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3 mr-1" />
                              Enable
                            </>
                          )}
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Instrument</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {instrument.symbol}? 
                                This action cannot be undone. The Bot Engine will handle cleanup 
                                of positions and data streams.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteInstrument(instrument.symbol)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
