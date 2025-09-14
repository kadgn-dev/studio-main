"use client"

import { APIService } from '@/lib/api';
import type { Order } from './order-management-service';

// Enhanced Order Types and Execution Modes
export enum OrderType {
  MARKET = 'market',
  LIMIT = 'limit',
  STOP = 'stop',
  STOP_LIMIT = 'stop_limit',
  TRAILING_STOP = 'trailing_stop',
  OCO = 'oco', // One Cancels Other
  BRACKET = 'bracket',
  ICEBERG = 'iceberg',
  TWAP = 'twap', // Time Weighted Average Price
  VWAP = 'vwap'  // Volume Weighted Average Price
}

export enum OrderSide {
  BUY = 'buy',
  SELL = 'sell'
}

export enum OrderStatus {
  PENDING = 'pending',
  SUBMITTED = 'submitted',
  PARTIALLY_FILLED = 'partially_filled',
  FILLED = 'filled',
  CANCELLED = 'cancelled',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
  ERROR = 'error'
}

export enum TimeInForce {
  GTC = 'gtc', // Good Till Canceled
  DAY = 'day', // Day Order
  IOC = 'ioc', // Immediate or Cancel
  FOK = 'fok'  // Fill or Kill
}

export enum ExecutionMode {
  IMMEDIATE = 'immediate',
  SCHEDULED = 'scheduled',
  CONDITIONAL = 'conditional',
  ALGORITHMIC = 'algorithmic'
}

export enum OrderPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

// Enhanced Order Interface
export interface EnhancedOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
  stopPrice?: number;
  limitPrice?: number;
  timeInForce: TimeInForce;
  executionMode: ExecutionMode;
  priority: OrderPriority;
  status: OrderStatus;
  filledQuantity: number;
  remainingQuantity: number;
  averagePrice?: number;
  commission?: number;
  slippage?: number;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  parentOrderId?: string;
  childOrderIds?: string[];
  metadata?: {
    strategy?: string;
    session?: string;
    riskLevel?: string;
    notes?: string;
    tags?: string[];
  };
  riskControls?: {
    maxSlippage?: number;
    maxCommission?: number;
    stopLoss?: number;
    takeProfit?: number;
    trailingStop?: boolean;
    trailingDistance?: number;
  };
  executionDetails?: {
    venue?: string;
    routing?: string;
    algorithm?: string;
    darkPool?: boolean;
    icebergVisible?: number;
    twapDuration?: number;
    vwapVolume?: number;
  };
}

// OCO (One Cancels Other) Order
export interface OCOOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  limitOrder: {
    price: number;
    timeInForce: TimeInForce;
  };
  stopOrder: {
    stopPrice: number;
    limitPrice?: number;
    timeInForce: TimeInForce;
  };
  status: OrderStatus;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

// Bracket Order
export interface BracketOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  timeInForce: TimeInForce;
  status: OrderStatus;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

// Iceberg Order
export interface IcebergOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  totalQuantity: number;
  visibleQuantity: number;
  price: number;
  timeInForce: TimeInForce;
  status: OrderStatus;
  filledQuantity: number;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

// TWAP Order
export interface TWAPOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  duration: number; // in minutes
  startTime: string;
  endTime: string;
  timeInForce: TimeInForce;
  status: OrderStatus;
  filledQuantity: number;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

// VWAP Order
export interface VWAPOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  volumePercentage: number; // percentage of market volume
  startTime: string;
  endTime: string;
  timeInForce: TimeInForce;
  status: OrderStatus;
  filledQuantity: number;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

// Order Execution
export interface OrderExecution {
  id: string;
  orderId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  commission: number;
  slippage: number;
  timestamp: string;
  venue: string;
  executionId: string;
  metadata?: Record<string, unknown>;
}

// Order Analytics
export interface OrderAnalytics {
  totalOrders: number;
  filledOrders: number;
  cancelledOrders: number;
  rejectedOrders: number;
  averageFillTime: number;
  averageSlippage: number;
  averageCommission: number;
  fillRate: number;
  rejectionRate: number;
  byType: Record<OrderType, number>;
  byTimeInForce: Record<TimeInForce, number>;
  byExecutionMode: Record<ExecutionMode, number>;
  performance: {
    totalVolume: number;
    totalCommission: number;
    totalSlippage: number;
    bestExecution: number;
    worstExecution: number;
  };
}

// Order Risk Metrics
export interface OrderRiskMetrics {
  maxPositionSize: number;
  maxDailyVolume: number;
  maxSlippage: number;
  maxCommission: number;
  positionLimits: Record<string, number>;
  dailyVolumeUsed: number;
  currentSlippage: number;
  currentCommission: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  alerts: string[];
}

