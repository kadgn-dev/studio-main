"use client"

import { APIService } from '@/lib/api';
import type { TradingMetrics } from './analytics-service';

export interface AIInsight {
  id: string;
  type: 'market_analysis' | 'risk_assessment' | 'opportunity_detection' | 'performance_insight';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  data: Record<string, unknown>;
}

export interface PredictiveModel {
  id: string;
  name: string;
  type: 'price_prediction' | 'volatility_forecast' | 'risk_model' | 'performance_model';
  version: string;
  accuracy: number;
  lastTrained: string;
  status: 'active' | 'training' | 'deprecated';
  parameters: Record<string, unknown>;
}

export interface MarketAnalysis {
  id: string;
  symbol: string;
  timeframe: string;
  analysis: {
    trend: 'bullish' | 'bearish' | 'sideways';
    strength: number;
    volatility: number;
    support: number;
    resistance: number;
    recommendation: 'buy' | 'sell' | 'hold';
  };
  timestamp: string;
  confidence: number;
}

export interface MLModelPerformance {
  modelId: string;
  modelName: string;
  modelType: 'lightgbm' | 'xgboost' | 'catboost' | 'neural_network' | 'ensemble' | 'adaptive';
  version: string;
  performance: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    auc: number;
    sharpeRatio: number;
    maxDrawdown: number;
    totalReturn: number;
    winRate: number;
    profitFactor: number;
    calmarRatio: number;
    sortinoRatio: number;
  };
  trainingMetrics: {
    trainingTime: number;
    datasetSize: number;
    features: number;
    crossValidationScore: number;
    overfittingScore: number;
  };
  deploymentMetrics: {
    predictionLatency: number;
    throughput: number;
    memoryUsage: number;
    cpuUsage: number;
    errorRate: number;
    uptime: number;
  };
  lastUpdated: string;
  isActive: boolean;
}

export interface TradingStrategyAnalytics {
  strategyId: string;
  strategyName: string;
  strategyType: 'ICT' | 'SMC' | 'Confluence' | 'ML_Adaptive' | 'Fallback';
  performance: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    sharpeRatio: number;
    maxDrawdown: number;
    totalReturn: number;
    calmarRatio: number;
    sortinoRatio: number;
  };
  riskMetrics: {
    var95: number;
    var99: number;
    expectedShortfall: number;
    beta: number;
    correlation: number;
    volatility: number;
  };
  marketRegimePerformance: {
    bullish: StrategyRegimePerformance;
    bearish: StrategyRegimePerformance;
    sideways: StrategyRegimePerformance;
    highVolatility: StrategyRegimePerformance;
    lowVolatility: StrategyRegimePerformance;
  };
  timeBasedPerformance: {
    hourly: TimePerformance[];
    daily: TimePerformance[];
    weekly: TimePerformance[];
    monthly: TimePerformance[];
  };
  lastUpdated: string;
}

export interface StrategyRegimePerformance {
  trades: number;
  winRate: number;
  averageReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
}

export interface TimePerformance {
  period: string;
  trades: number;
  winRate: number;
  return: number;
  sharpeRatio: number;
}

export interface MarketRegimeDetection {
  currentRegime: 'bullish' | 'bearish' | 'sideways' | 'high_volatility' | 'low_volatility';
  confidence: number;
  regimeHistory: RegimeHistory[];
  transitionProbabilities: {
    bullish: number;
    bearish: number;
    sideways: number;
    high_volatility: number;
    low_volatility: number;
  };
  regimeDuration: number;
  lastTransition: string;
}

export interface RegimeHistory {
  regime: string;
  startTime: string;
  endTime: string;
  duration: number;
  confidence: number;
  performance: number;
}

