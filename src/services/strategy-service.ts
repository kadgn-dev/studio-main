"use client"

import { APIService } from '@/lib/api';

import { notificationService } from './notification-service';

export interface StrategyExecution {
  id: string;
  strategyId: string;
  strategyName: string;
  symbol: string;
  status: 'PENDING' | 'EXECUTING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  startTime: string;
  endTime?: string;
  parameters: Record<string, unknown>;
  results?: {
    pnl: number;
    trades: number;
    winRate: number;
    maxDrawdown: number;
  };
}

export interface VolatilityStrategy {
  id: string;
  name: string;
  symbol: string;
  type: 'VOLATILITY_BREAKOUT' | 'VOLATILITY_MEAN_REVERSION' | 'VOLATILITY_SCALPING';
  parameters: {
    lookbackPeriod: number;
    volatilityThreshold: number;
    entryThreshold: number;
    exitThreshold: number;
    maxPositionSize: number;
  };
  status: 'ACTIVE' | 'PAUSED' | 'STOPPED';
  performance: {
    totalTrades: number;
    winRate: number;
    averagePnL: number;
    sharpeRatio: number;
  };
}

export interface StrategySignal {
  id: string;
  strategyId: string;
  strategyName: string;
  symbol: string;
  direction: 'BUY' | 'SELL';
  type: 'ICT' | 'SMC' | 'CONFLUENCE' | 'ML_ADAPTIVE' | 'FALLBACK';
  confidence: number; // 0-100
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
  riskRewardRatio: number;
  timeframe: string;
  marketStructure: {
    trend: 'BULLISH' | 'BEARISH' | 'RANGING';
    structure: 'BOS' | 'CHOCH' | 'FVG' | 'OB' | 'LIQUIDITY_GRAB';
    strength: number; // 0-100
  };
  confluence: {
    factors: string[];
    score: number; // 0-100
  };
  timestamp: string;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  metadata: Record<string, unknown>;
}

export interface ICTStrategy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  parameters: {
    // Fair Value Gaps
    fvgMinSize: number;
    fvgTimeframe: string;
    fvgConfidence: number;
    
    // Order Blocks
    obTimeframe: string;
    obConfidence: number;
    obMinSize: number;
    
    // Liquidity
    liquidityGrabConfidence: number;
    liquidityTimeframe: string;
    
    // Market Structure
    bosConfidence: number;
    chochConfidence: number;
    
    // Risk Management
    riskPerTrade: number;
    maxDrawdown: number;
  };
  performance: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
  };
  lastUpdated: string;
}

export interface SMCStrategy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  parameters: {
    // Supply and Demand
    supplyDemandConfidence: number;
    supplyDemandTimeframe: string;
    supplyDemandMinSize: number;
    
    // Market Structure
    structureBreakConfidence: number;
    structureBreakTimeframe: string;
    
    // Liquidity
    liquiditySweepConfidence: number;
    liquiditySweepTimeframe: string;
    
    // Imbalance
    imbalanceConfidence: number;
    imbalanceTimeframe: string;
    
    // Risk Management
    riskPerTrade: number;
    maxDrawdown: number;
  };
  performance: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
  };
  lastUpdated: string;
}

export interface ConfluenceStrategy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  parameters: {
    // ICT Weight
    ictWeight: number;
    ictMinConfidence: number;
    
    // SMC Weight
    smcWeight: number;
    smcMinConfidence: number;
    
    // Confluence Threshold
    confluenceThreshold: number;
    minConfluenceScore: number;
    
    // Risk Management
    riskPerTrade: number;
    maxDrawdown: number;
  };
  performance: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
  };
  lastUpdated: string;
}

export interface MLAdaptiveStrategy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  parameters: {
    // ML Model
    modelType: 'ENSEMBLE' | 'NEURAL_NETWORK' | 'RANDOM_FOREST' | 'SVM';
    modelVersion: string;
    retrainFrequency: number; // hours
    
