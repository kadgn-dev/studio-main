"use client"

import { APIService } from '@/lib/api';

export interface DerivSyntheticInstrument {
  symbol: string;
  name: string;
  type: 'volatility' | 'boom' | 'crash';
  category: string;
  description: string;
  isActive: boolean;
  tradingHours: {
    open: string;
    close: string;
    timezone: string;
  };
  specifications: {
    minLotSize: number;
    maxLotSize: number;
    lotStep: number;
    leverage: number;
    spread: number;
    commission: number;
    swapLong: number;
    swapShort: number;
  };
  volatility: {
    current: number;
    average: number;
    high: number;
    low: number;
  };
  lastUpdate: string;
  [key: string]: unknown;
}

export interface SyntheticMarketData {
  symbol: string;
  bid: number;
  ask: number;
  last: number;
  high: number;
  low: number;
  open: number;
  close: number;
  volume: number;
  change: number;
  changePercent: number;
  spread: number;
  timestamp: string;
  volatility: number;
  trend: 'bullish' | 'bearish' | 'sideways';
}

export interface SyntheticTradingParameters {
  symbol: string;
  lotSize: number;
  leverage: number;
  stopLoss: number;
  takeProfit: number;
  trailingStop: boolean;
  trailingStopDistance: number;
  maxRisk: number;
  riskRewardRatio: number;
}

export interface SyntheticRiskMetrics {
  symbol: string;
  currentRisk: number;
  maxRisk: number;
  riskUtilization: number;
  volatilityRisk: number;
  correlationRisk: number;
  liquidityRisk: number;
  marginUtilization: number;
  freeMargin: number;
  marginLevel: number;
  lastUpdate: string;
}

export interface SyntheticPerformance {
  symbol: string;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  profitFactor: number;
  sharpeRatio: number;
  maxDrawdown: number;
  averageWin: number;
  averageLoss: number;
  totalPnL: number;
  dailyPnL: number;
  monthlyPnL: number;
  lastUpdate: string;
}

export interface SyntheticConfig {
  enabledInstruments: string[];
  defaultLotSize: number;
  maxLeverage: number;
  riskPerTrade: number;
  maxDailyLoss: number;
  volatilityThreshold: number;
  autoCloseOnVolatility: boolean;
  enableHedging: boolean;
  enableScalping: boolean;
  updateInterval: number;
}

