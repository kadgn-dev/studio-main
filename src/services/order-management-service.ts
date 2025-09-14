"use client"

import { APIService } from '@/lib/api';
import { API_CONFIG } from '@/lib/api-config';

import { notificationService } from './notification-service';

export interface Order {
  id: string;
  symbol: string;
  type: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT' | 'OCO' | 'BRACKET';
  side: 'BUY' | 'SELL';
  quantity: number;
  price?: number;
  stopPrice?: number;
  limitPrice?: number;
  takeProfit?: number;
  stopLoss?: number;
  status: 'PENDING' | 'SUBMITTED' | 'FILLED' | 'PARTIALLY_FILLED' | 'CANCELLED' | 'REJECTED' | 'EXPIRED';
  timeInForce: 'GTC' | 'IOC' | 'FOK' | 'DAY';
  createdAt: string;
  updatedAt: string;
  filledAt?: string;
  cancelledAt?: string;
  filledQuantity: number;
  averagePrice?: number;
  commission?: number;
  slippage?: number;
  strategyId?: string;
  strategyName?: string;
  metadata: {
    orderSource: 'MANUAL' | 'STRATEGY' | 'COPY_TRADE' | 'API';
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
    tags: string[];
    notes?: string;
    parentOrderId?: string;
    childOrderIds?: string[];
  };
}

export interface OrderExecution {
  id: string;
  orderId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  timestamp: string;
  executionType: 'FILL' | 'PARTIAL_FILL' | 'CANCEL' | 'REJECT';
  commission: number;
  slippage: number;
  venue: string;
  orderType: string;
  metadata: Record<string, unknown>;
}

export interface OrderBook {
  symbol: string;
  bids: Array<{
    price: number;
    quantity: number;
    orders: number;
  }>;
  asks: Array<{
    price: number;
    quantity: number;
    orders: number;
  }>;
  lastUpdate: string;
  spread: number;
  midPrice: number;
}

export interface OrderStatistics {
  totalOrders: number;
  filledOrders: number;
  cancelledOrders: number;
  rejectedOrders: number;
  pendingOrders: number;
  totalVolume: number;
  totalCommission: number;
  averageSlippage: number;
  fillRate: number;
  averageFillTime: number;
  successRate: number;
}

export interface OrderRisk {
  orderId: string;
  symbol: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskFactors: string[];
  maxLoss: number;
  currentLoss: number;
  riskRewardRatio: number;
  marginRequired: number;
  marginUsed: number;
  leverage: number;
  positionSize: number;
  recommendations: string[];
}

export interface OrderTemplate {
  id: string;
  name: string;
  description: string;
  symbol: string;
  type: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT' | 'OCO' | 'BRACKET';
  side: 'BUY' | 'SELL';
  quantity: number;
  price?: number;
  stopPrice?: number;
  limitPrice?: number;
  takeProfit?: number;
  stopLoss?: number;
  timeInForce: 'GTC' | 'IOC' | 'FOK' | 'DAY';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  tags: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderAlert {
  id: string;
  orderId: string;
  type: 'FILLED' | 'CANCELLED' | 'REJECTED' | 'SLIPPAGE' | 'COMMISSION' | 'RISK';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  timestamp: string;
  acknowledged: boolean;
  metadata: Record<string, unknown>;
}

class OrderManagementService {
  private orders: Order[] = [];
  private executions: OrderExecution[] = [];
  private orderBook: OrderBook | null = null;
  private statistics: OrderStatistics | null = null;
  private riskData: OrderRisk[] = [];
  private templates: OrderTemplate[] = [];
  private alerts: OrderAlert[] = [];
  private subscribers: Map<string, (data: Order | OrderExecution | OrderAlert) => void> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeDefaultTemplates();
    this.startMonitoring();
  }