    // Market Conditions
    volatilityThreshold: number;
    trendStrengthThreshold: number;
    volumeThreshold: number;
    
    // Strategy Selection
    strategyWeights: {
      ict: number;
      smc: number;
      confluence: number;
      fallback: number;
    };
    
    // Risk Management
    riskPerTrade: number;
    maxDrawdown: number;
    adaptiveRisk: boolean;
  };
  performance: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
    modelAccuracy: number;
  };
  lastUpdated: string;
}

export interface FallbackStrategy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  parameters: {
    // Market Conditions
    lowVolatilityThreshold: number;
    highVolatilityThreshold: number;
    rangingMarketThreshold: number;
    
    // Simple Rules
    maPeriod: number;
    maType: 'SMA' | 'EMA' | 'WMA';
    rsiPeriod: number;
    rsiOverbought: number;
    rsiOversold: number;
    
    // Risk Management
    riskPerTrade: number;
    maxDrawdown: number;
  };
  performance: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
  };
  lastUpdated: string;
}

export interface StrategyPerformance {
  strategyId: string;
  strategyName: string;
  timeframe: string;
  metrics: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
    sortinoRatio: number;
    calmarRatio: number;
  };
  equityCurve: Array<{
    timestamp: string;
    equity: number;
    drawdown: number;
  }>;
  tradeDistribution: Array<{
    outcome: string;
    count: number;
    percentage: number;
  }>;
  monthlyReturns: Array<{
    month: string;
    return: number;
    trades: number;
  }>;
}

class StrategyService {
  private strategies: {
    ict: ICTStrategy[];
    smc: SMCStrategy[];
    confluence: ConfluenceStrategy[];
    mlAdaptive: MLAdaptiveStrategy[];
    fallback: FallbackStrategy[];
  } = {
    ict: [],
    smc: [],
    confluence: [],
    mlAdaptive: [],
    fallback: []
  };
  