class DerivSyntheticService {
  private instruments: Map<string, DerivSyntheticInstrument> = new Map();
  private marketData: Map<string, SyntheticMarketData> = new Map();
  private tradingParameters: Map<string, SyntheticTradingParameters> = new Map();
  private riskMetrics: Map<string, SyntheticRiskMetrics> = new Map();
  private performance: Map<string, SyntheticPerformance> = new Map();
  private config: SyntheticConfig = {
    enabledInstruments: ['V100', 'B500'],
    defaultLotSize: 0.01,
    maxLeverage: 100,
    riskPerTrade: 2.0,
    maxDailyLoss: 5.0,
    volatilityThreshold: 0.05,
    autoCloseOnVolatility: false,
    enableHedging: true,
    enableScalping: true,
    updateInterval: 1000
  };
  private subscribers: Map<string, ((data: Record<string, unknown>) => void)[]> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeService();
    this.startDataUpdates();
  }

  private initializeService(): void {
    // Initialize with default synthetic instruments
    this.initializeDefaultInstruments();
  }

  private initializeDefaultInstruments(): void {
    const defaultInstruments: DerivSyntheticInstrument[] = [
      {
        symbol: 'V100',
        name: 'Volatility 100 Index',
        type: 'volatility',
        category: 'Volatility Indices',
        description: 'High volatility synthetic index with 100% volatility',
        isActive: true,
        tradingHours: {
          open: '00:00',
          close: '23:59',
          timezone: 'UTC'
        },
        specifications: {
          minLotSize: 0.01,
          maxLotSize: 100,
          lotStep: 0.01,
          leverage: 100,
          spread: 0.5,
          commission: 0.0,
          swapLong: -0.5,
          swapShort: -0.5
        },
        volatility: {
          current: 100,
          average: 95,
          high: 120,
          low: 80
        },
        lastUpdate: new Date().toISOString()
      },
      {
        symbol: 'V75',
        name: 'Volatility 75 Index',
        type: 'volatility',
        category: 'Volatility Indices',
        description: 'Medium volatility synthetic index with 75% volatility',
        isActive: true,
        tradingHours: {
          open: '00:00',
          close: '23:59',
          timezone: 'UTC'
        },
        specifications: {
          minLotSize: 0.01,
          maxLotSize: 100,
          lotStep: 0.01,
          leverage: 100,
          spread: 0.3,
          commission: 0.0,
          swapLong: -0.3,
          swapShort: -0.3
        },
        volatility: {
          current: 75,
          average: 72,
          high: 90,
          low: 60
        },
        lastUpdate: new Date().toISOString()
      },
      {
        symbol: 'B500',
        name: 'Boom 500 Index',
        type: 'boom',
        category: 'Boom Indices',
        description: 'Boom synthetic index with upward trending characteristics',
        isActive: true,
        tradingHours: {
          open: '00:00',
          close: '23:59',
          timezone: 'UTC'
        },
        specifications: {
          minLotSize: 0.01,
          maxLotSize: 100,
          lotStep: 0.01,
          leverage: 100,
          spread: 0.4,
          commission: 0.0,
          swapLong: -0.4,
          swapShort: -0.4
        },
        volatility: {
          current: 85,
          average: 80,
          high: 100,
          low: 70
        },
        lastUpdate: new Date().toISOString()
      },
      {
        symbol: 'C500',
        name: 'Crash 500 Index',
        type: 'crash',
        category: 'Crash Indices',
        description: 'Crash synthetic index with downward trending characteristics',
        isActive: true,
        tradingHours: {
          open: '00:00',
          close: '23:59',
          timezone: 'UTC'
        },
        specifications: {
          minLotSize: 0.01,
          maxLotSize: 100,
          lotStep: 0.01,
          leverage: 100,
          spread: 0.4,
          commission: 0.0,
          swapLong: -0.4,
          swapShort: -0.4
        },
        volatility: {
          current: 90,
          average: 85,
          high: 110,
          low: 75
        },
        lastUpdate: new Date().toISOString()
      }
    ];

    defaultInstruments.forEach(instrument => {
      this.instruments.set(instrument.symbol, instrument);
    });
  }

  private startDataUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    this.updateInterval = setInterval(() => {
      this.updateMarketData();
      this.updateRiskMetrics();
      this.updatePerformance();
    }, this.config.updateInterval);
  }

  private async updateMarketData(): Promise<void> {
    try {
      // Get market data from bot engine - dashboard is display only
      const data = await APIService.get<SyntheticMarketData[]>(`deriv-synthetic/market-data`);
      
      if (data && data.length > 0) {
        data.forEach(marketData => {
          this.marketData.set(marketData.symbol, marketData);
        });
        this.notifySubscribers('market_data_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch synthetic market data from bot engine:', error);
      // Fallback to mock data
      this.generateMockMarketData();
    }
  }

  private generateMockMarketData(): void {
    const mockData: SyntheticMarketData[] = [];
    
    this.instruments.forEach((instrument, symbol) => {
      const basePrice = 150 + Math.random() * 50;
      const volatility = instrument.volatility.current / 100;
      const change = (Math.random() - 0.5) * volatility * 2;
      
      const marketData: SyntheticMarketData = {
        symbol,
        bid: basePrice - 0.1,
        ask: basePrice + 0.1,
        last: basePrice,
        high: basePrice + Math.abs(change) + 0.5,
        low: basePrice - Math.abs(change) - 0.5,
        open: basePrice - change,
        close: basePrice,
        volume: Math.floor(Math.random() * 1000000) + 100000,
        change: change,
        changePercent: (change / basePrice) * 100,
        spread: instrument.specifications.spread,
        timestamp: new Date().toISOString(),
        volatility: volatility,
        trend: change > 0 ? 'bullish' : change < 0 ? 'bearish' : 'sideways'
      };
      
      mockData.push(marketData);
      this.marketData.set(symbol, marketData);
    });
    
    this.notifySubscribers('market_data_update', mockData);
  }

  private async updateRiskMetrics(): Promise<void> {
    try {
      // Get risk metrics from bot engine - dashboard is display only
      const data = await APIService.get<SyntheticRiskMetrics[]>(`deriv-synthetic/risk-metrics`);
      
      if (data && data.length > 0) {
        data.forEach(riskMetrics => {
          this.riskMetrics.set(riskMetrics.symbol, riskMetrics);
        });
        this.notifySubscribers('risk_metrics_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch synthetic risk metrics from bot engine:', error);
      // Fallback to mock data
      this.generateMockRiskMetrics();
    }
  }

  private generateMockRiskMetrics(): void {
    const mockData: SyntheticRiskMetrics[] = [];
    
    this.instruments.forEach((instrument, symbol) => {
      const riskMetrics: SyntheticRiskMetrics = {
        symbol,
        currentRisk: Math.random() * 1000,
        maxRisk: 5000,
        riskUtilization: Math.random() * 100,
        volatilityRisk: Math.random() * 50,
        correlationRisk: Math.random() * 30,
        liquidityRisk: Math.random() * 20,
        marginUtilization: Math.random() * 80,
        freeMargin: 10000 - Math.random() * 5000,
        marginLevel: 200 + Math.random() * 300,
        lastUpdate: new Date().toISOString()
      };
      
      mockData.push(riskMetrics);
      this.riskMetrics.set(symbol, riskMetrics);
    });
    
    this.notifySubscribers('risk_metrics_update', mockData);
  }

  private async updatePerformance(): Promise<void> {
    try {
      // Get performance data from bot engine - dashboard is display only
      const data = await APIService.get<SyntheticPerformance[]>(`deriv-synthetic/performance`);
      
      if (data && data.length > 0) {
        data.forEach(performance => {
          this.performance.set(performance.symbol, performance);
        });
        this.notifySubscribers('performance_update', data);
      }
    } catch (error) {
      console.warn('Failed to fetch synthetic performance from bot engine:', error);
      // Fallback to mock data
      this.generateMockPerformance();
    }
  }

  private generateMockPerformance(): void {
    const mockData: SyntheticPerformance[] = [];
    
    this.instruments.forEach((instrument, symbol) => {
      const totalTrades = Math.floor(Math.random() * 100) + 50;
      const winningTrades = Math.floor(totalTrades * (0.4 + Math.random() * 0.3));
      const losingTrades = totalTrades - winningTrades;
      
      const performance: SyntheticPerformance = {
        symbol,
        totalTrades,
        winningTrades,
        losingTrades,
        winRate: (winningTrades / totalTrades) * 100,
        profitFactor: 1.2 + Math.random() * 0.8,
        sharpeRatio: 0.5 + Math.random() * 1.5,
        maxDrawdown: Math.random() * 15,
        averageWin: 50 + Math.random() * 100,
        averageLoss: 30 + Math.random() * 50,
        totalPnL: (Math.random() - 0.3) * 2000,
        dailyPnL: (Math.random() - 0.4) * 200,
        monthlyPnL: (Math.random() - 0.2) * 1000,
        lastUpdate: new Date().toISOString()
      };
      
      mockData.push(performance);
      this.performance.set(symbol, performance);
    });
    
    this.notifySubscribers('performance_update', mockData);
  }

  // Public API methods
  public async getInstruments(): Promise<DerivSyntheticInstrument[]> {
    try {
      // Get instruments from bot engine - dashboard is display only
      const response = await APIService.syntheticInstruments.getInstruments();
      
      if (response?.instruments && response.instruments.length > 0) {
        response.instruments.forEach(instrument => {
          this.instruments.set(instrument.symbol, instrument);
        });
        return response.instruments;
      }
    } catch (error) {
      console.warn('Failed to fetch synthetic instruments from bot engine:', error);
    }

    // Fallback to stored data
    return Array.from(this.instruments.values());
  }

  public async getMarketData(symbol?: string): Promise<SyntheticMarketData[]> {
    try {
      // Get market data from bot engine - dashboard is display only
      const endpoint = symbol ? `deriv-synthetic/market-data/${symbol}` : `deriv-synthetic/market-data`;
      const data = await APIService.get<SyntheticMarketData[]>(endpoint);
      
      if (data && data.length > 0) {
        data.forEach(marketData => {
          this.marketData.set(marketData.symbol, marketData);
        });
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch synthetic market data from bot engine:', error);
    }

    // Fallback to stored data
    if (symbol) {
      const data = this.marketData.get(symbol);
      return data ? [data] : [];
    }
    return Array.from(this.marketData.values());
  }

  public async getRiskMetrics(symbol?: string): Promise<SyntheticRiskMetrics[]> {
    try {
      // Get risk metrics from bot engine - dashboard is display only
      const endpoint = symbol ? `deriv-synthetic/risk-metrics/${symbol}` : `deriv-synthetic/risk-metrics`;
      const data = await APIService.get<SyntheticRiskMetrics[]>(endpoint);
      
      if (data && data.length > 0) {
        data.forEach(riskMetrics => {
          this.riskMetrics.set(riskMetrics.symbol, riskMetrics);
        });
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch synthetic risk metrics from bot engine:', error);
    }

    // Fallback to stored data
    if (symbol) {
      const data = this.riskMetrics.get(symbol);
      return data ? [data] : [];
    }
    return Array.from(this.riskMetrics.values());
  }

  public async getPerformance(symbol?: string): Promise<SyntheticPerformance[]> {
    try {
      // Get performance data from bot engine - dashboard is display only
      const endpoint = symbol ? `deriv-synthetic/performance/${symbol}` : `deriv-synthetic/performance`;
      const data = await APIService.get<SyntheticPerformance[]>(endpoint);
      
      if (data && data.length > 0) {
        data.forEach(performance => {
          this.performance.set(performance.symbol, performance);
        });
        return data;
      }
    } catch (error) {
      console.warn('Failed to fetch synthetic performance from bot engine:', error);
    }

    // Fallback to stored data
    if (symbol) {
      const data = this.performance.get(symbol);
      return data ? [data] : [];
    }
    return Array.from(this.performance.values());
  }

  public async updateTradingParameters(parameters: SyntheticTradingParameters): Promise<boolean> {
    try {
      // Update trading parameters via bot engine - dashboard is display only
      const result = await APIService.post<{ success: boolean }>(`deriv-synthetic/trading-parameters`, parameters);
      
      if (result.success) {
        this.tradingParameters.set(parameters.symbol, parameters);
        this.notifySubscribers('trading_parameters_update', parameters);
        return true;
      }
    } catch (error) {
      console.warn('Failed to update synthetic trading parameters via bot engine:', error);
    }

    return false;
  }

  public async updateConfiguration(config: Partial<SyntheticConfig>): Promise<boolean> {
    try {
      // Update configuration via bot engine - dashboard is display only
      const result = await APIService.post<{ success: boolean }>(`deriv-synthetic/config`, config);
      
      if (result.success) {
        this.config = { ...this.config, ...config };
        
        if (config.updateInterval) {
          this.startDataUpdates();
        }
        
        this.notifySubscribers('config_update', this.config);
        return true;
      }
    } catch (error) {
      console.warn('Failed to update synthetic configuration via bot engine:', error);
    }

    return false;
  }

  public getConfiguration(): SyntheticConfig {
    return { ...this.config };
  }

  public getTradingParameters(symbol: string): SyntheticTradingParameters | null {
    return this.tradingParameters.get(symbol) || null;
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

export const derivSyntheticService = new DerivSyntheticService();
