"use client"

import React, { useState, useEffect } from 'react';

import { 
  Play, 
  Settings, 
  Zap, 
  Target,
  Activity
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { API_CONFIG } from '@/lib/api-config';
import { 
  orderManagementService
} from '@/services/order-management-service';

import type {
  Order,
  OrderBook,
  OrderStatistics
} from '@/services/order-management-service';


export default function OrderExecutionEngine() {
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [statistics, setStatistics] = useState<OrderStatistics | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('Volatility 75 Index');
  const [orderType, setOrderType] = useState<string>('MARKET');
  const [side, setSide] = useState<string>('BUY');
  const [quantity, setQuantity] = useState<number>(0.1);
  const [price, setPrice] = useState<number>(0);
  const [stopPrice, setStopPrice] = useState<number>(0);
  const [limitPrice, setLimitPrice] = useState<number>(0);
  const [takeProfit, setTakeProfit] = useState<number>(0);
  const [stopLoss, setStopLoss] = useState<number>(0);
  const [timeInForce, setTimeInForce] = useState<string>('GTC');
  const [slippageTolerance, setSlippageTolerance] = useState<number>(0.0001);
  const [maxSlippage, setMaxSlippage] = useState<number>(0.0005);
  const [executionSpeed, setExecutionSpeed] = useState<number>(1);
  const [riskLevel, setRiskLevel] = useState<string>('MEDIUM');
  const [priority, setPriority] = useState<string>('NORMAL');
  const [autoExecute, setAutoExecute] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);

  const symbols = ['Volatility 75 Index', 'Volatility 100 Index', 'Volatility 150 Index', 'Boom 500 Index', 'Crash 1000 Index'];

  useEffect(() => {
    loadOrderBook();
    loadStatistics();
    
    // Subscribe to real-time updates
    const unsubscribeOrderBook = orderManagementService.subscribe(
      'orderbook_updated', 
      (data) => setOrderBook(data as unknown as OrderBook)
    );
    const unsubscribeStatistics = orderManagementService.subscribe(
      'statistics_updated', 
      (data) => setStatistics(data as unknown as OrderStatistics)
    );

    return () => {
      unsubscribeOrderBook();
      unsubscribeStatistics();
    };
  }, [selectedSymbol]);

  const loadOrderBook = async () => {
    try {
      const book = await orderManagementService.getOrderBook(selectedSymbol);
      setOrderBook(book);
      // Set default price to mid price
      setPrice(book.midPrice);
    } catch (error) {
      console.error('Failed to load order book:', error);
    }
  };

  const loadStatistics = async () => {
    try {
      const stats = await orderManagementService.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  };

  const executeOrder = async () => {
    setLoading(true);
    try {
      const orderData: Partial<Order> = {
        symbol: selectedSymbol,
        type: orderType as 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT',
        side: side as 'BUY' | 'SELL',
        quantity,
        price: orderType === 'MARKET' ? undefined : price,
        stopPrice: orderType === 'STOP' || orderType === 'STOP_LIMIT' ? stopPrice : undefined,
        limitPrice: orderType === 'LIMIT' || orderType === 'STOP_LIMIT' ? limitPrice : undefined,
        takeProfit: takeProfit > 0 ? takeProfit : undefined,
        stopLoss: stopLoss > 0 ? stopLoss : undefined,
        timeInForce: timeInForce as 'GTC' | 'IOC' | 'FOK' | 'DAY',
        metadata: {
          orderSource: 'MANUAL',
          riskLevel: riskLevel as 'LOW' | 'MEDIUM' | 'HIGH',
          priority: priority as 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT',
          tags: ['manual', 'execution-engine'],
          notes: `Executed via Order Execution Engine`
        }
      };

      await orderManagementService.createOrder(API_CONFIG.endpoints.orders, orderData);
      
      // Reset form
      setQuantity(0.1);
      setPrice(orderBook?.midPrice || 0);
      setStopPrice(0);
      setLimitPrice(0);
      setTakeProfit(0);
      setStopLoss(0);
    } catch (error) {
      console.error('Failed to execute order:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateRiskReward = () => {
    if (!takeProfit || !stopLoss || !price) return 0;
    const risk = Math.abs(price - stopLoss);
    const reward = Math.abs(takeProfit - price);
    return risk > 0 ? reward / risk : 0;
  };


  const formatPrice = (price: number) => {
    return price.toFixed(5);
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(3)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Order Execution Engine</h2>
          <p className="text-muted-foreground">
            Advanced order execution with slippage control and risk management
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            checked={autoExecute}
            onCheckedChange={setAutoExecute}
          />
          <Label>Auto Execute</Label>
        </div>
      </div>

      {/* Order Book Display */}
      {orderBook && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Order Book - {orderBook.symbol}
            </CardTitle>
            <CardDescription>
              Spread: {formatPrice(orderBook.spread)} | Mid Price: {formatPrice(orderBook.midPrice)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {/* Bids */}
              <div>
                <h4 className="font-medium text-green-600 mb-2">Bids</h4>
                <div className="space-y-1">
                  {orderBook.bids.map((bid, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-green-600">{formatPrice(bid.price)}</span>
                      <span>{bid.quantity}</span>
                      <span className="text-muted-foreground">({bid.orders})</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Asks */}
              <div>
                <h4 className="font-medium text-red-600 mb-2">Asks</h4>
                <div className="space-y-1">
                  {orderBook.asks.map((ask, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-red-600">{formatPrice(ask.price)}</span>
                      <span>{ask.quantity}</span>
                      <span className="text-muted-foreground">({ask.orders})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Order Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Order Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Symbol Selection */}
            <div>
              <Label htmlFor="symbol">Symbol</Label>
              <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Symbol" />
                </SelectTrigger>
                <SelectContent>
                  {symbols.map((symbol) => (
                    <SelectItem key={symbol} value={symbol}>{symbol}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Order Type */}
            <div>
              <Label htmlFor="orderType">Order Type</Label>
              <Select value={orderType} onValueChange={setOrderType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Order Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MARKET">Market</SelectItem>
                  <SelectItem value="LIMIT">Limit</SelectItem>
                  <SelectItem value="STOP">Stop</SelectItem>
                  <SelectItem value="STOP_LIMIT">Stop Limit</SelectItem>
                  <SelectItem value="OCO">OCO (One-Cancels-Other)</SelectItem>
                  <SelectItem value="BRACKET">Bracket</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Side */}
            <div>
              <Label htmlFor="side">Side</Label>
              <Select value={side} onValueChange={setSide}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Side" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BUY">Buy</SelectItem>
                  <SelectItem value="SELL">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quantity */}
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
              />
            </div>

            {/* Price (for Limit orders) */}
            {(orderType === 'LIMIT' || orderType === 'STOP_LIMIT') && (
              <div>
                <Label htmlFor="price">Limit Price</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.00001"
                  value={price}
                  onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                />
              </div>
            )}

            {/* Stop Price (for Stop orders) */}
            {(orderType === 'STOP' || orderType === 'STOP_LIMIT') && (
              <div>
                <Label htmlFor="stopPrice">Stop Price</Label>
                <Input
                  id="stopPrice"
                  type="number"
                  step="0.00001"
                  value={stopPrice}
                  onChange={(e) => setStopPrice(parseFloat(e.target.value) || 0)}
                />
              </div>
            )}

            {/* Take Profit */}
            <div>
              <Label htmlFor="takeProfit">Take Profit (Optional)</Label>
              <Input
                id="takeProfit"
                type="number"
                step="0.00001"
                value={takeProfit}
                onChange={(e) => setTakeProfit(parseFloat(e.target.value) || 0)}
              />
            </div>

            {/* Stop Loss */}
            <div>
              <Label htmlFor="stopLoss">Stop Loss (Optional)</Label>
              <Input
                id="stopLoss"
                type="number"
                step="0.00001"
                value={stopLoss}
                onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
              />
            </div>

            {/* Time in Force */}
            <div>
              <Label htmlFor="timeInForce">Time in Force</Label>
              <Select value={timeInForce} onValueChange={setTimeInForce}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Time in Force" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GTC">Good Till Cancelled</SelectItem>
                  <SelectItem value="IOC">Immediate or Cancel</SelectItem>
                  <SelectItem value="FOK">Fill or Kill</SelectItem>
                  <SelectItem value="DAY">Day Order</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Execution Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Zap className="h-5 w-5 mr-2" />
              Execution Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Slippage Tolerance */}
            <div>
              <Label htmlFor="slippageTolerance">Slippage Tolerance</Label>
              <div className="space-y-2">
                <Slider
                  value={[slippageTolerance * 100000]}
                  onValueChange={(value) => setSlippageTolerance(value[0] / 100000)}
                  max={10}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">
                  {formatPercentage(slippageTolerance)}
                </div>
              </div>
            </div>

            {/* Max Slippage */}
            <div>
              <Label htmlFor="maxSlippage">Max Slippage</Label>
              <div className="space-y-2">
                <Slider
                  value={[maxSlippage * 100000]}
                  onValueChange={(value) => setMaxSlippage(value[0] / 100000)}
                  max={50}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">
                  {formatPercentage(maxSlippage)}
                </div>
              </div>
            </div>

            {/* Execution Speed */}
            <div>
              <Label htmlFor="executionSpeed">Execution Speed</Label>
              <div className="space-y-2">
                <Slider
                  value={[executionSpeed]}
                  onValueChange={(value) => setExecutionSpeed(value[0])}
                  max={5}
                  step={1}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">
                  {executionSpeed === 1 ? 'Fast' : 
                   executionSpeed === 2 ? 'Medium' : 
                   executionSpeed === 3 ? 'Slow' : 
                   executionSpeed === 4 ? 'Very Slow' : 'Ultra Slow'}
                </div>
              </div>
            </div>

            {/* Risk Level */}
            <div>
              <Label htmlFor="riskLevel">Risk Level</Label>
              <Select value={riskLevel} onValueChange={setRiskLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="NORMAL">Normal</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Order Summary */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Order Summary</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Symbol:</span>
                  <span className="font-medium">{selectedSymbol}</span>
                </div>
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span className="font-medium">{orderType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Side:</span>
                  <span className="font-medium">{side}</span>
                </div>
                <div className="flex justify-between">
                  <span>Quantity:</span>
                  <span className="font-medium">{quantity}</span>
                </div>
                {price > 0 && (
                  <div className="flex justify-between">
                    <span>Price:</span>
                    <span className="font-medium">{formatPrice(price)}</span>
                  </div>
                )}
                {takeProfit > 0 && (
                  <div className="flex justify-between">
                    <span>Take Profit:</span>
                    <span className="font-medium text-green-600">{formatPrice(takeProfit)}</span>
                  </div>
                )}
                {stopLoss > 0 && (
                  <div className="flex justify-between">
                    <span>Stop Loss:</span>
                    <span className="font-medium text-red-600">{formatPrice(stopLoss)}</span>
                  </div>
                )}
                {calculateRiskReward() > 0 && (
                  <div className="flex justify-between">
                    <span>Risk/Reward:</span>
                    <span className="font-medium">{calculateRiskReward().toFixed(2)}R</span>
                  </div>
                )}
              </div>
            </div>

            {/* Execute Button */}
            <Button 
              onClick={executeOrder} 
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Activity className="h-4 w-4 mr-2 animate-spin" />
                  Executing...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Execute Order
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Execution Statistics */}
      {statistics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Execution Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {formatPercentage(statistics.fillRate)}
                </div>
                <div className="text-sm text-muted-foreground">Fill Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {statistics.averageFillTime}ms
                </div>
                <div className="text-sm text-muted-foreground">Avg Fill Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {formatPercentage(statistics.averageSlippage * 100)}
                </div>
                <div className="text-sm text-muted-foreground">Avg Slippage</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {formatPercentage(statistics.successRate)}
                </div>
                <div className="text-sm text-muted-foreground">Success Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