// Order Configuration
export interface OrderConfig {
  defaultTimeInForce: TimeInForce;
  defaultExecutionMode: ExecutionMode;
  defaultPriority: OrderPriority;
  maxOrderSize: number;
  maxDailyVolume: number;
  maxSlippage: number;
  maxCommission: number;
  enableDarkPool: boolean;
  enableAlgorithmic: boolean;
  enableIceberg: boolean;
  enableTWAP: boolean;
  enableVWAP: boolean;
  riskControls: {
    positionLimits: Record<string, number>;
    dailyVolumeLimit: number;
    slippageLimit: number;
    commissionLimit: number;
  };
  executionSettings: {
    defaultVenue: string;
    routingStrategy: string;
    algorithmSettings: Record<string, unknown>;
  };
}

class EnhancedOrderManagementService {
  private orders: EnhancedOrder[] = [];
  private executions: OrderExecution[] = [];
  private analytics: OrderAnalytics | null = null;
  private riskMetrics: OrderRiskMetrics | null = null;
  private config: OrderConfig | null = null;
  private subscribers: Map<string, Set<(data: Order | OrderExecution | OrderRiskMetrics) => void>> = new Map();

  constructor() {
    this.startMonitoring();
  }

  // Public API methods
  public async getOrders(): Promise<EnhancedOrder[]> {
    try {
      const orders = await APIService.get<EnhancedOrder[]>('enhanced-orders/all');
      this.orders = orders;
      this.notifySubscribers('orders_updated', orders);
      return orders;
    } catch (error) {
      console.warn('Failed to fetch orders from bot engine:', error);
      return this.generateMockOrders();
    }
  }

  public async getExecutions(): Promise<OrderExecution[]> {
    try {
      const executions = await APIService.get<OrderExecution[]>('enhanced-orders/executions');
      this.executions = executions;
      this.notifySubscribers('executions_updated', executions);
      return executions;
    } catch (error) {
      console.warn('Failed to fetch executions from bot engine:', error);
      return this.generateMockExecutions();
    }
  }

  public async getAnalytics(): Promise<OrderAnalytics> {
    try {
      const analytics = await APIService.get<OrderAnalytics>('enhanced-orders/analytics');
      this.analytics = analytics;
      this.notifySubscribers('analytics_updated', analytics);
      return analytics;
    } catch (error) {
      console.warn('Failed to fetch analytics from bot engine:', error);
      return this.generateMockAnalytics();
    }
  }

  public async getRiskMetrics(): Promise<OrderRiskMetrics> {
    try {
      const riskMetrics = await APIService.get<OrderRiskMetrics>('enhanced-orders/risk-metrics');
      this.riskMetrics = riskMetrics;
      this.notifySubscribers('risk_updated', riskMetrics);
      return riskMetrics;
    } catch (error) {
      console.warn('Failed to fetch risk metrics from bot engine:', error);
      return this.generateMockRiskMetrics();
    }
  }

  public async getConfig(): Promise<OrderConfig> {
    try {
      const config = await APIService.get<OrderConfig>('enhanced-orders/config');
      this.config = config;
      this.notifySubscribers('config_updated', config);
      return config;
    } catch (error) {
      console.warn('Failed to fetch config from bot engine:', error);
      return this.generateMockConfig();
    }
  }

  // Order Management
  public async createOrder(orderData: Partial<EnhancedOrder>): Promise<EnhancedOrder> {
    try {
      const order = await APIService.post<EnhancedOrder>('enhanced-orders/create', orderData);
      this.orders.push(order);
      this.notifySubscribers('orders_updated', this.orders);
      return order;
    } catch (error) {
      console.error('Failed to create order:', error);
      throw error;
    }
  }

  public async createOCOOrder(orderData: Partial<OCOOrder>): Promise<OCOOrder> {
    try {
      const order = await APIService.post<OCOOrder>('enhanced-orders/oco', orderData);
      this.notifySubscribers('orders_updated', this.orders);
      return order;
    } catch (error) {
      console.error('Failed to create OCO order:', error);
      throw error;
    }
  }

  public async createBracketOrder(orderData: Partial<BracketOrder>): Promise<BracketOrder> {
    try {
      const order = await APIService.post<BracketOrder>('enhanced-orders/bracket', orderData);
      this.notifySubscribers('orders_updated', this.orders);
      return order;
    } catch (error) {
      console.error('Failed to create bracket order:', error);
      throw error;
    }
  }

  public async createIcebergOrder(orderData: Partial<IcebergOrder>): Promise<IcebergOrder> {
    try {
      const order = await APIService.post<IcebergOrder>('enhanced-orders/iceberg', orderData);
      this.notifySubscribers('orders_updated', this.orders);
      return order;
    } catch (error) {
      console.error('Failed to create iceberg order:', error);
      throw error;
    }
  }