  // Helper method to get full URL from endpoint
  private getFullUrl(endpoint: string): string {
    // If endpoint already contains protocol, return as is
    if (endpoint.startsWith('http')) {
      return endpoint;
    }
    // Otherwise, construct full URL using API_CONFIG
    return `${API_CONFIG.baseUrls.botEngine}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  }

  // Public API methods
  public async getOrders(endpoint?: string): Promise<Order[]> {
    try {
      const url = endpoint ? this.getFullUrl(endpoint) : `${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.orders}`;
      const orders = await APIService.get<Order[]>(url);
      this.orders = orders;
      this.notifySubscribers('orders_updated', orders);
      return orders;
    } catch (error) {
      console.warn('Failed to fetch orders from bot engine:', error);
      // Fallback to mock orders if bot engine is unavailable
      return this.generateMockOrders();
    }
  }

  public async getExecutions(endpoint?: string): Promise<OrderExecution[]> {
    try {
      const url = endpoint ? this.getFullUrl(endpoint) : `${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.executions}`;
      const executions = await APIService.get<OrderExecution[]>(url);
      this.executions = executions;
      this.notifySubscribers('executions_updated', executions);
      return executions;
    } catch (error) {
      console.warn('Failed to fetch executions from bot engine:', error);
      // Fallback to mock executions if bot engine is unavailable
      return this.generateMockExecutions();
    }
  }

  public async getOrderBook(symbol: string): Promise<OrderBook> {
    try {
      const orderBook = await APIService.get<OrderBook>(`${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.orderBook}/${symbol}`);
      this.orderBook = orderBook;
      this.notifySubscribers('orderbook_updated', orderBook);
      return orderBook;
    } catch (error) {
      console.warn('Failed to fetch order book from bot engine:', error);
      // Fallback to mock order book if bot engine is unavailable
      return this.generateMockOrderBook(symbol);
    }
  }

  public async getStatistics(endpoint?: string): Promise<OrderStatistics> {
    try {
      const url = endpoint ? this.getFullUrl(endpoint) : `${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.statistics}`;
      const statistics = await APIService.get<OrderStatistics>(url);
      this.statistics = statistics;
      this.notifySubscribers('statistics_updated', statistics);
      return statistics;
    } catch (error) {
      console.warn('Failed to fetch statistics from bot engine:', error);
      // Fallback to mock statistics if bot engine is unavailable
      return this.generateMockStatistics();
    }
  }

  public async getRiskData(endpoint?: string): Promise<OrderRisk[]> {
    try {
      const url = endpoint ? this.getFullUrl(endpoint) : `${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.riskData}`;
      const riskData = await APIService.get<OrderRisk[]>(url);
      this.riskData = riskData;
      this.notifySubscribers('risk_updated', riskData);
      return riskData;
    } catch (error) {
      console.warn('Failed to fetch risk data from bot engine:', error);
      // Fallback to mock risk data if bot engine is unavailable
      return this.generateMockRiskData();
    }
  }

  public async getTemplates(endpoint?: string): Promise<OrderTemplate[]> {
    try {
      const url = endpoint ? this.getFullUrl(endpoint) : `${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.templates}`;
      const templates = await APIService.get<OrderTemplate[]>(url);
      this.templates = templates;
      this.notifySubscribers('templates_updated', templates);
      return templates;
    } catch (error) {
      console.warn('Failed to fetch templates from bot engine:', error);
      // Fallback to default templates if bot engine is unavailable
      return this.templates;
    }
  }

  public async getAlerts(endpoint?: string): Promise<OrderAlert[]> {
    try {
      const url = endpoint ? this.getFullUrl(endpoint) : `${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.alerts}`;
      const alerts = await APIService.get<OrderAlert[]>(url);
      this.alerts = alerts;
      this.notifySubscribers('alerts_updated', alerts);
      return alerts;
    } catch (error) {
      console.warn('Failed to fetch alerts from bot engine:', error);
      // Fallback to mock alerts if bot engine is unavailable
      return this.generateMockAlerts();
    }
  }

  public async createOrder(endpoint: string, orderData: Partial<Order>): Promise<Order> {
    try {
      const url = this.getFullUrl(endpoint);
      const order = await APIService.post<Order>(url, orderData);
      this.notifySubscribers('order_created', order);
      this.showOrderNotification(order);
      return order;
    } catch (error) {
      console.warn('Failed to create order via bot engine:', error);
      throw error;
    }
  }

  public async modifyOrder(endpoint: string, updates: Partial<Order>): Promise<Order> {
    try {
      const url = this.getFullUrl(endpoint);
      const order = await APIService.put<Order>(url, updates);
      this.notifySubscribers('order_modified', order);
      return order;
    } catch (error) {
      console.warn('Failed to modify order via bot engine:', error);
      throw error;
    }
  }

  public async cancelOrder(endpoint: string): Promise<Order> {
    try {
      const url = this.getFullUrl(endpoint);
      const order = await APIService.post<Order>(url, {});
      this.notifySubscribers('order_cancelled', order);
      this.showOrderNotification(order);
      return order;
    } catch (error) {
      console.warn('Failed to cancel order via bot engine:', error);
      throw error;
    }
  }

  public async cancelAllOrders(endpoint: string): Promise<Order[]> {
    try {
      const url = this.getFullUrl(endpoint);
      const orders = await APIService.post<Order[]>(url, {});
      this.notifySubscribers('orders_cancelled', orders);
      return orders;
    } catch (error) {
      console.warn('Failed to cancel all orders via bot engine:', error);
      throw error;
    }
  }

  public async createTemplate(endpoint: string, templateData: Partial<OrderTemplate>): Promise<OrderTemplate> {
    try {
      const url = this.getFullUrl(endpoint);
      const template = await APIService.post<OrderTemplate>(url, templateData);
      this.notifySubscribers('template_created', template);
      return template;
    } catch (error) {
      console.warn('Failed to create template via bot engine:', error);
      // Fallback to local template creation if bot engine is unavailable
      const template = this.createLocalTemplate(templateData);
      this.notifySubscribers('template_created', template);
      return template;
    }
  }

  public async updateTemplate(templateId: string, updates: Partial<OrderTemplate>): Promise<OrderTemplate> {
    try {
      const template = await APIService.put<OrderTemplate>(`${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.templates}/${templateId}`, updates);
      this.notifySubscribers('template_updated', template);
      return template;
    } catch (error) {
      console.warn('Failed to update template via bot engine:', error);
      // Fallback to local template update if bot engine is unavailable
      const template = this.updateLocalTemplate(templateId, updates);
      this.notifySubscribers('template_updated', template);
      return template;
    }
  }

  public async deleteTemplate(templateId: string): Promise<void> {
    try {
      await APIService.delete(`${API_CONFIG.baseUrls.botEngine}${API_CONFIG.endpoints.templates}/${templateId}`);
      this.notifySubscribers('template_deleted', templateId);
    } catch (error) {
      console.warn('Failed to delete template via bot engine:', error);
      // Fallback to local template deletion if bot engine is unavailable
      this.deleteLocalTemplate(templateId);
      this.notifySubscribers('template_deleted', templateId);
    }
  }

  public async acknowledgeAlert(endpoint: string, alertId: string): Promise<void> {
    try {
      const url = this.getFullUrl(endpoint);
      await APIService.post(`${url}/${alertId}/acknowledge`, {});
      this.notifySubscribers('alert_acknowledged', alertId);
    } catch (error) {
      console.warn('Failed to acknowledge alert via bot engine:', error);
      // Fallback to local alert acknowledgment if bot engine is unavailable
      this.acknowledgeLocalAlert(alertId);
      this.notifySubscribers('alert_acknowledged', alertId);
    }
  }

  public subscribe(event: string, callback: (data: Order | OrderExecution | OrderAlert) => void): () => void {
    this.subscribers.set(event, callback);
    return () => this.subscribers.delete(event);
  }

  public startMonitoring(): void {
    if (this.updateInterval) return;

    // Update orders and related data every 10 seconds
    this.updateInterval = setInterval(async () => {
      await this.getOrders();
      await this.getExecutions();
      await this.getStatistics();
      await this.getRiskData();
      await this.getAlerts();
    }, 10000);
  }

  public stopMonitoring(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Private methods
  private initializeDefaultTemplates(): void {
    this.templates = [
      {
        id: 'template-1',
        name: 'Quick Market Buy',
        description: 'Quick market buy order with basic risk management',
        symbol: 'EURUSD',
        type: 'MARKET',
        side: 'BUY',
        quantity: 0.1,
        timeInForce: 'GTC',
        riskLevel: 'MEDIUM',
        tags: ['quick', 'market', 'buy'],
        isDefault: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'template-2',
        name: 'Limit Order with TP/SL',
        description: 'Limit order with take profit and stop loss',
        symbol: 'GBPUSD',
        type: 'LIMIT',
        side: 'BUY',
        quantity: 0.1,
        price: 1.2500,
        takeProfit: 1.2600,
        stopLoss: 1.2400,
        timeInForce: 'GTC',
        riskLevel: 'LOW',
        tags: ['limit', 'tp', 'sl'],
        isDefault: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'template-3',
        name: 'Bracket Order',
        description: 'Bracket order with multiple take profit levels',
        symbol: 'USDJPY',
        type: 'BRACKET',
        side: 'BUY',
        quantity: 0.1,
        price: 150.00,
        takeProfit: 151.00,
        stopLoss: 149.00,
        timeInForce: 'GTC',
        riskLevel: 'MEDIUM',
        tags: ['bracket', 'multi-tp'],
        isDefault: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }

  private createLocalTemplate(templateData: Partial<OrderTemplate>): OrderTemplate {
    const template: OrderTemplate = {
      id: `template-${Date.now()}`,
      name: templateData.name || 'New Template',
      description: templateData.description || '',
      symbol: templateData.symbol || 'EURUSD',
      type: templateData.type || 'MARKET',
      side: templateData.side || 'BUY',
      quantity: templateData.quantity || 0.1,
      price: templateData.price,
      stopPrice: templateData.stopPrice,
      limitPrice: templateData.limitPrice,
      takeProfit: templateData.takeProfit,
      stopLoss: templateData.stopLoss,
      timeInForce: templateData.timeInForce || 'GTC',
      riskLevel: templateData.riskLevel || 'MEDIUM',
      tags: templateData.tags || [],
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.templates.push(template);
    return template;
  }

  private updateLocalTemplate(templateId: string, updates: Partial<OrderTemplate>): OrderTemplate {
    const index = this.templates.findIndex(t => t.id === templateId);
    if (index !== -1) {
      this.templates[index] = { ...this.templates[index], ...updates, updatedAt: new Date().toISOString() };
      return this.templates[index];
    }
    throw new Error('Template not found');
  }

  private deleteLocalTemplate(templateId: string): void {
    const index = this.templates.findIndex(t => t.id === templateId);
    if (index !== -1) {
      this.templates.splice(index, 1);
    }
  }

  private acknowledgeLocalAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }

  private generateMockOrders(): Order[] {
    return [
      {
        id: 'order-1',
        symbol: 'EURUSD',
        type: 'MARKET',
        side: 'BUY',
        quantity: 0.1,
        status: 'FILLED',
        timeInForce: 'GTC',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 3600000).toISOString(),
        filledAt: new Date(Date.now() - 3600000).toISOString(),
        filledQuantity: 0.1,
        averagePrice: 1.0825,
        commission: 0.5,
        slippage: 0.0001,
        strategyId: 'ict-eurusd-1h',
        strategyName: 'ICT EUR/USD 1H',
        metadata: {
          orderSource: 'STRATEGY',
          riskLevel: 'MEDIUM',
          priority: 'NORMAL',
          tags: ['ict', 'eurusd'],
          notes: 'ICT FVG signal'
        }
      },
      {
        id: 'order-2',
        symbol: 'GBPUSD',
        type: 'LIMIT',
        side: 'SELL',
        quantity: 0.1,
        price: 1.2500,
        status: 'PENDING',
        timeInForce: 'GTC',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
        updatedAt: new Date(Date.now() - 1800000).toISOString(),
        filledQuantity: 0,
        strategyId: 'smc-gbpusd-4h',
        strategyName: 'SMC GBP/USD 4H',
        metadata: {
          orderSource: 'STRATEGY',
          riskLevel: 'LOW',
          priority: 'NORMAL',
          tags: ['smc', 'gbpusd'],
          notes: 'SMC supply zone'
        }
      }
    ];
  }

  private generateMockExecutions(): OrderExecution[] {
    return [
      {
        id: 'exec-1',
        orderId: 'order-1',
        symbol: 'EURUSD',
        side: 'BUY',
        quantity: 0.1,
        price: 1.0825,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        executionType: 'FILL',
        commission: 0.5,
        slippage: 0.0001,
        venue: 'ECN',
        orderType: 'MARKET',
        metadata: {}
      }
    ];
  }

  private generateMockOrderBook(symbol: string): OrderBook {
    return {
      symbol,
      bids: [
        { price: 1.0824, quantity: 0.5, orders: 3 },
        { price: 1.0823, quantity: 0.3, orders: 2 },
        { price: 1.0822, quantity: 0.8, orders: 4 }
      ],
      asks: [
        { price: 1.0825, quantity: 0.4, orders: 2 },
        { price: 1.0826, quantity: 0.6, orders: 3 },
        { price: 1.0827, quantity: 0.7, orders: 4 }
      ],
      lastUpdate: new Date().toISOString(),
      spread: 0.0001,
      midPrice: 1.08245
    };
  }

  private generateMockStatistics(): OrderStatistics {
    return {
      totalOrders: 156,
      filledOrders: 142,
      cancelledOrders: 8,
      rejectedOrders: 6,
      pendingOrders: 4,
      totalVolume: 15.6,
      totalCommission: 78.0,
      averageSlippage: 0.0002,
      fillRate: 91.0,
      averageFillTime: 1250,
      successRate: 88.5
    };
  }

  private generateMockRiskData(): OrderRisk[] {
    return [
      {
        orderId: 'order-1',
        symbol: 'EURUSD',
        riskLevel: 'LOW',
        riskFactors: ['Low volatility', 'Good liquidity'],
        maxLoss: 10.0,
        currentLoss: 0.0,
        riskRewardRatio: 2.5,
        marginRequired: 100.0,
        marginUsed: 100.0,
        leverage: 1.0,
        positionSize: 0.1,
        recommendations: ['Monitor price action', 'Consider trailing stop']
      }
    ];
  }

  private generateMockAlerts(): OrderAlert[] {
    return [
      {
        id: 'alert-1',
        orderId: 'order-1',
        type: 'FILLED',
        severity: 'INFO',
        message: 'Order filled at 1.0825',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        acknowledged: false,
        metadata: {}
      }
    ];
  }

  private showOrderNotification(order: Order): void {
    const notificationType = order.status === 'FILLED' ? 'success' : 
                           order.status === 'CANCELLED' ? 'warning' : 'info';
    
    notificationService.add({
      id: `order-${order.id}`,
      type: notificationType as 'success' | 'error' | 'warning' | 'info',
      title: `Order ${order.status}`,
      message: `${order.symbol} ${order.side} ${order.quantity} @ ${order.averagePrice || order.price}`,
      timestamp: order.updatedAt,
      read: false,
      priority: order.metadata.priority.toLowerCase() as 'low' | 'medium' | 'high' | 'urgent',
      category: 'trading',
      actions: order.status === 'PENDING' ? [
        {
          label: 'Cancel',
          action: () => this.cancelOrder(order.id)
        }
      ] : undefined
    });
  }

  private notifySubscribers(event: string, data: Record<string, unknown>): void {
    const callback = this.subscribers.get(event);
    if (callback) {
      callback(data);
    }
  }
}

export const orderManagementService = new OrderManagementService();
