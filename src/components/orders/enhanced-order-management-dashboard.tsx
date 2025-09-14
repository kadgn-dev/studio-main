"use client"

import React, { useState, useEffect } from 'react';

import { 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle, 
  Clock,
  TrendingUp,
  TrendingDown,
  Search,
  Zap,
  Shield,
  Target,
  DollarSign,
  Activity,
  BarChart3,
  Timer,
  Layers,
  Split,
  ArrowUpDown,
  Database,
  Eye
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { 
  enhancedOrderManagementService,
  OrderType,
  OrderSide,
  OrderStatus,
  TimeInForce,
  OrderPriority
} from '@/services/enhanced-order-management-service';

import type {
  EnhancedOrder,
  OrderAnalytics,
  OrderRiskMetrics} from '@/services/enhanced-order-management-service';

export default function EnhancedOrderManagementDashboard() {
  const [orders, setOrders] = useState<EnhancedOrder[]>([]);
  const [executions, setExecutions] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<OrderAnalytics | null>(null);
  const [riskMetrics, setRiskMetrics] = useState<OrderRiskMetrics | null>(null);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [symbolFilter, setSymbolFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [timeInForceFilter, setTimeInForceFilter] = useState<string>('all');
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [showEditOrder, setShowEditOrder] = useState(false);
  const [showCreateOCO, setShowCreateOCO] = useState(false);
  const [showCreateBracket, setShowCreateBracket] = useState(false);
  const [showCreateIceberg, setShowCreateIceberg] = useState(false);
  const [showCreateTWAP, setShowCreateTWAP] = useState(false);
  const [showCreateVWAP, setShowCreateVWAP] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<EnhancedOrder | null>(null);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribeOrders = enhancedOrderManagementService.subscribe('orders_updated', (data: any) => {
      if (Array.isArray(data)) {
        setOrders(data);
      }
    });
    const unsubscribeAnalytics = enhancedOrderManagementService.subscribe('analytics_updated', (data: any) => {
      setAnalytics(data);
    });
    const unsubscribeRisk = enhancedOrderManagementService.subscribe('risk_updated', (data: any) => {
      setRiskMetrics(data);
    });

    return () => {
      unsubscribeOrders();
      unsubscribeAnalytics();
      unsubscribeRisk();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        ordersData,
        executionsData,
        analyticsData,
        riskData,
        configData
      ] = await Promise.all([
        enhancedOrderManagementService.getOrders(),
        enhancedOrderManagementService.getExecutions(),
        enhancedOrderManagementService.getAnalytics(),
        enhancedOrderManagementService.getRiskMetrics(),
        enhancedOrderManagementService.getConfig()
      ]);
      
      setOrders(ordersData);
      setExecutions(executionsData);
      setAnalytics(analyticsData);
      setRiskMetrics(riskData);
      setConfig(configData);
    } catch (error) {
      console.error('Failed to load order data:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const getOrderTypeColor = (type: OrderType) => {
    switch (type) {
      case OrderType.MARKET:
        return 'bg-blue-100 text-blue-800';
      case OrderType.LIMIT:
        return 'bg-green-100 text-green-800';
      case OrderType.STOP:
        return 'bg-red-100 text-red-800';
      case OrderType.STOP_LIMIT:
        return 'bg-orange-100 text-orange-800';
      case OrderType.TRAILING_STOP:
        return 'bg-purple-100 text-purple-800';
      case OrderType.OCO:
        return 'bg-yellow-100 text-yellow-800';
      case OrderType.BRACKET:
        return 'bg-indigo-100 text-indigo-800';
      case OrderType.ICEBERG:
        return 'bg-cyan-100 text-cyan-800';
      case OrderType.TWAP:
        return 'bg-pink-100 text-pink-800';
      case OrderType.VWAP:
        return 'bg-teal-100 text-teal-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case OrderStatus.SUBMITTED:
        return 'bg-blue-100 text-blue-800';
      case OrderStatus.PARTIALLY_FILLED:
        return 'bg-orange-100 text-orange-800';
      case OrderStatus.FILLED:
        return 'bg-green-100 text-green-800';
      case OrderStatus.CANCELLED:
        return 'bg-gray-100 text-gray-800';
      case OrderStatus.REJECTED:
        return 'bg-red-100 text-red-800';
      case OrderStatus.EXPIRED:
        return 'bg-purple-100 text-purple-800';
      case OrderStatus.ERROR:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimeInForceColor = (timeInForce: TimeInForce) => {
    switch (timeInForce) {
      case TimeInForce.GTC:
        return 'bg-green-100 text-green-800';
      case TimeInForce.DAY:
        return 'bg-blue-100 text-blue-800';
      case TimeInForce.IOC:
        return 'bg-orange-100 text-orange-800';
      case TimeInForce.FOK:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: OrderPriority) => {
    switch (priority) {
      case OrderPriority.LOW:
        return 'bg-gray-100 text-gray-800';
      case OrderPriority.NORMAL:
        return 'bg-blue-100 text-blue-800';
      case OrderPriority.HIGH:
        return 'bg-orange-100 text-orange-800';
      case OrderPriority.URGENT:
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


  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (order.metadata?.notes?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesSymbol = symbolFilter === 'all' || order.symbol === symbolFilter;
    const matchesType = typeFilter === 'all' || order.type === typeFilter;
    const matchesTimeInForce = timeInForceFilter === 'all' || order.timeInForce === timeInForceFilter;
    
    return matchesSearch && matchesStatus && matchesSymbol && matchesType && matchesTimeInForce;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Enhanced Order Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading orders...</span>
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
          <h2 className="text-2xl font-bold">Enhanced Order Management</h2>
          <p className="text-muted-foreground">
            Advanced order types with GTC and FOK execution modes
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setShowCreateOrder(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Order
          </Button>
          <Button variant="outline" onClick={() => setShowCreateOCO(true)}>
            <Split className="h-4 w-4 mr-2" />
            OCO
          </Button>
          <Button variant="outline" onClick={() => setShowCreateBracket(true)}>
            <Layers className="h-4 w-4 mr-2" />
            Bracket
          </Button>
          <Button variant="outline" onClick={() => setShowCreateIceberg(true)}>
            <Database className="h-4 w-4 mr-2" />
            Iceberg
          </Button>
          <Button variant="outline" onClick={() => setShowCreateTWAP(true)}>
            <Timer className="h-4 w-4 mr-2" />
            TWAP
          </Button>
          <Button variant="outline" onClick={() => setShowCreateVWAP(true)}>
            <BarChart3 className="h-4 w-4 mr-2" />
            VWAP
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-bold">{analytics?.totalOrders || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Filled Orders</p>
                <p className="text-2xl font-bold">{analytics?.filledOrders || 0}</p>
                <p className="text-xs text-muted-foreground">
                  {analytics ? formatNumber(analytics.fillRate) + '%' : '0%'} fill rate
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Pending Orders</p>
                <p className="text-2xl font-bold">
                  {orders.filter(o => o.status === OrderStatus.PENDING).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Volume</p>
                <p className="text-2xl font-bold">
                  {analytics ? formatNumber(analytics.performance.totalVolume) : '0'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* GTC and FOK Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span>GTC Orders (Good Till Canceled)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total GTC Orders</span>
                <span className="font-medium">
                  {analytics?.byTimeInForce.gtc || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active GTC Orders</span>
                <span className="font-medium">
                  {orders.filter(o => o.timeInForce === TimeInForce.GTC && o.status === OrderStatus.PENDING).length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">GTC Fill Rate</span>
                <span className="font-medium text-green-600">
                  {analytics ? formatNumber((analytics.byTimeInForce.gtc / analytics.totalOrders) * 100) + '%' : '0%'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-red-600" />
              <span>FOK Orders (Fill or Kill)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total FOK Orders</span>
                <span className="font-medium">
                  {analytics?.byTimeInForce.fok || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">FOK Success Rate</span>
                <span className="font-medium text-green-600">
                  {analytics ? formatNumber((analytics.byTimeInForce.fok / analytics.totalOrders) * 100) + '%' : '0%'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">FOK Rejection Rate</span>
                <span className="font-medium text-red-600">
                  {analytics ? formatNumber(analytics.rejectionRate) + '%' : '0%'}
                </span>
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
              <Label htmlFor="search">Search Orders</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by symbol, ID, or notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="status-filter">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="partially_filled">Partially Filled</SelectItem>
                  <SelectItem value="filled">Filled</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="symbol-filter">Symbol</Label>
              <Select value={symbolFilter} onValueChange={setSymbolFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Symbols</SelectItem>
                  <SelectItem value="V100">V100</SelectItem>
                  <SelectItem value="V75">V75</SelectItem>
                  <SelectItem value="B500">B500</SelectItem>
                  <SelectItem value="C500">C500</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="type-filter">Order Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="market">Market</SelectItem>
                  <SelectItem value="limit">Limit</SelectItem>
                  <SelectItem value="stop">Stop</SelectItem>
                  <SelectItem value="stop_limit">Stop Limit</SelectItem>
                  <SelectItem value="trailing_stop">Trailing Stop</SelectItem>
                  <SelectItem value="oco">OCO</SelectItem>
                  <SelectItem value="bracket">Bracket</SelectItem>
                  <SelectItem value="iceberg">Iceberg</SelectItem>
                  <SelectItem value="twap">TWAP</SelectItem>
                  <SelectItem value="vwap">VWAP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="timeinforce-filter">Time in Force</Label>
              <Select value={timeInForceFilter} onValueChange={setTimeInForceFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All TIF</SelectItem>
                  <SelectItem value="gtc">GTC</SelectItem>
                  <SelectItem value="day">DAY</SelectItem>
                  <SelectItem value="ioc">IOC</SelectItem>
                  <SelectItem value="fok">FOK</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Order Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No orders found</p>
              <p className="text-sm">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Side</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Time in Force</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            {getOrderTypeIcon(order.type)}
                            <span className="font-medium">{order.symbol}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">ID: {order.id}</p>
                          {order.metadata?.notes && (
                            <p className="text-xs text-muted-foreground">{order.metadata.notes}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getOrderTypeColor(order.type)}>
                          {order.type.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={order.side === OrderSide.BUY ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {order.side.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{formatNumber(order.quantity)}</span>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {order.price && (
                            <span className="font-medium">{formatNumber(order.price)}</span>
                          )}
                          {order.stopPrice && (
                            <div className="text-xs text-muted-foreground">
                              Stop: {formatNumber(order.stopPrice)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getTimeInForceColor(order.timeInForce)}>
                          {order.timeInForce.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(order.priority)}>
                          {order.priority.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span>{formatNumber(order.filledQuantity)}</span>
                            <span className="text-muted-foreground">/ {formatNumber(order.quantity)}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${(order.filledQuantity / order.quantity) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {formatDateTime(order.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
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

      {/* Risk Metrics */}
      {riskMetrics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Risk Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Daily Volume Used</p>
                <p className="text-2xl font-bold">
                  {formatNumber(riskMetrics.dailyVolumeUsed)} / {formatNumber(riskMetrics.maxDailyVolume)}
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${(riskMetrics.dailyVolumeUsed / riskMetrics.maxDailyVolume) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Slippage</p>
                <p className="text-2xl font-bold">
                  {formatNumber(riskMetrics.currentSlippage)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  Max: {formatNumber(riskMetrics.maxSlippage)}%
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Risk Level</p>
                <Badge className={
                  riskMetrics.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
                  riskMetrics.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  riskMetrics.riskLevel === 'high' ? 'bg-orange-100 text-orange-800' :
                  'bg-red-100 text-red-800'
                }>
                  {riskMetrics.riskLevel.toUpperCase()}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