  public async createTWAPOrder(orderData: Partial<TWAPOrder>): Promise<TWAPOrder> {
    try {
      const order = await APIService.post<TWAPOrder>('enhanced-orders/twap', orderData);
      this.notifySubscribers('orders_updated', this.orders);
      return order;
    } catch (error) {
      console.error('Failed to create TWAP order:', error);
      throw error;
    }
  }

  public async createVWAPOrder(orderData: Partial<VWAPOrder>): Promise<VWAPOrder> {
    try {
      const order = await APIService.post<VWAPOrder>('enhanced-orders/vwap', orderData);
      this.notifySubscribers('orders_updated', this.orders);
      return order;
    } catch (error) {
      console.error('Failed to create VWAP order:', error);
      throw error;
    }
  }

  public async modifyOrder(orderId: string, updates: Partial<EnhancedOrder>): Promise<EnhancedOrder> {
    try {
      const order = await APIService.put<EnhancedOrder>(`enhanced-orders/${orderId}`, updates);
      const index = this.orders.findIndex(o => o.id === orderId);
      if (index !== -1) {
        this.orders[index] = order;
        this.notifySubscribers('orders_updated', this.orders);
      }
      return order;
    } catch (error) {
      console.error('Failed to modify order:', error);
      throw error;
    }
  }

  public async cancelOrder(orderId: string): Promise<void> {
    try {
      await APIService.delete(`enhanced-orders/${orderId}`);
      this.orders = this.orders.filter(o => o.id !== orderId);
      this.notifySubscribers('orders_updated', this.orders);
    } catch (error) {
      console.error('Failed to cancel order:', error);
      throw error;
    }
  }

  public async cancelAllOrders(symbol?: string): Promise<void> {
    try {
      const endpoint = symbol ? `enhanced-orders/cancel-all/${symbol}` : 'enhanced-orders/cancel-all';
      await APIService.delete(endpoint);
      this.orders = symbol ? this.orders.filter(o => o.symbol !== symbol) : [];
      this.notifySubscribers('orders_updated', this.orders);
    } catch (error) {
      console.error('Failed to cancel all orders:', error);
      throw error;
    }
  }

  public async updateConfig(config: Partial<OrderConfig>): Promise<OrderConfig> {
    try {
      const updatedConfig = await APIService.put<OrderConfig>('enhanced-orders/config', config);
      this.config = updatedConfig;
      this.notifySubscribers('config_updated', updatedConfig);
      return updatedConfig;
    } catch (error) {
      console.error('Failed to update config:', error);
      throw error;
    }
  }

