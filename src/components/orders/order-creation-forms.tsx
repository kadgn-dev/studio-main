"use client"

import React, { useState } from 'react';

import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  ArrowUpDown, 
  Activity, 
  Split, 
  Layers, 
  Timer, 
  BarChart3,
  Database,
  Shield,
  Zap,
  Clock,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  OrderType, 
  OrderSide, 
  TimeInForce, 
  ExecutionMode, 
  OrderPriority
} from '@/services/enhanced-order-management-service';

import type {
  EnhancedOrder
} from '@/services/enhanced-order-management-service';

interface OrderCreationFormsProps {
  showCreateOrder: boolean;
  onClose: () => void;
  onCreateOrder: (orderData: Partial<EnhancedOrder>) => Promise<void>;
}

export function OrderCreationForms({ 
  showCreateOrder, 
  onClose, 
  onCreateOrder 
}: OrderCreationFormsProps) {
  const [selectedOrderType, setSelectedOrderType] = useState<OrderType>(OrderType.MARKET);
  const [orderData, setOrderData] = useState<Partial<EnhancedOrder>>({
    symbol: 'V100',
    side: OrderSide.BUY,
    type: OrderType.MARKET,
    quantity: 0.1,
    timeInForce: TimeInForce.GTC,
    executionMode: ExecutionMode.IMMEDIATE,
    priority: OrderPriority.NORMAL,
    metadata: {
      strategy: 'ICT',
      session: 'London',
      riskLevel: 'medium',
      notes: '',
      tags: []
    },
    riskControls: {
      maxSlippage: 0.5,
      maxCommission: 1.0,
      stopLoss: 0,
      takeProfit: 0,
      trailingStop: false,
      trailingDistance: 0
    },
    executionDetails: {
      venue: 'MT5',
      routing: 'smart',
      algorithm: 'immediate',
      darkPool: false
    }
  });

  const [isCreating, setIsCreating] = useState(false);
  const [createStatus, setCreateStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const getOrderTypeIcon = (type: OrderType) => {
    switch (type) {
      case OrderType.MARKET:
        return <Target className="h-4 w-4 text-blue-600" />;
      case OrderType.LIMIT:
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case OrderType.STOP:
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case OrderType.STOP_LIMIT:
        return <ArrowUpDown className="h-4 w-4 text-orange-600" />;
      case OrderType.TRAILING_STOP:
        return <Activity className="h-4 w-4 text-purple-600" />;
      case OrderType.OCO:
        return <Split className="h-4 w-4 text-yellow-600" />;
      case OrderType.BRACKET:
        return <Layers className="h-4 w-4 text-indigo-600" />;
      case OrderType.ICEBERG:
        return <Database className="h-4 w-4 text-cyan-600" />;
      case OrderType.TWAP:
        return <Timer className="h-4 w-4 text-pink-600" />;
      case OrderType.VWAP:
        return <BarChart3 className="h-4 w-4 text-teal-600" />;
      default:
        return <Target className="h-4 w-4 text-gray-600" />;
    }
  };

  const getOrderTypeDescription = (type: OrderType) => {
    switch (type) {
      case OrderType.MARKET:
        return 'Execute immediately at current market price';
      case OrderType.LIMIT:
        return 'Execute only at specified price or better';
      case OrderType.STOP:
        return 'Execute when price reaches stop level';
      case OrderType.STOP_LIMIT:
        return 'Stop order that becomes limit order when triggered';
      case OrderType.TRAILING_STOP:
        return 'Stop order that follows price movement';
      case OrderType.OCO:
        return 'One Cancels Other - two orders, one cancels the other';
      case OrderType.BRACKET:
        return 'Entry order with stop loss and take profit';
      case OrderType.ICEBERG:
        return 'Large order split into smaller visible portions';
      case OrderType.TWAP:
        return 'Time Weighted Average Price execution';
      case OrderType.VWAP:
        return 'Volume Weighted Average Price execution';
      default:
        return 'Standard order type';
    }
  };

  const getTimeInForceDescription = (timeInForce: TimeInForce) => {
    switch (timeInForce) {
      case TimeInForce.GTC:
        return 'Good Till Canceled - order remains active until filled or canceled';
      case TimeInForce.DAY:
        return 'Day Order - order expires at end of trading day';
      case TimeInForce.IOC:
        return 'Immediate or Cancel - execute immediately or cancel remaining';
      case TimeInForce.FOK:
        return 'Fill or Kill - execute completely or cancel entire order';
      default:
        return 'Standard time in force';
    }
  };

  const handleCreateOrder = async () => {
    setIsCreating(true);
    setCreateStatus('idle');

    try {
      await onCreateOrder(orderData);
      setCreateStatus('success');
      setTimeout(() => {
        onClose();
        setCreateStatus('idle');
      }, 2000);
    } catch (error) {
      console.error('Failed to create order:', error);
      setCreateStatus('error');
    } finally {
      setIsCreating(false);
    }
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  return (
    <Dialog open={showCreateOrder} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Create Enhanced Order</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-4 w-4" />
                <span>Order Type</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.values(OrderType).map((type) => (
                  <div
                    key={type}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedOrderType === type
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => {
                      setSelectedOrderType(type);
                      setOrderData(prev => ({ ...prev, type }));
                    }}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      {getOrderTypeIcon(type)}
                      <span className="font-medium text-sm">
                        {type.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {getOrderTypeDescription(type)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Basic Order Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4" />
                <span>Order Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="symbol">Symbol</Label>
                  <Select
                    value={orderData.symbol}
                    onValueChange={(value) => setOrderData(prev => ({ ...prev, symbol: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="V100">V100 - Volatility 100 Index</SelectItem>
                      <SelectItem value="V75">V75 - Volatility 75 Index</SelectItem>
                      <SelectItem value="B500">B500 - Boom 500 Index</SelectItem>
                      <SelectItem value="C500">C500 - Crash 500 Index</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="side">Side</Label>
                  <Select
                    value={orderData.side}
                    onValueChange={(value) => setOrderData(prev => ({ ...prev, side: value as OrderSide }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={OrderSide.BUY}>Buy</SelectItem>
                      <SelectItem value={OrderSide.SELL}>Sell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="100"
                    value={orderData.quantity}
                    onChange={(e) => setOrderData(prev => ({ ...prev, quantity: parseFloat(e.target.value) || 0 }))}
                  />
                </div>

                {(selectedOrderType === OrderType.LIMIT || selectedOrderType === OrderType.STOP_LIMIT) && (
                  <div>
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={orderData.price || ''}
                      onChange={(e) => setOrderData(prev => ({ ...prev, price: parseFloat(e.target.value) || undefined }))}
                    />
                  </div>
                )}

                {(selectedOrderType === OrderType.STOP || selectedOrderType === OrderType.STOP_LIMIT || selectedOrderType === OrderType.TRAILING_STOP) && (
                  <div>
                    <Label htmlFor="stopPrice">Stop Price</Label>
                    <Input
                      id="stopPrice"
                      type="number"
                      step="0.01"
                      value={orderData.stopPrice || ''}
                      onChange={(e) => setOrderData(prev => ({ ...prev, stopPrice: parseFloat(e.target.value) || undefined }))}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Time in Force Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>Time in Force</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.values(TimeInForce).map((timeInForce) => (
                  <div
                    key={timeInForce}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      orderData.timeInForce === timeInForce
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setOrderData(prev => ({ ...prev, timeInForce }))}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      {timeInForce === TimeInForce.GTC && <Shield className="h-4 w-4 text-green-600" />}
                      {timeInForce === TimeInForce.DAY && <Clock className="h-4 w-4 text-blue-600" />}
                      {timeInForce === TimeInForce.IOC && <AlertTriangle className="h-4 w-4 text-orange-600" />}
                      {timeInForce === TimeInForce.FOK && <Zap className="h-4 w-4 text-red-600" />}
                      <span className="font-medium text-sm">
                        {timeInForce.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {getTimeInForceDescription(timeInForce)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Execution Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-4 w-4" />
                <span>Execution Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="executionMode">Execution Mode</Label>
                  <Select
                    value={orderData.executionMode}
                    onValueChange={(value) => setOrderData(prev => ({ ...prev, executionMode: value as ExecutionMode }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ExecutionMode.IMMEDIATE}>Immediate</SelectItem>
                      <SelectItem value={ExecutionMode.SCHEDULED}>Scheduled</SelectItem>
                      <SelectItem value={ExecutionMode.CONDITIONAL}>Conditional</SelectItem>
                      <SelectItem value={ExecutionMode.ALGORITHMIC}>Algorithmic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={orderData.priority}
                    onValueChange={(value) => setOrderData(prev => ({ ...prev, priority: value as OrderPriority }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={OrderPriority.LOW}>Low</SelectItem>
                      <SelectItem value={OrderPriority.NORMAL}>Normal</SelectItem>
                      <SelectItem value={OrderPriority.HIGH}>High</SelectItem>
                      <SelectItem value={OrderPriority.URGENT}>Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>Risk Controls</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxSlippage">Max Slippage (%)</Label>
                  <Input
                    id="maxSlippage"
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={orderData.riskControls?.maxSlippage || 0}
                    onChange={(e) => setOrderData(prev => ({
                      ...prev,
                      riskControls: {
                        ...prev.riskControls!,
                        maxSlippage: parseFloat(e.target.value) || 0
                      }
                    }))}
                  />
                </div>

                <div>
                  <Label htmlFor="maxCommission">Max Commission ($)</Label>
                  <Input
                    id="maxCommission"
                    type="number"
                    step="0.1"
                    min="0"
                    value={orderData.riskControls?.maxCommission || 0}
                    onChange={(e) => setOrderData(prev => ({
                      ...prev,
                      riskControls: {
                        ...prev.riskControls!,
                        maxCommission: parseFloat(e.target.value) || 0
                      }
                    }))}
                  />
                </div>

                <div>
                  <Label htmlFor="stopLoss">Stop Loss</Label>
                  <Input
                    id="stopLoss"
                    type="number"
                    step="0.01"
                    value={orderData.riskControls?.stopLoss || ''}
                    onChange={(e) => setOrderData(prev => ({
                      ...prev,
                      riskControls: {
                        ...prev.riskControls!,
                        stopLoss: parseFloat(e.target.value) || 0
                      }
                    }))}
                  />
                </div>

                <div>
                  <Label htmlFor="takeProfit">Take Profit</Label>
                  <Input
                    id="takeProfit"
                    type="number"
                    step="0.01"
                    value={orderData.riskControls?.takeProfit || ''}
                    onChange={(e) => setOrderData(prev => ({
                      ...prev,
                      riskControls: {
                        ...prev.riskControls!,
                        takeProfit: parseFloat(e.target.value) || 0
                      }
                    }))}
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="trailingStop"
                      checked={orderData.riskControls?.trailingStop || false}
                      onCheckedChange={(checked) => setOrderData(prev => ({
                        ...prev,
                        riskControls: {
                          ...prev.riskControls!,
                          trailingStop: checked
                        }
                      }))}
                    />
                    <Label htmlFor="trailingStop">Enable Trailing Stop</Label>
                  </div>
                </div>

                {orderData.riskControls?.trailingStop && (
                  <div>
                    <Label htmlFor="trailingDistance">Trailing Distance</Label>
                    <Input
                      id="trailingDistance"
                      type="number"
                      step="0.01"
                      value={orderData.riskControls?.trailingDistance || ''}
                      onChange={(e) => setOrderData(prev => ({
                        ...prev,
                        riskControls: {
                          ...prev.riskControls!,
                          trailingDistance: parseFloat(e.target.value) || 0
                        }
                      }))}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Order Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-4 w-4" />
                <span>Order Notes</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any notes about this order..."
                    value={orderData.metadata?.notes || ''}
                    onChange={(e) => setOrderData(prev => ({
                      ...prev,
                      metadata: {
                        ...prev.metadata!,
                        notes: e.target.value
                      }
                    }))}
                  />
                </div>

                <div>
                  <Label htmlFor="strategy">Strategy</Label>
                  <Select
                    value={orderData.metadata?.strategy || 'ICT'}
                    onValueChange={(value) => setOrderData(prev => ({
                      ...prev,
                      metadata: {
                        ...prev.metadata!,
                        strategy: value
                      }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ICT">ICT</SelectItem>
                      <SelectItem value="SMC">SMC</SelectItem>
                      <SelectItem value="Confluence">Confluence</SelectItem>
                      <SelectItem value="ML">ML Adaptive</SelectItem>
                      <SelectItem value="Fallback">Fallback</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="session">Trading Session</Label>
                  <Select
                    value={orderData.metadata?.session || 'London'}
                    onValueChange={(value) => setOrderData(prev => ({
                      ...prev,
                      metadata: {
                        ...prev.metadata!,
                        session: value
                      }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asian">Asian</SelectItem>
                      <SelectItem value="London">London</SelectItem>
                      <SelectItem value="New York">New York</SelectItem>
                      <SelectItem value="Overlap">Overlap</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span>Order Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Order Type</span>
                  <div className="flex items-center space-x-2">
                    {getOrderTypeIcon(selectedOrderType)}
                    <span className="font-medium">{selectedOrderType.replace('_', ' ').toUpperCase()}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Symbol</span>
                  <span className="font-medium">{orderData.symbol}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Side</span>
                  <Badge className={orderData.side === OrderSide.BUY ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                    {orderData.side?.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Quantity</span>
                  <span className="font-medium">{formatNumber(orderData.quantity || 0)}</span>
                </div>
                {orderData.price && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Price</span>
                    <span className="font-medium">{formatNumber(orderData.price)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Time in Force</span>
                  <Badge className={
                    orderData.timeInForce === TimeInForce.GTC ? 'bg-green-100 text-green-800' :
                    orderData.timeInForce === TimeInForce.FOK ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }>
                    {orderData.timeInForce?.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Priority</span>
                  <Badge className={
                    orderData.priority === OrderPriority.URGENT ? 'bg-red-100 text-red-800' :
                    orderData.priority === OrderPriority.HIGH ? 'bg-orange-100 text-orange-800' :
                    orderData.priority === OrderPriority.NORMAL ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }>
                    {orderData.priority?.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Create Status */}
          {createStatus === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-green-800 font-medium">Order created successfully!</span>
              </div>
            </div>
          )}

          {createStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="text-red-800 font-medium">Failed to create order. Please try again.</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateOrder}
              disabled={isCreating}
              className={createStatus === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </>
              ) : createStatus === 'success' ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Created
                </>
              ) : (
                <>
                  <Target className="h-4 w-4 mr-2" />
                  Create Order
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
