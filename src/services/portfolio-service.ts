"use client"

import { APIService } from '@/lib/api';

export interface PortfolioPosition {
  id: string;
  symbol: string;
  instrumentType: 'volatility' | 'boom' | 'crash';
  side: 'long' | 'short';
  lotSize: number;
  leverage: number;
  entryPrice: number;
  currentPrice: number;
  stopLoss: number;
  takeProfit: number;
  trailingStop: boolean;
  trailingStopDistance: number;
  openTime: string;
  lastUpdate: string;
  unrealizedPnL: number;
  realizedPnL: number;
  swap: number;
  commission: number;
  margin: number;
  freeMargin: number;
  marginLevel: number;
  riskAmount: number;
  maxRisk: number;
  status: 'open' | 'closed' | 'pending';
}

export interface PortfolioSummary {
  totalPositions: number;
  openPositions: number;
  closedPositions: number;
  totalPnL: number;
  unrealizedPnL: number;
  realizedPnL: number;
  totalMargin: number;
  freeMargin: number;
  marginLevel: number;
  totalRisk: number;
  maxRisk: number;
  riskUtilization: number;
  winRate: number;
  profitFactor: number;
  sharpeRatio: number;
  maxDrawdown: number;
  averageWin: number;
  averageLoss: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  lastUpdate: string;
}

export interface PortfolioAnalytics {
  dailyPnL: number;
  weeklyPnL: number;
  monthlyPnL: number;
  yearlyPnL: number;
  dailyReturn: number;
  weeklyReturn: number;
  monthlyReturn: number;
  yearlyReturn: number;
  volatility: number;
  beta: number;
  alpha: number;
  informationRatio: number;
  calmarRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  maxDrawdownDuration: number;
  recoveryTime: number;
  winStreak: number;
  lossStreak: number;
  averageHoldingTime: number;
  lastUpdate: string;
}

export interface PortfolioRiskMetrics {
  var95: number;
  var99: number;
  expectedShortfall: number;
  maximumLoss: number;
  correlationRisk: number;
  concentrationRisk: number;
  liquidityRisk: number;
  volatilityRisk: number;
  leverageRisk: number;
  marginRisk: number;
  stressTestResults: {
    scenario: string;
    impact: number;
    probability: number;
  }[];
  lastUpdate: string;
}

export interface PortfolioAllocation {
  symbol: string;
  instrumentType: 'volatility' | 'boom' | 'crash';
  allocation: number;
  weight: number;
  value: number;
  pnl: number;
  risk: number;
  lastUpdate: string;
}

export interface PortfolioAlert {
  id: string;
  type: 'risk' | 'performance' | 'margin' | 'drawdown' | 'profit' | 'loss';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  symbol?: string;
  value: number;
  threshold: number;
  triggered: boolean;
  triggeredAt?: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
  createdAt: string;
}

export interface PortfolioConfig {
  maxPositions: number;
  maxRiskPerPosition: number;
  maxTotalRisk: number;
  maxDrawdown: number;
  minMarginLevel: number;
  autoCloseOnMarginCall: boolean;
  enableHedging: boolean;
  enableScalping: boolean;
  riskManagementMode: 'conservative' | 'moderate' | 'aggressive';
  rebalancingEnabled: boolean;
  rebalancingThreshold: number;
  alertEnabled: boolean;
  alertThresholds: {
    risk: number;
    drawdown: number;
    margin: number;
    profit: number;
    loss: number;
  };
  updateInterval: number;
}