  // Subscription management
  public subscribe(event: string, callback: (data: Order | OrderExecution | OrderRiskMetrics) => void): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set());
    }
    this.subscribers.get(event)!.add(callback);

    return () => {
      const subscribers = this.subscribers.get(event);
      if (subscribers) {
        subscribers.delete(callback);
      }
    };
  }

  private notifySubscribers(event: string, data: Order | OrderExecution | OrderRiskMetrics): void {
    const subscribers = this.subscribers.get(event);
    if (subscribers) {
      subscribers.forEach(callback => callback(data));
    }
  }

  private startMonitoring(): void {
    // Start real-time monitoring
    setInterval(() => {
      this.getOrders();
      this.getExecutions();
      this.getAnalytics();
      this.getRiskMetrics();
    }, 5000);
  }

  // Mock data generators
  private generateMockOrders(): EnhancedOrder[] {
    const symbols = ['V100', 'V75', 'B500', 'C500'];
    const orders: EnhancedOrder[] = [];

    for (let i = 0; i < 10; i++) {
      const symbol = symbols[Math.floor(Math.random() * symbols.length)];
      const side = Math.random() > 0.5 ? OrderSide.BUY : OrderSide.SELL;
      const type = Object.values(OrderType)[Math.floor(Math.random() * Object.values(OrderType).length)];
      const timeInForce = Math.random() > 0.3 ? TimeInForce.GTC : TimeInForce.FOK;
      const quantity = 0.01 + Math.random() * 0.99;
      const price = 100 + Math.random() * 100;

      orders.push({
        id: `order_${i + 1}`,
        symbol,
        side,
        type,
        quantity,
        price: type === OrderType.MARKET ? undefined : price,
        timeInForce,
        executionMode: ExecutionMode.IMMEDIATE,
        priority: OrderPriority.NORMAL,
        status: OrderStatus.PENDING,
        filledQuantity: 0,
        remainingQuantity: quantity,
        createdAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {
          strategy: 'ICT',
          session: 'London',
          riskLevel: 'medium',
          notes: `Mock order ${i + 1}`,
          tags: ['synthetic', 'volatility']
        },
        riskControls: {
          maxSlippage: 0.5,
          maxCommission: 1.0,
          stopLoss: price * 0.95,
          takeProfit: price * 1.05,
          trailingStop: false
        },
        executionDetails: {
          venue: 'MT5',
          routing: 'smart',
          algorithm: 'twap',
          darkPool: false
        }
      });
    }

    return orders;
  }

  private generateMockExecutions(): OrderExecution[] {
    const executions: OrderExecution[] = [];

    for (let i = 0; i < 20; i++) {
      const symbol = ['V100', 'V75', 'B500', 'C500'][Math.floor(Math.random() * 4)];
      const side = Math.random() > 0.5 ? OrderSide.BUY : OrderSide.SELL;
      const quantity = 0.01 + Math.random() * 0.99;
      const price = 100 + Math.random() * 100;
      const commission = quantity * price * 0.001;
      const slippage = Math.random() * 0.1;

      executions.push({
        id: `exec_${i + 1}`,
        orderId: `order_${Math.floor(Math.random() * 10) + 1}`,
        symbol,
        side,
        quantity,
        price,
        commission,
        slippage,
        timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        venue: 'MT5',
        executionId: `exec_${i + 1}_${Date.now()}`,
        metadata: {
          strategy: 'ICT',
          session: 'London'
        }
      });
    }

    return executions;
  }

  private generateMockAnalytics(): OrderAnalytics {
    return {
      totalOrders: 150,
      filledOrders: 120,
      cancelledOrders: 20,
      rejectedOrders: 10,
      averageFillTime: 2.5,
      averageSlippage: 0.15,
      averageCommission: 0.8,
      fillRate: 80.0,
      rejectionRate: 6.7,
      byType: {
        [OrderType.MARKET]: 45,
        [OrderType.LIMIT]: 60,
        [OrderType.STOP]: 25,
        [OrderType.STOP_LIMIT]: 15,
        [OrderType.TRAILING_STOP]: 5,
        [OrderType.OCO]: 0,
        [OrderType.BRACKET]: 0,
        [OrderType.ICEBERG]: 0,
        [OrderType.TWAP]: 0,
        [OrderType.VWAP]: 0
      },
      byTimeInForce: {
        [TimeInForce.GTC]: 100,
        [TimeInForce.DAY]: 30,
        [TimeInForce.IOC]: 15,
        [TimeInForce.FOK]: 5
      },
      byExecutionMode: {
        [ExecutionMode.IMMEDIATE]: 120,
        [ExecutionMode.SCHEDULED]: 20,
        [ExecutionMode.CONDITIONAL]: 8,
        [ExecutionMode.ALGORITHMIC]: 2
      },
      performance: {
        totalVolume: 15000,
        totalCommission: 120,
        totalSlippage: 22.5,
        bestExecution: 0.05,
        worstExecution: 0.8
      }
    };
  }

  private generateMockRiskMetrics(): OrderRiskMetrics {
    return {
      maxPositionSize: 100,
      maxDailyVolume: 1000,
      maxSlippage: 1.0,
      maxCommission: 10.0,
      positionLimits: {
        'V100': 50,
        'V75': 30,
        'B500': 40,
        'C500': 35
      },
      dailyVolumeUsed: 450,
      currentSlippage: 0.15,
      currentCommission: 3.2,
      riskLevel: 'medium',
      alerts: [
        'Daily volume at 45% of limit',
        'Slippage within normal range',
        'Commission costs optimal'
      ]
    };
  }

  private generateMockConfig(): OrderConfig {
    return {
      defaultTimeInForce: TimeInForce.GTC,
      defaultExecutionMode: ExecutionMode.IMMEDIATE,
      defaultPriority: OrderPriority.NORMAL,
      maxOrderSize: 100,
      maxDailyVolume: 1000,
      maxSlippage: 1.0,
      maxCommission: 10.0,
      enableDarkPool: false,
      enableAlgorithmic: true,
      enableIceberg: true,
      enableTWAP: true,
      enableVWAP: true,
      riskControls: {
        positionLimits: {
          'V100': 50,
          'V75': 30,
          'B500': 40,
          'C500': 35
        },
        dailyVolumeLimit: 1000,
        slippageLimit: 1.0,
        commissionLimit: 10.0
      },
      executionSettings: {
        defaultVenue: 'MT5',
        routingStrategy: 'smart',
        algorithmSettings: {
          twap: {
            minInterval: 60,
            maxInterval: 300
          },
          vwap: {
            volumePercentage: 10,
            minInterval: 30
          }
        }
      }
    };
  }
}

export const enhancedOrderManagementService = new EnhancedOrderManagementService();