  private signals: StrategySignal[] = [];
  private performance: StrategyPerformance[] = [];
  private subscribers: Map<string, (data: StrategyExecution | ICTStrategy | VolatilityStrategy) => void> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeDefaultStrategies();
    this.startMonitoring();
  }

  // Public API methods
  public async getStrategies(): Promise<{
    ict: ICTStrategy[];
    smc: SMCStrategy[];
    confluence: ConfluenceStrategy[];
    mlAdaptive: MLAdaptiveStrategy[];
    fallback: FallbackStrategy[];
  }> {
    try {
      // Get strategies from bot engine - dashboard is display only
      const strategies = await APIService.get<{
        ict: ICTStrategy[];
        smc: SMCStrategy[];
        confluence: ConfluenceStrategy[];
        mlAdaptive: MLAdaptiveStrategy[];
        fallback: FallbackStrategy[];
      }>('strategies/all');
      
      this.strategies = strategies;
      this.notifySubscribers('strategies_updated', strategies);
      return strategies;
    } catch (error) {
      console.warn('Failed to fetch strategies from bot engine:', error);
      // Fallback to default strategies if bot engine is unavailable
      return this.strategies;
    }
  }

  public async getSignals(): Promise<StrategySignal[]> {
    try {
      // Get signals from bot engine - dashboard is display only
      const signals = await APIService.get<StrategySignal[]>('strategies/signals');
      this.signals = signals;
      this.notifySubscribers('signals_updated', signals);
      return signals;
    } catch (error) {
      console.warn('Failed to fetch signals from bot engine:', error);
      // Fallback to mock signals if bot engine is unavailable
      return this.generateMockSignals();
    }
  }

  public async getPerformance(): Promise<StrategyPerformance[]> {
    try {
      // Get performance from bot engine - dashboard is display only
      const performance = await APIService.get<StrategyPerformance[]>('strategies/performance');
      this.performance = performance;
      this.notifySubscribers('performance_updated', performance);
      return performance;
    } catch (error) {
      console.warn('Failed to fetch performance from bot engine:', error);
      // Fallback to mock performance if bot engine is unavailable
      return this.generateMockPerformance();
    }
  }

  public async updateStrategy(strategyType: string, strategyId: string, updates: Record<string, unknown>): Promise<Record<string, unknown>> {
    try {
      // Update strategy via bot engine - dashboard is display only
      const updatedStrategy = await APIService.put(`strategies/${strategyType}/${strategyId}`, updates);
      this.notifySubscribers('strategy_updated', updatedStrategy);
      return updatedStrategy;
    } catch (error) {
      console.warn('Failed to update strategy via bot engine:', error);
      // Fallback to local update if bot engine is unavailable
      this.updateLocalStrategy(strategyType, strategyId, updates);
      throw error;
    }
  }

  public async toggleStrategy(strategyType: string, strategyId: string, enabled: boolean): Promise<Record<string, unknown>> {
    try {
      // Toggle strategy via bot engine - dashboard is display only
      const result = await APIService.post(`strategies/${strategyType}/${strategyId}/toggle`, { enabled });
      this.notifySubscribers('strategy_toggled', result);
      return result;
    } catch (error) {
      console.warn('Failed to toggle strategy via bot engine:', error);
      // Fallback to local toggle if bot engine is unavailable
      this.toggleLocalStrategy(strategyType, strategyId, enabled);
      throw error;
    }
  }

  public async executeSignal(signalId: string): Promise<Record<string, unknown>> {
    try {
      // Execute signal via bot engine - dashboard is display only
      const result = await APIService.post(`strategies/signals/${signalId}/execute`, {});
      this.notifySubscribers('signal_executed', result);
      this.showSignalNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to execute signal via bot engine:', error);
      throw error;
    }
  }

  public subscribe(event: string, callback: (data: StrategyExecution | ICTStrategy | VolatilityStrategy) => void): () => void {
    this.subscribers.set(event, callback);
    return () => this.subscribers.delete(event);
  }

  public startMonitoring(): void {
    if (this.updateInterval) return;

    // Update strategies and signals every 30 seconds
    this.updateInterval = setInterval(async () => {
      await this.getStrategies();
      await this.getSignals();
      await this.getPerformance();
    }, 30000);
  }

  public stopMonitoring(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Private methods
  private initializeDefaultStrategies(): void {
    // ICT Strategies
    this.strategies.ict = [
      {
        id: 'ict-eurusd-1h',
        name: 'ICT EUR/USD 1H',
        description: 'Inner Circle Trader strategy for EUR/USD on 1H timeframe',
        enabled: true,
        parameters: {
          fvgMinSize: 0.0005,
          fvgTimeframe: '1H',
          fvgConfidence: 75,
          obTimeframe: '1H',
          obConfidence: 80,
          obMinSize: 0.001,
          liquidityGrabConfidence: 70,
          liquidityTimeframe: '1H',
          bosConfidence: 85,
          chochConfidence: 80,
          riskPerTrade: 0.02,
          maxDrawdown: 0.10
        },
        performance: {
          totalTrades: 45,
          winningTrades: 32,
          losingTrades: 13,
          winRate: 71.1,
          averageWin: 1.8,
          averageLoss: -1.2,
          profitFactor: 2.4,
          maxDrawdown: 0.08,
          sharpeRatio: 1.6
        },
        lastUpdated: new Date().toISOString()
      }
    ];

    // SMC Strategies
    this.strategies.smc = [
      {
        id: 'smc-gbpusd-4h',
        name: 'SMC GBP/USD 4H',
        description: 'Smart Money Concepts strategy for GBP/USD on 4H timeframe',
        enabled: true,
        parameters: {
          supplyDemandConfidence: 80,
          supplyDemandTimeframe: '4H',
          supplyDemandMinSize: 0.001,
          structureBreakConfidence: 85,
          structureBreakTimeframe: '4H',
          liquiditySweepConfidence: 75,
          liquiditySweepTimeframe: '4H',
          imbalanceConfidence: 70,
          imbalanceTimeframe: '4H',
          riskPerTrade: 0.02,
          maxDrawdown: 0.10
        },
        performance: {
          totalTrades: 28,
          winningTrades: 20,
          losingTrades: 8,
          winRate: 71.4,
          averageWin: 2.1,
          averageLoss: -1.3,
          profitFactor: 2.6,
          maxDrawdown: 0.06,
          sharpeRatio: 1.8
        },
        lastUpdated: new Date().toISOString()
      }
    ];

    // Confluence Strategies
    this.strategies.confluence = [
      {
        id: 'confluence-usdjpy-1h',
        name: 'ICT/SMC Confluence USD/JPY 1H',
        description: 'Combined ICT and SMC signals for USD/JPY on 1H timeframe',
        enabled: true,
        parameters: {
          ictWeight: 0.6,
          ictMinConfidence: 70,
          smcWeight: 0.4,
          smcMinConfidence: 70,
          confluenceThreshold: 0.8,
          minConfluenceScore: 75,
          riskPerTrade: 0.02,
          maxDrawdown: 0.10
        },
        performance: {
          totalTrades: 35,
          winningTrades: 28,
          losingTrades: 7,
          winRate: 80.0,
          averageWin: 1.9,
          averageLoss: -1.1,
          profitFactor: 3.2,
          maxDrawdown: 0.05,
          sharpeRatio: 2.1
        },
        lastUpdated: new Date().toISOString()
      }
    ];

    // ML Adaptive Strategies
    this.strategies.mlAdaptive = [
      {
        id: 'ml-adaptive-audusd',
        name: 'ML Adaptive AUD/USD',
        description: 'Machine Learning adaptive strategy selector for AUD/USD',
        enabled: true,
        parameters: {
          modelType: 'ENSEMBLE',
          modelVersion: 'v2.1',
          retrainFrequency: 24,
          volatilityThreshold: 0.02,
          trendStrengthThreshold: 0.6,
          volumeThreshold: 1.2,
          strategyWeights: {
            ict: 0.3,
            smc: 0.3,
            confluence: 0.3,
            fallback: 0.1
          },
          riskPerTrade: 0.02,
          maxDrawdown: 0.10,
          adaptiveRisk: true
        },
        performance: {
          totalTrades: 52,
          winningTrades: 38,
          losingTrades: 14,
          winRate: 73.1,
          averageWin: 1.7,
          averageLoss: -1.0,
          profitFactor: 2.8,
          maxDrawdown: 0.07,
          sharpeRatio: 1.9,
          modelAccuracy: 78.5
        },
        lastUpdated: new Date().toISOString()
      }
    ];

    // Fallback Strategies
    this.strategies.fallback = [
      {
        id: 'fallback-usdcad-1h',
        name: 'Fallback USD/CAD 1H',
        description: 'Simple fallback strategy for USD/CAD during low volatility',
        enabled: true,
        parameters: {
          lowVolatilityThreshold: 0.01,
          highVolatilityThreshold: 0.03,
          rangingMarketThreshold: 0.5,
          maPeriod: 20,
          maType: 'EMA',
          rsiPeriod: 14,
          rsiOverbought: 70,
          rsiOversold: 30,
          riskPerTrade: 0.01,
          maxDrawdown: 0.05
        },
        performance: {
          totalTrades: 18,
          winningTrades: 12,
          losingTrades: 6,
          winRate: 66.7,
          averageWin: 1.2,
          averageLoss: -0.8,
          profitFactor: 2.0,
          maxDrawdown: 0.04,
          sharpeRatio: 1.3
        },
        lastUpdated: new Date().toISOString()
      }
    ];
  }

  private updateLocalStrategy(strategyType: string, strategyId: string, updates: Record<string, unknown>): void {
    const strategyArray = this.strategies[strategyType as keyof typeof this.strategies];
    if (strategyArray) {
      const index = strategyArray.findIndex(s => s.id === strategyId);
      if (index !== -1) {
        strategyArray[index] = { ...strategyArray[index], ...updates };
        this.notifySubscribers('strategy_updated', strategyArray[index]);
      }
    }
  }

  private toggleLocalStrategy(strategyType: string, strategyId: string, enabled: boolean): void {
    const strategyArray = this.strategies[strategyType as keyof typeof this.strategies];
    if (strategyArray) {
      const index = strategyArray.findIndex(s => s.id === strategyId);
      if (index !== -1) {
        strategyArray[index].enabled = enabled;
        this.notifySubscribers('strategy_toggled', strategyArray[index]);
      }
    }
  }

  private generateMockSignals(): StrategySignal[] {
    return [
      {
        id: 'signal-1',
        strategyId: 'ict-eurusd-1h',
        strategyName: 'ICT EUR/USD 1H',
        symbol: 'EURUSD',
        direction: 'BUY',
        type: 'ICT',
        confidence: 85,
        entryPrice: 1.0825,
        stopLoss: 1.0800,
        takeProfit1: 1.0850,
        takeProfit2: 1.0875,
        takeProfit3: 1.0900,
        riskRewardRatio: 2.5,
        timeframe: '1H',
        marketStructure: {
          trend: 'BULLISH',
          structure: 'BOS',
          strength: 80
        },
        confluence: {
          factors: ['FVG', 'Order Block', 'Liquidity Grab'],
          score: 85
        },
        timestamp: new Date().toISOString(),
        status: 'PENDING',
        metadata: {
          fvgSize: 0.0008,
          obStrength: 0.9,
          liquidityLevel: 1.0810
        }
      }
    ];
  }

  private generateMockPerformance(): StrategyPerformance[] {
    return [
      {
        strategyId: 'ict-eurusd-1h',
        strategyName: 'ICT EUR/USD 1H',
        timeframe: '1H',
        metrics: {
          totalTrades: 45,
          winningTrades: 32,
          losingTrades: 13,
          winRate: 71.1,
          averageWin: 1.8,
          averageLoss: -1.2,
          profitFactor: 2.4,
          maxDrawdown: 0.08,
          sharpeRatio: 1.6,
          sortinoRatio: 2.1,
          calmarRatio: 1.8
        },
        equityCurve: Array.from({ length: 30 }, (_, i) => ({
          timestamp: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000).toISOString(),
          equity: 100000 + (i * 500) + (Math.random() * 1000 - 500),
          drawdown: Math.max(0, (Math.random() - 0.7) * 0.1)
        })),
        tradeDistribution: [
          { outcome: 'TP1', count: 15, percentage: 33.3 },
          { outcome: 'TP2', count: 12, percentage: 26.7 },
          { outcome: 'TP3', count: 5, percentage: 11.1 },
          { outcome: 'SL', count: 13, percentage: 28.9 }
        ],
        monthlyReturns: Array.from({ length: 6 }, (_, i) => ({
          month: new Date(Date.now() - (6 - i) * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          return: (Math.random() - 0.3) * 0.1,
          trades: Math.floor(Math.random() * 10) + 5
        }))
      }
    ];
  }

  private showSignalNotification(signal: Record<string, unknown>): void {
    notificationService.add({
      id: `strategy-signal-${signal.id}`,
      type: 'trade',
      title: `New ${signal.type} Signal`,
      message: `${signal.symbol} ${signal.direction} at ${signal.entryPrice} (Confidence: ${signal.confidence}%)`,
      timestamp: signal.timestamp,
      read: false,
      priority: signal.confidence > 80 ? 'high' : 'medium',
      category: 'trading',
      actions: [
        {
          label: 'Execute',
          action: () => this.executeSignal(signal.id)
        }
      ]
    });
  }

  private notifySubscribers(event: string, data: StrategyExecution | ICTStrategy | VolatilityStrategy): void {
    const callback = this.subscribers.get(event);
    if (callback) {
      callback(data);
    }
  }
}

export const strategyService = new StrategyService();
