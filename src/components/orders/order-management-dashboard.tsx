"use client"

import React, { useState, useEffect } from 'react';

import { 
  Plus, 
  Edit, 
  CheckCircle, 
  XCircle, 
  Clock,
  TrendingUp,
  TrendingDown,
  Eye,
  Search,
  AlertTriangle,
  Settings,
  Download,
  Play,
  Copy
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { API_CONFIG } from '@/lib/api-config';
import { 
  orderManagementService
} from '@/services/order-management-service';

import type {
  Order,
  OrderExecution,
  OrderBook,
  OrderStatistics,
  OrderRisk,
  OrderTemplate,
  OrderAlert
} from '@/services/order-management-service';

export default function OrderManagementDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [executions, setExecutions] = useState<OrderExecution[]>([]);
  const [, setOrderBook] = useState<OrderBook | null>(null);
  const [statistics, setStatistics] = useState<OrderStatistics | null>(null);
  const [riskData, setRiskData] = useState<OrderRisk[]>([]);
  const [templates, setTemplates] = useState<OrderTemplate[]>([]);
  const [alerts, setAlerts] = useState<OrderAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [, setSelectedOrder] = useState<Order | null>(null);
  const [, setShowCreateOrder] = useState(false);
  const [, setShowCreateTemplate] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [symbolFilter, setSymbolFilter] = useState<string>('all');

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribeOrders = orderManagementService.subscribe('orders_updated', (data) => setOrders(data as unknown as Order[]));
    const unsubscribeExecutions = orderManagementService.subscribe('executions_updated', (data) => setExecutions(data as unknown as OrderExecution[]));
    const unsubscribeOrderBook = orderManagementService.subscribe('orderbook_updated', (data) => setOrderBook(data as unknown as OrderBook));
    const unsubscribeStatistics = orderManagementService.subscribe('statistics_updated', (data) => setStatistics(data as unknown as OrderStatistics));
    const unsubscribeRisk = orderManagementService.subscribe('risk_updated', (data) => setRiskData(data as unknown as OrderRisk[]));
    const unsubscribeTemplates = orderManagementService.subscribe('templates_updated', (data) => setTemplates(data as unknown as OrderTemplate[]));
    const unsubscribeAlerts = orderManagementService.subscribe('alerts_updated', (data) => setAlerts(data as unknown as OrderAlert[]));

    return () => {
      unsubscribeOrders();
      unsubscribeExecutions();
      unsubscribeOrderBook();
      unsubscribeStatistics();
      unsubscribeRisk();
      unsubscribeTemplates();
      unsubscribeAlerts();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        ordersData,
        executionsData,
        statisticsData,
        riskData,
        templatesData,
        alertsData
      ] = await Promise.all([
        orderManagementService.getOrders(API_CONFIG.endpoints.orders),
        orderManagementService.getExecutions(API_CONFIG.endpoints.executions),
        orderManagementService.getStatistics(API_CONFIG.endpoints.statistics),
        orderManagementService.getRiskData(API_CONFIG.endpoints.riskData),
        orderManagementService.getTemplates(API_CONFIG.endpoints.templates),
        orderManagementService.getAlerts(API_CONFIG.endpoints.alerts)
      ]);
      
      setOrders(ordersData);
      setExecutions(executionsData);
      setStatistics(statisticsData);
      setRiskData(riskData);
      setTemplates(templatesData);
      setAlerts(alertsData);
    } catch (error) {
      console.error('Failed to load order data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async (orderData: Partial<Order>) => {
    try {
      await orderManagementService.createOrder(API_CONFIG.endpoints.orders, orderData);
      setShowCreateOrder(false);
    } catch (error) {
      console.error('Failed to create order:', error);
    }
  };


  const cancelOrder = async (orderId: string) => {
    try {
      await orderManagementService.cancelOrder(`${API_CONFIG.endpoints.orders}/${orderId}`);
    } catch (error) {
      console.error('Failed to cancel order:', error);
    }
  };

  const cancelAllOrders = async (symbol?: string) => {
    try {
      const url = symbol 
        ? `${API_CONFIG.endpoints.orders}?symbol=${symbol}` 
        : API_CONFIG.endpoints.orders;
      await orderManagementService.cancelAllOrders(url);
    } catch (error) {
      console.error('Failed to cancel all orders:', error);
    }
  };


  const acknowledgeAlert = async (alertId: string) => {
    try {
      await orderManagementService.acknowledgeAlert(API_CONFIG.endpoints.alerts, alertId);
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'FILLED': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'PENDING': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'CANCELLED': return <XCircle className="h-4 w-4 text-gray-500" />;
      case 'REJECTED': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'FILLED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getSideIcon = (side: string) => {
    return side === 'BUY' ? 
      <TrendingUp className="h-4 w-4 text-green-500" /> : 
      <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  const getSideColor = (side: string) => {
    return side === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesSymbol = symbolFilter === 'all' || order.symbol === symbolFilter;
    
    return matchesSearch && matchesStatus && matchesSymbol;
  });

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Order Management Dashboard</h2>
          <p className="text-muted-foreground">
            Advanced order management and execution monitoring
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setShowCreateOrder(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Order
          </Button>
          <Button onClick={() => setShowCreateTemplate(true)} variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Templates
          </Button>
          <Button onClick={loadData} disabled={loading} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Alerts */}
      {unacknowledgedAlerts.length > 0 && (
        <Card className="border-l-4 border-l-orange-500">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Order Alerts ({unacknowledgedAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {unacknowledgedAlerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      alert.severity === 'CRITICAL' ? 'bg-red-500' :
                      alert.severity === 'ERROR' ? 'bg-red-400' :
                      alert.severity === 'WARNING' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`} />
                    <div>
                      <div className="font-medium">{alert.message}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => acknowledgeAlert(alert.id)}
                  >
                    Acknowledge
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistics */}
      {statistics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics?.totalOrders || 0}</div>
              <div className="text-xs text-muted-foreground">
                {statistics?.filledOrders || 0} filled, {statistics?.pendingOrders || 0} pending
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Fill Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercentage(statistics?.fillRate || 0)}</div>
              <div className="text-xs text-muted-foreground">
                {statistics?.averageFillTime || 0}ms avg fill time
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics?.totalVolume || 0}</div>
              <div className="text-xs text-muted-foreground">
                {formatCurrency(statistics?.totalCommission || 0)} commission
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercentage(statistics.successRate)}</div>
              <div className="text-xs text-muted-foreground">
                {formatPercentage(statistics.averageSlippage * 100)} avg slippage
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
        </TabsList>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <div>
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Search orders..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="FILLED">Filled</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="symbol">Symbol</Label>
                  <Select value={symbolFilter} onValueChange={setSymbolFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Symbols" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Symbols</SelectItem>
                      {Array.from(new Set(orders.map(o => o.symbol))).map(symbol => (
                        <SelectItem key={symbol} value={symbol}>{symbol}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button 
                    onClick={() => cancelAllOrders()} 
                    variant="destructive"
                    className="w-full"
                  >
                    Cancel All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(order.status)}
                      <div>
                        <CardTitle className="text-lg">{order.symbol}</CardTitle>
                        <CardDescription>Order #{order.id}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(order.status)}>
                        {order.status}
                      </Badge>
                      <Badge className={getSideColor(order.side)}>
                        {getSideIcon(order.side)}
                        <span className="ml-1">{order.side}</span>
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">Type</Label>
                      <div className="font-medium">{order.type}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Quantity</Label>
                      <div className="font-medium">{order.quantity}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Price</Label>
                      <div className="font-medium">
                        {order.averagePrice ? order.averagePrice.toFixed(5) : 
                         order.price ? order.price.toFixed(5) : 'Market'}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Time</Label>
                      <div className="font-medium">
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  {order.metadata.notes && (
                    <div className="mt-4">
                      <Label className="text-sm text-muted-foreground">Notes</Label>
                      <div className="text-sm">{order.metadata.notes}</div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{order.metadata.riskLevel}</Badge>
                      <Badge variant="outline">{order.metadata.priority}</Badge>
                      {order.strategyName && (
                        <Badge variant="outline">{order.strategyName}</Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      {order.status === 'PENDING' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Modify
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => cancelOrder(order.id)}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Cancel
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Executions Tab */}
        <TabsContent value="executions" className="space-y-4">
          <div className="space-y-4">
            {executions.map((execution) => (
              <Card key={execution.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{execution.symbol}</CardTitle>
                      <CardDescription>Execution #{execution.id}</CardDescription>
                    </div>
                    <Badge className={getSideColor(execution.side)}>
                      {getSideIcon(execution.side)}
                      <span className="ml-1">{execution.side}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">Quantity</Label>
                      <div className="font-medium">{execution.quantity}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Price</Label>
                      <div className="font-medium">{execution.price.toFixed(5)}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Commission</Label>
                      <div className="font-medium">{formatCurrency(execution.commission)}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Slippage</Label>
                      <div className="font-medium">{formatPercentage(execution.slippage * 100)}</div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Label className="text-sm text-muted-foreground">Execution Time</Label>
                    <div className="text-sm">
                      {new Date(execution.timestamp).toLocaleString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </div>
                    <Badge variant="outline">{template.type}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <Label className="text-muted-foreground">Symbol</Label>
                      <div className="font-medium">{template.symbol}</div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Side</Label>
                      <div className="font-medium">{template.side}</div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Quantity</Label>
                      <div className="font-medium">{template.quantity}</div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Risk Level</Label>
                      <div className="font-medium">{template.riskLevel}</div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    {template.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <Button
                      size="sm"
                      onClick={() => createOrder({
                        symbol: template.symbol,
                        type: template.type,
                        side: template.side,
                        quantity: template.quantity,
                        price: template.price,
                        stopPrice: template.stopPrice,
                        limitPrice: template.limitPrice,
                        takeProfit: template.takeProfit,
                        stopLoss: template.stopLoss,
                        timeInForce: template.timeInForce,
                        metadata: {
                          orderSource: 'MANUAL',
                          riskLevel: template.riskLevel,
                          priority: 'NORMAL',
                          tags: template.tags
                        }
                      })}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Use Template
                    </Button>
                    <div className="flex items-center space-x-1">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Risk Analysis Tab */}
        <TabsContent value="risk" className="space-y-4">
          <div className="space-y-4">
            {riskData.map((risk) => (
              <Card key={risk.orderId}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{risk.symbol}</CardTitle>
                      <CardDescription>Order #{risk.orderId}</CardDescription>
                    </div>
                    <Badge className={
                      risk.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      risk.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                      risk.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }>
                      {risk.riskLevel} Risk
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">Max Loss</Label>
                      <div className="font-medium">{formatCurrency(risk.maxLoss)}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Current Loss</Label>
                      <div className="font-medium">{formatCurrency(risk.currentLoss)}</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Risk/Reward</Label>
                      <div className="font-medium">{risk.riskRewardRatio.toFixed(2)}R</div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Leverage</Label>
                      <div className="font-medium">{risk.leverage}x</div>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <Label className="text-sm text-muted-foreground">Risk Factors</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {risk.riskFactors.map((factor, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {factor}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <Label className="text-sm text-muted-foreground">Recommendations</Label>
                    <ul className="text-sm mt-1 space-y-1">
                      {risk.recommendations.map((recommendation, index) => (
                        <li key={index} className="flex items-start">
                          <span className="mr-2">•</span>
                          {recommendation}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