class PortfolioService {
  private positions: Map<string, PortfolioPosition> = new Map();
  private summary: PortfolioSummary | null = null;
  private analytics: PortfolioAnalytics | null = null;
  private riskMetrics: PortfolioRiskMetrics | null = null;
  private allocation: PortfolioAllocation[] = [];
  private alerts: PortfolioAlert[] = [];
  private config: PortfolioConfig = {
    maxPositions: 10,
    maxRiskPerPosition: 2.0,
    maxTotalRisk: 10.0,
    maxDrawdown: 15.0,
    minMarginLevel: 150.0,
    autoCloseOnMarginCall: true,
    enableHedging: true,
    enableScalping: true,
    riskManagementMode: 'moderate',
    rebalancingEnabled: false,
    rebalancingThreshold: 5.0,
    alertEnabled: true,
    alertThresholds: {
      risk: 80.0,
      drawdown: 10.0,
      margin: 200.0,
      profit: 1000.0,
      loss: -500.0
    },
    updateInterval: 1000
  };
  private subscribers: Map<string, ((data: Record<string, unknown>) => void)[]> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeService();
    this.startDataUpdates();
  }

  private initializeService(): void {
    // Initialize with default portfolio data
    this.initializeDefaultPositions();
  }

  private initializeDefaultPositions(): void {
    const defaultPositions: PortfolioPosition[] = [
      {
        id: 'pos_1',
        symbol: 'V100',
        instrumentType: 'volatility',
        side: 'long',
        lotSize: 0.1,
        leverage: 100,
        entryPrice: 150.25,
        currentPrice: 152.30,
        stopLoss: 148.00,
        takeProfit: 155.00,
        trailingStop: true,
        trailingStopDistance: 2.0,
        openTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        lastUpdate: new Date().toISOString(),
        unrealizedPnL: 205.00,
        realizedPnL: 0,
        swap: -5.00,
        commission: 0,
        margin: 150.25,
        freeMargin: 9849.75,
        marginLevel: 656.5,
        riskAmount: 225.00,
        maxRisk: 500.00,
        status: 'open'
      },
      {
        id: 'pos_2',
        symbol: 'B500',
        instrumentType: 'boom',
        side: 'short',
        lotSize: 0.05,
        leverage: 100,
        entryPrice: 175.80,
        currentPrice: 174.20,
        stopLoss: 178.00,
        takeProfit: 172.00,
        trailingStop: false,
        trailingStopDistance: 0,
        openTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        lastUpdate: new Date().toISOString(),
        unrealizedPnL: 80.00,
        realizedPnL: 0,
        swap: -2.50,
        commission: 0,
        margin: 87.90,
        freeMargin: 9912.10,
        marginLevel: 1128.2,
        riskAmount: 110.00,
        maxRisk: 300.00,
        status: 'open'
      },
      {
        id: 'pos_3',
        symbol: 'C500',
        instrumentType: 'crash',
        side: 'long',
        lotSize: 0.08,
        leverage: 100,
        entryPrice: 142.50,
        currentPrice: 140.75,
        stopLoss: 140.00,
        takeProfit: 145.00,
        trailingStop: false,
        trailingStopDistance: 0,
        openTime: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        lastUpdate: new Date().toISOString(),
        unrealizedPnL: -140.00,
        realizedPnL: 0,
        swap: -4.00,
        commission: 0,
        margin: 114.00,
        freeMargin: 9886.00,
        marginLevel: 867.1,
        riskAmount: 200.00,
        maxRisk: 400.00,
        status: 'open'
      }
    ];

    defaultPositions.forEach(position => {
      this.positions.set(position.id, position);
    });
  }

  private startDataUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    this.updateInterval = setInterval(() => {
      this.updatePositions();
      this.updateSummary();
      this.updateAnalytics();
      this.updateRiskMetrics();
      this.updateAllocation();
      this.updateAlerts();
    }, this.config.updateInterval);
  }

  private async updatePositions(): Promise<void> {
    try {
      // Get positions from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioPosition[]>(`portfolio/positions`);
      
      if (data && data.length > 0) {
        data.forEach(position => {
          this.positions.set(position.id, position);
        });
        this.notifySubscribers('positions_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio positions from bot engine:', error);
      // Fallback to mock data updates
      this.updateMockPositions();
    }
  }

  private updateMockPositions(): void {
    const updatedPositions: PortfolioPosition[] = [];
    
    this.positions.forEach((position, id) => {
      if (position.status === 'open') {
        // Simulate price movements
        const priceChange = (Math.random() - 0.5) * 2; // ±1 point change
        const newPrice = position.currentPrice + priceChange;
        
        // Calculate unrealized PnL
        const priceDiff = newPrice - position.entryPrice;
        const pnlMultiplier = position.side === 'long' ? 1 : -1;
        const unrealizedPnL = priceDiff * pnlMultiplier * position.lotSize * 100000;
        
        const updatedPosition: PortfolioPosition = {
          ...position,
          currentPrice: newPrice,
          unrealizedPnL: unrealizedPnL,
          lastUpdate: new Date().toISOString()
        };
        
        this.positions.set(id, updatedPosition);
        updatedPositions.push(updatedPosition);
      }
    });
    
    if (updatedPositions.length > 0) {
      this.notifySubscribers('positions_update', updatedPositions);
    }
  }

  private async updateSummary(): Promise<void> {
    try {
      // Get portfolio summary from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioSummary>(`portfolio/summary`);
      
      if (data) {
        this.summary = data;
        this.notifySubscribers('summary_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio summary from bot engine:', error);
      // Fallback to mock data
      this.generateMockSummary();
    }
  }

  private generateMockSummary(): void {
    const positions = Array.from(this.positions.values());
    const openPositions = positions.filter(p => p.status === 'open');
    const closedPositions = positions.filter(p => p.status === 'closed');
    
    const totalPnL = positions.reduce((sum, p) => sum + p.unrealizedPnL + p.realizedPnL, 0);
    const unrealizedPnL = openPositions.reduce((sum, p) => sum + p.unrealizedPnL, 0);
    const realizedPnL = closedPositions.reduce((sum, p) => sum + p.realizedPnL, 0);
    const totalMargin = openPositions.reduce((sum, p) => sum + p.margin, 0);
    const freeMargin = 10000 - totalMargin; // Assuming $10,000 account
    const marginLevel = totalMargin > 0 ? (freeMargin / totalMargin) * 100 : 0;
    const totalRisk = openPositions.reduce((sum, p) => sum + p.riskAmount, 0);
    const maxRisk = openPositions.reduce((sum, p) => sum + p.maxRisk, 0);
    const riskUtilization = maxRisk > 0 ? (totalRisk / maxRisk) * 100 : 0;
    
    const totalTrades = positions.length;
    const winningTrades = positions.filter(p => (p.unrealizedPnL + p.realizedPnL) > 0).length;
    const losingTrades = totalTrades - winningTrades;
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
    
    const totalWins = positions.filter(p => (p.unrealizedPnL + p.realizedPnL) > 0)
      .reduce((sum, p) => sum + p.unrealizedPnL + p.realizedPnL, 0);
    const totalLosses = Math.abs(positions.filter(p => (p.unrealizedPnL + p.realizedPnL) < 0)
      .reduce((sum, p) => sum + p.unrealizedPnL + p.realizedPnL, 0));
    const profitFactor = totalLosses > 0 ? totalWins / totalLosses : 0;
    
    this.summary = {
      totalPositions: totalTrades,
      openPositions: openPositions.length,
      closedPositions: closedPositions.length,
      totalPnL,
      unrealizedPnL,
      realizedPnL,
      totalMargin,
      freeMargin,
      marginLevel,
      totalRisk,
      maxRisk,
      riskUtilization,
      winRate,
      profitFactor,
      sharpeRatio: 1.2 + Math.random() * 0.8,
      maxDrawdown: Math.random() * 10,
      averageWin: totalWins / Math.max(winningTrades, 1),
      averageLoss: totalLosses / Math.max(losingTrades, 1),
      totalTrades,
      winningTrades,
      losingTrades,
      lastUpdate: new Date().toISOString()
    };
    
    this.notifySubscribers('summary_update', this.summary);
  }

  private async updateAnalytics(): Promise<void> {
    try {
      // Get portfolio analytics from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioAnalytics>(`portfolio/analytics`);
      
      if (data) {
        this.analytics = data;
        this.notifySubscribers('analytics_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio analytics from bot engine:', error);
      // Fallback to mock data
      this.generateMockAnalytics();
    }
  }

  private generateMockAnalytics(): void {
    this.analytics = {
      dailyPnL: (Math.random() - 0.3) * 500,
      weeklyPnL: (Math.random() - 0.2) * 2000,
      monthlyPnL: (Math.random() - 0.1) * 5000,
      yearlyPnL: (Math.random() - 0.1) * 20000,
      dailyReturn: (Math.random() - 0.3) * 5,
      weeklyReturn: (Math.random() - 0.2) * 10,
      monthlyReturn: (Math.random() - 0.1) * 20,
      yearlyReturn: (Math.random() - 0.1) * 50,
      volatility: 15 + Math.random() * 10,
      beta: 0.8 + Math.random() * 0.4,
      alpha: -2 + Math.random() * 4,
      informationRatio: 0.5 + Math.random() * 1.5,
      calmarRatio: 0.8 + Math.random() * 1.2,
      sortinoRatio: 1.0 + Math.random() * 1.5,
      maxDrawdown: Math.random() * 15,
      maxDrawdownDuration: Math.floor(Math.random() * 30) + 1,
      recoveryTime: Math.floor(Math.random() * 15) + 1,
      winStreak: Math.floor(Math.random() * 10),
      lossStreak: Math.floor(Math.random() * 5),
      averageHoldingTime: Math.floor(Math.random() * 24) + 1,
      lastUpdate: new Date().toISOString()
    };
    
    this.notifySubscribers('analytics_update', this.analytics);
  }

  private async updateRiskMetrics(): Promise<void> {
    try {
      // Get portfolio risk metrics from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioRiskMetrics>(`portfolio/risk-metrics`);
      
      if (data) {
        this.riskMetrics = data;
        this.notifySubscribers('risk_metrics_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio risk metrics from bot engine:', error);
      // Fallback to mock data
      this.generateMockRiskMetrics();
    }
  }

  private generateMockRiskMetrics(): void {
    this.riskMetrics = {
      var95: -500 + Math.random() * 200,
      var99: -800 + Math.random() * 300,
      expectedShortfall: -600 + Math.random() * 250,
      maximumLoss: -1000 + Math.random() * 500,
      correlationRisk: Math.random() * 30,
      concentrationRisk: Math.random() * 40,
      liquidityRisk: Math.random() * 20,
      volatilityRisk: Math.random() * 50,
      leverageRisk: Math.random() * 60,
      marginRisk: Math.random() * 25,
      stressTestResults: [
        { scenario: 'Market Crash', impact: -15 + Math.random() * 10, probability: 0.05 },
        { scenario: 'High Volatility', impact: -8 + Math.random() * 5, probability: 0.15 },
        { scenario: 'Liquidity Crisis', impact: -12 + Math.random() * 8, probability: 0.02 },
        { scenario: 'Margin Call', impact: -20 + Math.random() * 15, probability: 0.01 }
      ],
      lastUpdate: new Date().toISOString()
    };
    
    this.notifySubscribers('risk_metrics_update', this.riskMetrics);
  }

  private async updateAllocation(): Promise<void> {
    try {
      // Get portfolio allocation from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioAllocation[]>(`portfolio/allocation`);
      
      if (data && data.length > 0) {
        this.allocation = data;
        this.notifySubscribers('allocation_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio allocation from bot engine:', error);
      // Fallback to mock data
      this.generateMockAllocation();
    }
  }

  private generateMockAllocation(): void {
    const positions = Array.from(this.positions.values());
    const totalValue = positions.reduce((sum, p) => sum + p.margin, 0);
    
    this.allocation = positions.map(position => ({
      symbol: position.symbol,
      instrumentType: position.instrumentType,
      allocation: position.margin,
      weight: totalValue > 0 ? (position.margin / totalValue) * 100 : 0,
      value: position.margin,
      pnl: position.unrealizedPnL + position.realizedPnL,
      risk: position.riskAmount,
      lastUpdate: new Date().toISOString()
    }));
    
    this.notifySubscribers('allocation_update', this.allocation);
  }

  private async updateAlerts(): Promise<void> {
    try {
      // Get portfolio alerts from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioAlert[]>(`portfolio/alerts`);
      
      if (data && data.length > 0) {
        this.alerts = data;
        this.notifySubscribers('alerts_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio alerts from bot engine:', error);
      // Fallback to mock data
      this.generateMockAlerts();
    }
  }

  private generateMockAlerts(): void {
    const newAlerts: PortfolioAlert[] = [];
    
    // Check for risk alerts
    if (this.summary && this.summary.riskUtilization > this.config.alertThresholds.risk) {
      newAlerts.push({
        id: 'alert_risk_1',
        type: 'risk',
        severity: 'high',
        title: 'High Risk Utilization',
        message: `Portfolio risk utilization is ${this.summary.riskUtilization.toFixed(1)}%`,
        value: this.summary.riskUtilization,
        threshold: this.config.alertThresholds.risk,
        triggered: true,
        triggeredAt: new Date().toISOString(),
        acknowledged: false,
        createdAt: new Date().toISOString()
      });
    }
    
    // Check for margin alerts
    if (this.summary && this.summary.marginLevel < this.config.alertThresholds.margin) {
      newAlerts.push({
        id: 'alert_margin_1',
        type: 'margin',
        severity: 'critical',
        title: 'Low Margin Level',
        message: `Margin level is ${this.summary.marginLevel.toFixed(1)}%`,
        value: this.summary.marginLevel,
        threshold: this.config.alertThresholds.margin,
        triggered: true,
        triggeredAt: new Date().toISOString(),
        acknowledged: false,
        createdAt: new Date().toISOString()
      });
    }
    
    this.alerts = newAlerts;
    this.notifySubscribers('alerts_update', this.alerts);
  }

  // Public API methods
  public async getPositions(): Promise<PortfolioPosition[]> {
    try {
      // Get positions from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioPosition[]>(`portfolio/positions`);
      
      if (data && data.length > 0) {
        data.forEach(position => {
          this.positions.set(position.id, position);
        });
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio positions from bot engine:', error);
    }

    // Fallback to stored data
    return Array.from(this.positions.values());
  }

  public async getSummary(): Promise<PortfolioSummary | null> {
    try {
      // Get portfolio summary from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioSummary>(`portfolio/summary`);
      
      if (data) {
        this.summary = data;
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio summary from bot engine:', error);
    }

    // Fallback to stored data
    return this.summary;
  }

  public async getAnalytics(): Promise<PortfolioAnalytics | null> {
    try {
      // Get portfolio analytics from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioAnalytics>(`portfolio/analytics`);
      
      if (data) {
        this.analytics = data;
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio analytics from bot engine:', error);
    }

    // Fallback to stored data
    return this.analytics;
  }

  public async getRiskMetrics(): Promise<PortfolioRiskMetrics | null> {
    try {
      // Get portfolio risk metrics from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioRiskMetrics>(`portfolio/risk-metrics`);
      
      if (data) {
        this.riskMetrics = data;
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio risk metrics from bot engine:', error);
    }

    // Fallback to stored data
    return this.riskMetrics;
  }

  public async getAllocation(): Promise<PortfolioAllocation[]> {
    try {
      // Get portfolio allocation from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioAllocation[]>(`portfolio/allocation`);
      
      if (data && data.length > 0) {
        this.allocation = data;
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio allocation from bot engine:', error);
    }

    // Fallback to stored data
    return this.allocation;
  }

  public async getAlerts(): Promise<PortfolioAlert[]> {
    try {
      // Get portfolio alerts from bot engine - dashboard is display only
      const data = await APIService.get<PortfolioAlert[]>(`portfolio/alerts`);
      
      if (data && data.length > 0) {
        this.alerts = data;
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch portfolio alerts from bot engine:', error);
    }

    // Fallback to stored data
    return this.alerts;
  }

  public async updateConfiguration(config: Partial<PortfolioConfig>): Promise<boolean> {
    try {
      // Update configuration via bot engine - dashboard is display only
      const result = await APIService.post<{ success: boolean }>(`portfolio/config`, config);
      
      if (result.success) {
        this.config = { ...this.config, ...config };
        
        if (config.updateInterval) {
          this.startDataUpdates();
        }
        
        this.notifySubscribers('config_update', this.config);
        return true;
      }
    } catch (error) {
      console.warn('Failed to update portfolio configuration via bot engine:', error);
    }

    return false;
  }

  public getConfiguration(): PortfolioConfig {
    return { ...this.config };
  }

  public subscribe(event: string, callback: (data: Record<string, unknown>) => void): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, []);
    }
    this.subscribers.get(event)!.push(callback);

    return () => {
      const subscribers = this.subscribers.get(event) || [];
      const index = subscribers.indexOf(callback);
      if (index > -1) {
        subscribers.splice(index, 1);
      }
    };
  }

  private notifySubscribers(event: string, data: Record<string, unknown>): void {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => callback(data));
  }

  public destroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.subscribers.clear();
  }
}

export const portfolioService = new PortfolioService();