export interface PortfolioOptimization {
  currentAllocation: {
    [symbol: string]: {
      weight: number;
      expectedReturn: number;
      risk: number;
      sharpeRatio: number;
    };
  };
  optimizedAllocation: {
    [symbol: string]: {
      weight: number;
      expectedReturn: number;
      risk: number;
      sharpeRatio: number;
    };
  };
  optimizationMetrics: {
    expectedReturn: number;
    portfolioRisk: number;
    sharpeRatio: number;
    diversificationRatio: number;
    maxDrawdown: number;
  };
  constraints: {
    maxWeight: number;
    minWeight: number;
    maxSectorWeight: number;
    maxSinglePosition: number;
  };
  lastOptimized: string;
}

export interface PredictiveAnalytics {
  pricePredictions: {
    symbol: string;
    timeframe: string;
    predictions: PricePrediction[];
  }[];
  volatilityForecasts: {
    symbol: string;
    currentVolatility: number;
    forecastedVolatility: number[];
    confidence: number;
  }[];
  marketSentiment: {
    overall: number;
    bySymbol: { [symbol: string]: number };
    byTimeframe: { [timeframe: string]: number };
    trend: 'bullish' | 'bearish' | 'neutral';
  };
  riskForecasts: {
    portfolioVar: number;
    expectedShortfall: number;
    stressTestResults: StressTestResult[];
  };
  lastUpdated: string;
}

export interface PricePrediction {
  timestamp: string;
  predictedPrice: number;
  confidence: number;
  upperBound: number;
  lowerBound: number;
  probability: number;
}

export interface StressTestResult {
  scenario: string;
  portfolioReturn: number;
  maxDrawdown: number;
  probability: number;
}

export interface AnomalyDetection {
  anomalies: Anomaly[];
  detectionMetrics: {
    totalAnomalies: number;
    falsePositiveRate: number;
    detectionLatency: number;
    accuracy: number;
  };
  lastScan: string;
}

export interface Anomaly {
  id: string;
  type: 'price' | 'volume' | 'volatility' | 'correlation' | 'performance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  symbol: string;
  timestamp: string;
  description: string;
  impact: number;
  confidence: number;
  resolved: boolean;
}

export interface PerformanceBenchmarking {
  benchmarks: Benchmark[];
  comparisonMetrics: {
    outperformance: number;
    riskAdjustedReturn: number;
    consistency: number;
    drawdownControl: number;
  };
  lastUpdated: string;
}

export interface Benchmark {
  name: string;
  type: 'market' | 'strategy' | 'model' | 'portfolio';
  performance: {
    return: number;
    sharpeRatio: number;
    maxDrawdown: number;
    volatility: number;
  };
  comparison: {
    relativeReturn: number;
    relativeRisk: number;
    informationRatio: number;
    trackingError: number;
  };
}

export interface OptimizationRecommendations {
  recommendations: Recommendation[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedImpact: number;
  implementationComplexity: 'low' | 'medium' | 'high';
  lastGenerated: string;
}

export interface Recommendation {
  id: string;
  category: 'model' | 'strategy' | 'risk' | 'portfolio' | 'execution';
  title: string;
  description: string;
  impact: number;
  effort: 'low' | 'medium' | 'high';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  estimatedBenefit: number;
  implementationSteps: string[];
  metrics: {
    expectedImprovement: number;
    confidence: number;
    timeToImplement: number;
  };
}

class AdvancedAnalyticsService {
  private static instance: AdvancedAnalyticsService;
  private subscribers: Map<string, Set<(data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis) => void>> = new Map();
  private cache: Map<string, { data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis; timestamp: number; ttl: number }> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  private constructor() {}

  public static getInstance(): AdvancedAnalyticsService {
    if (!AdvancedAnalyticsService.instance) {
      AdvancedAnalyticsService.instance = new AdvancedAnalyticsService();
    }
    return AdvancedAnalyticsService.instance;
  }

  // ML Model Performance Analytics
  public async getMLModelPerformance(): Promise<MLModelPerformance[]> {
    const cacheKey = 'ml_model_performance';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<MLModelPerformance[]>('analytics/ml-models');
      this.setCachedData(cacheKey, data);
      this.notifySubscribers('ml_model_performance_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get ML model performance:', error);
      throw error;
    }
  }

