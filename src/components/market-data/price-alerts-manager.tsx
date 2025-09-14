"use client"

import React, { useState } from 'react';

import { 
  Bell, 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp,
  TrendingDown,
  Volume2,
  Activity,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';


import type { PriceAlert } from '@/services/market-data-service';

interface PriceAlertsManagerProps {
  alerts: PriceAlert[];
  onCreateAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateAlert: (id: string, updates: Partial<PriceAlert>) => Promise<void>;
  onDeleteAlert: (id: string) => Promise<void>;
  isLoading: boolean;
}

export function PriceAlertsManager({ 
  alerts, 
  onCreateAlert, 
  onUpdateAlert, 
  onDeleteAlert, 
  isLoading 
}: PriceAlertsManagerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState<PriceAlert | null>(null);
  const [formData, setFormData] = useState({
    symbol: '',
    type: 'price_above' as PriceAlert['type'],
    condition: '',
    message: ''
  });

  const handleCreateAlert = async () => {
    if (!formData.symbol || !formData.condition || !formData.message) {
      return;
    }

    try {
      await onCreateAlert({
        symbol: formData.symbol,
        type: formData.type,
        condition: parseFloat(formData.condition),
        currentValue: 0,
        isActive: true,
        message: formData.message
      });

      setFormData({ symbol: '', type: 'price_above', condition: '', message: '' });
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Failed to create alert:', error);
    }
  };

  const handleEditAlert = async () => {
    if (!editingAlert || !formData.condition || !formData.message) {
      return;
    }

    try {
      await onUpdateAlert(editingAlert.id, {
        condition: parseFloat(formData.condition),
        message: formData.message,
        isActive: true
      });

      setEditingAlert(null);
      setFormData({ symbol: '', type: 'price_above', condition: '', message: '' });
    } catch (error) {
      console.error('Failed to update alert:', error);
    }
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      await onDeleteAlert(id);
    } catch (error) {
      console.error('Failed to delete alert:', error);
    }
  };

  const handleToggleAlert = async (alert: PriceAlert) => {
    try {
      await onUpdateAlert(alert.id, { isActive: !alert.isActive });
    } catch (error) {
      console.error('Failed to toggle alert:', error);
    }
  };

  const openEditDialog = (alert: PriceAlert) => {
    setEditingAlert(alert);
    setFormData({
      symbol: alert.symbol,
      type: alert.type,
      condition: alert.condition.toString(),
      message: alert.message
    });
  };

  const getAlertTypeIcon = (type: PriceAlert['type']) => {
    switch (type) {
      case 'price_above':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'price_below':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'volume_spike':
        return <Volume2 className="h-4 w-4 text-blue-600" />;
      case 'volatility_spike':
        return <Activity className="h-4 w-4 text-orange-600" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getAlertTypeLabel = (type: PriceAlert['type']) => {
    switch (type) {
      case 'price_above':
        return 'Price Above';
      case 'price_below':
        return 'Price Below';
      case 'volume_spike':
        return 'Volume Spike';
      case 'volatility_spike':
        return 'Volatility Spike';
      default:
        return type;
    }
  };

  const getStatusBadge = (alert: PriceAlert) => {
    if (alert.triggeredAt) {
      return <Badge variant="secondary" className="bg-green-100 text-green-800">Triggered</Badge>;
    }
    if (alert.isActive) {
      return <Badge variant="default" className="bg-blue-100 text-blue-800">Active</Badge>;
    }
    return <Badge variant="outline">Inactive</Badge>;
  };

  const formatNumber = (value: number, decimals: number = 4) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const activeAlerts = alerts.filter(alert => alert.isActive);
  const triggeredAlerts = alerts.filter(alert => alert.triggeredAt);
  const inactiveAlerts = alerts.filter(alert => !alert.isActive && !alert.triggeredAt);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Price Alerts</h2>
          <p className="text-muted-foreground">
            Monitor price movements and market conditions
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Alert
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Price Alert</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="symbol">Symbol</Label>
                <Input
                  id="symbol"
                  value={formData.symbol}
                  onChange={(e) => setFormData(prev => ({ ...prev, symbol: e.target.value }))}
                  placeholder="e.g., EURUSD"
                />
              </div>
              <div>
                <Label htmlFor="type">Alert Type</Label>
                <Select value={formData.type} onValueChange={(value: PriceAlert['type']) => setFormData(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="price_above">Price Above</SelectItem>
                    <SelectItem value="price_below">Price Below</SelectItem>
                    <SelectItem value="volume_spike">Volume Spike</SelectItem>
                    <SelectItem value="volatility_spike">Volatility Spike</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="condition">Condition Value</Label>
                <Input
                  id="condition"
                  type="number"
                  step="0.0001"
                  value={formData.condition}
                  onChange={(e) => setFormData(prev => ({ ...prev, condition: e.target.value }))}
                  placeholder="e.g., 1.1000"
                />
              </div>
              <div>
                <Label htmlFor="message">Alert Message</Label>
                <Input
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="e.g., EURUSD reached target price"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateAlert}>
                  Create Alert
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
              <Bell className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold">{activeAlerts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Triggered</p>
                <p className="text-2xl font-bold">{triggeredAlerts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold">{inactiveAlerts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <span>All Alerts</span>
            <Badge variant="outline">{alerts.length} total</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2">Loading alerts...</span>
            </div>
          ) : alerts.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mb-4" />
              <p className="text-lg font-medium">No alerts created</p>
              <p className="text-sm">Create your first price alert to monitor market conditions</p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Symbol</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Current Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Triggered</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alerts.map((alert) => (
                    <TableRow key={alert.id}>
                      <TableCell>
                        <span className="font-medium">{alert.symbol}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getAlertTypeIcon(alert.type)}
                          <span>{getAlertTypeLabel(alert.type)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{formatNumber(alert.condition)}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-muted-foreground">
                          {alert.currentValue > 0 ? formatNumber(alert.currentValue) : 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(alert)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{formatDate(alert.createdAt)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {alert.triggeredAt ? (
                          <div className="flex items-center space-x-1 text-sm text-green-600">
                            <CheckCircle className="h-3 w-3" />
                            <span>{formatDate(alert.triggeredAt)}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">Not triggered</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleAlert(alert)}
                          >
                            {alert.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(alert)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteAlert(alert.id)}
                          >
                            <Trash2 className="h-3 w-3" />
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

      {/* Edit Dialog */}
      <Dialog open={!!editingAlert} onOpenChange={() => setEditingAlert(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Price Alert</DialogTitle>
          </DialogHeader>
          {editingAlert && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-condition">Condition Value</Label>
                <Input
                  id="edit-condition"
                  type="number"
                  step="0.0001"
                  value={formData.condition}
                  onChange={(e) => setFormData(prev => ({ ...prev, condition: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-message">Alert Message</Label>
                <Input
                  id="edit-message"
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingAlert(null)}>
                  Cancel
                </Button>
                <Button onClick={handleEditAlert}>
                  Update Alert
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