  public async getModelPerformanceById(modelId: string): Promise<MLModelPerformance> {
    try {
      const data = await APIService.get<MLModelPerformance>(`analytics/ml-models/${modelId}`);
      return data;
    } catch (error) {
      console.error(`Failed to get model performance for ${modelId}:`, error);
      throw error;
    }
  }

  // Trading Strategy Analytics
  public async getTradingStrategyAnalytics(): Promise<TradingStrategyAnalytics[]> {
    const cacheKey = 'trading_strategy_analytics';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<TradingStrategyAnalytics[]>('analytics/strategies');
      this.setCachedData(cacheKey, data);
      this.notifySubscribers('strategy_analytics_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get trading strategy analytics:', error);
      throw error;
    }
  }

  public async getStrategyAnalyticsById(strategyId: string): Promise<TradingStrategyAnalytics> {
    try {
      const data = await APIService.get<TradingStrategyAnalytics>(`analytics/strategies/${strategyId}`);
      return data;
    } catch (error) {
      console.error(`Failed to get strategy analytics for ${strategyId}:`, error);
      throw error;
    }
  }

  // Market Regime Detection
  public async getMarketRegimeDetection(): Promise<MarketRegimeDetection> {
    const cacheKey = 'market_regime_detection';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<MarketRegimeDetection>('analytics/market-regime');
      this.setCachedData(cacheKey, data, 2 * 60 * 1000); // 2 minutes cache
      this.notifySubscribers('market_regime_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get market regime detection:', error);
      throw error;
    }
  }

  // Portfolio Optimization
  public async getPortfolioOptimization(): Promise<PortfolioOptimization> {
    const cacheKey = 'portfolio_optimization';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<PortfolioOptimization>('analytics/portfolio-optimization');
      this.setCachedData(cacheKey, data);
      this.notifySubscribers('portfolio_optimization_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get portfolio optimization:', error);
      throw error;
    }
  }

  public async optimizePortfolio(constraints?: Record<string, unknown>): Promise<PortfolioOptimization> {
    try {
      const data = await APIService.post<PortfolioOptimization>('analytics/portfolio-optimization', constraints || {});
      this.notifySubscribers('portfolio_optimization_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to optimize portfolio:', error);
      throw error;
    }
  }

  // Predictive Analytics
  public async getPredictiveAnalytics(): Promise<PredictiveAnalytics> {
    const cacheKey = 'predictive_analytics';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<PredictiveAnalytics>('analytics/predictive');
      this.setCachedData(cacheKey, data, 3 * 60 * 1000); // 3 minutes cache
      this.notifySubscribers('predictive_analytics_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get predictive analytics:', error);
      throw error;
    }
  }

  public async generatePricePrediction(symbol: string, timeframe: string): Promise<PricePrediction[]> {
    try {
      const data = await APIService.post<PricePrediction[]>(`analytics/predictive/price/${symbol}`, { timeframe });
      return data;
    } catch (error) {
      console.error(`Failed to generate price prediction for ${symbol}:`, error);
      throw error;
    }
  }

  // Anomaly Detection
  public async getAnomalyDetection(): Promise<AnomalyDetection> {
    const cacheKey = 'anomaly_detection';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<AnomalyDetection>('analytics/anomalies');
      this.setCachedData(cacheKey, data, 1 * 60 * 1000); // 1 minute cache
      this.notifySubscribers('anomaly_detection_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get anomaly detection:', error);
      throw error;
    }
  }

  public async resolveAnomaly(anomalyId: string): Promise<boolean> {
    try {
      const result = await APIService.post<{ success: boolean }>(`analytics/anomalies/${anomalyId}/resolve`, {});
      if (result.success) {
        this.notifySubscribers('anomaly_resolved', anomalyId);
      }
      return result.success;
    } catch (error) {
      console.error(`Failed to resolve anomaly ${anomalyId}:`, error);
      return false;
    }
  }

  // Performance Benchmarking
  public async getPerformanceBenchmarking(): Promise<PerformanceBenchmarking> {
    const cacheKey = 'performance_benchmarking';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<PerformanceBenchmarking>('analytics/benchmarking');
      this.setCachedData(cacheKey, data);
      this.notifySubscribers('performance_benchmarking_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get performance benchmarking:', error);
      throw error;
    }
  }

  // Optimization Recommendations
  public async getOptimizationRecommendations(): Promise<OptimizationRecommendations> {
    const cacheKey = 'optimization_recommendations';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const data = await APIService.get<OptimizationRecommendations>('analytics/recommendations');
      this.setCachedData(cacheKey, data);
      this.notifySubscribers('optimization_recommendations_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to get optimization recommendations:', error);
      throw error;
    }
  }

  public async generateRecommendations(): Promise<OptimizationRecommendations> {
    try {
      const data = await APIService.post<OptimizationRecommendations>('analytics/recommendations/generate', {});
      this.notifySubscribers('optimization_recommendations_updated', data);
      return data;
    } catch (error) {
      console.error('Failed to generate optimization recommendations:', error);
      throw error;
    }
  }

  public async updateRecommendationStatus(recommendationId: string, status: string): Promise<boolean> {
    try {
      const result = await APIService.post<{ success: boolean }>(`analytics/recommendations/${recommendationId}/status`, { status });
      if (result.success) {
        this.notifySubscribers('recommendation_status_updated', { id: recommendationId, status });
      }
      return result.success;
    } catch (error) {
      console.error(`Failed to update recommendation status for ${recommendationId}:`, error);
      return false;
    }
  }

  // Real-time Analytics Streaming
  public async startRealTimeStreaming(): Promise<void> {
    try {
      // In a real implementation, this would establish WebSocket connection
      console.log('Starting real-time analytics streaming...');
      this.notifySubscribers('streaming_started', {});
    } catch (error) {
      console.error('Failed to start real-time streaming:', error);
      throw error;
    }
  }

  public async stopRealTimeStreaming(): Promise<void> {
    try {
      // In a real implementation, this would close WebSocket connection
      console.log('Stopping real-time analytics streaming...');
      this.notifySubscribers('streaming_stopped', {});
    } catch (error) {
      console.error('Failed to stop real-time streaming:', error);
      throw error;
    }
  }

  // Cache Management
  private getCachedData(key: string): TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  private setCachedData(key: string, data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis, ttl: number = this.CACHE_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  public clearCache(): void {
    this.cache.clear();
  }

  // Subscription System
  public subscribe(event: string, callback: (data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis) => void): () => void {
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

  private notifySubscribers(event: string, data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis): void {
    const subscribers = this.subscribers.get(event);
    if (subscribers) {
      subscribers.forEach(callback => callback(data));
    }
  }

  // Utility Methods
  public async refreshAllData(): Promise<void> {
    try {
      await Promise.all([
        this.getMLModelPerformance(),
        this.getTradingStrategyAnalytics(),
        this.getMarketRegimeDetection(),
        this.getPortfolioOptimization(),
        this.getPredictiveAnalytics(),
        this.getAnomalyDetection(),
        this.getPerformanceBenchmarking(),
        this.getOptimizationRecommendations()
      ]);
    } catch (error) {
      console.error('Failed to refresh all analytics data:', error);
      throw error;
    }
  }

  public getCacheStatus(): { [key: string]: { age: number; ttl: number; expired: boolean } } {
    const status: { [key: string]: { age: number; ttl: number; expired: boolean } } = {};
    const now = Date.now();
    
    this.cache.forEach((value, key) => {
      const age = now - value.timestamp;
      const expired = age >= value.ttl;
      status[key] = { age, ttl: value.ttl, expired };
    });
    
    return status;
  }
}

export const advancedAnalyticsService = AdvancedAnalyticsService.getInstance();
