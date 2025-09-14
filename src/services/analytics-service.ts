"use client"

import { APIService } from '@/lib/api';

import { notificationService } from './notification-service';

export interface TradingMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalPnL: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  sharpeRatio: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  recoveryFactor: number;
  expectancy: number;
  kellyPercent: number;
  calmarRatio: number;
  sortinoRatio: number;
  var95: number;
  cvar95: number;
  volatility: number;
  annualizedReturn: number;
}

export interface MarketSentiment {
  symbol: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  sources: {
    news: number;
    social: number;
    technical: number;
    volume: number;
  };
  indicators: {
    rsi: number;
    macd: number;
    bollinger: number;
    movingAverage: number;
  };
  timestamp: string;
}

export interface PredictiveModel {
  id: string;
  name: string;
  type: 'price_prediction' | 'volatility_forecast' | 'sentiment_analysis' | 'risk_assessment';
  symbol: string;
  timeframe: string;
  accuracy: number;
  lastUpdated: string;
  predictions: {
    timestamp: string;
    value: number;
    confidence: number;
    direction: 'up' | 'down' | 'sideways';
  }[];
  features: string[];
  modelVersion: string;
}

export interface AIInsight {
  id: string;
  type: 'opportunity' | 'risk' | 'pattern' | 'anomaly' | 'recommendation';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  symbol?: string;
  confidence: number;
  impact: 'positive' | 'negative' | 'neutral';
  timeframe: string;
  data: Record<string, unknown>;
  recommendations: string[];
  timestamp: string;
  expiresAt?: string;
}

export interface PerformanceAnalytics {
  period: string;
  metrics: TradingMetrics;
  equityCurve: {
    timestamp: string;
    equity: number;
    drawdown: number;
  }[];
  tradeDistribution: {
    pnl: number;
    count: number;
  }[];
  monthlyReturns: {
    month: string;
    return: number;
    trades: number;
  }[];
  riskMetrics: {
    beta: number;
    alpha: number;
    informationRatio: number;
    treynorRatio: number;
    jensenAlpha: number;
  };
}

export interface MarketAnalysis {
  symbol: string;
  timeframe: string;
  analysis: {
    trend: 'uptrend' | 'downtrend' | 'sideways';
    strength: number;
    support: number;
    resistance: number;
    volatility: number;
    volume: number;
  };
  technicalIndicators: {
    sma20: number;
    sma50: number;
    sma200: number;
    ema12: number;
    ema26: number;
    rsi: number;
    macd: number;
    bollingerUpper: number;
    bollingerLower: number;
    stochastic: number;
    williamsR: number;
    cci: number;
    atr: number;
  };
  patterns: {
    name: string;
    type: 'bullish' | 'bearish' | 'neutral';
    confidence: number;
    target: number;
    stopLoss: number;
  }[];
  sentiment: MarketSentiment;
  timestamp: string;
}

class AnalyticsService {
  private static instance: AnalyticsService;
  private metrics: TradingMetrics | null = null;
  private insights: AIInsight[] = [];
  private predictions: PredictiveModel[] = [];
  private marketAnalysis: Map<string, MarketAnalysis> = new Map();
  private subscribers: Map<string, ((data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis) => void)[]> = new Map();
  private analysisInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.startAnalysis();
  }

  public static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  private startAnalysis(): void {
    this.analysisInterval = setInterval(() => {
      this.generateInsights();
      this.updatePredictions();
      this.analyzeMarket();
    }, 60000); // Analyze every minute
  }

  private stopAnalysis(): void {
    if (this.analysisInterval) {
      clearInterval(this.analysisInterval);
      this.analysisInterval = null;
    }
  }

  private generateInsights(): void {
    // Get insights from bot engine - dashboard is display only
    this.fetchInsightsFromBotEngine();
  }

  private async fetchInsightsFromBotEngine(): Promise<void> {
    try {
      // Fetch insights from bot engine API - dashboard is display only
      const response = await APIService.get<any>('insights');
      
      // Ensure we have an array of insights
      const botInsights = Array.isArray(response) ? response : 
                         (response && Array.isArray(response.insights)) ? response.insights : 
                         (response && Array.isArray(response.data)) ? response.data : [];
      
      if (botInsights.length > 0) {
        botInsights.forEach((insight: AIInsight) => {
        this.insights.unshift(insight);
        this.notifySubscribers('insight_generated', insight);
        this.showInsightNotification(insight);
        });
      }
    } catch (error) {
      console.warn('Failed to fetch insights from bot engine:', error);
      // Clear insights when bot engine is unavailable
      this.insights = [];
      // Don't notify when clearing insights
    }

    // Keep only last 100 insights
    if (this.insights.length > 100) {
      this.insights = this.insights.slice(0, 100);
    }
  }

  // REMOVED: Mock insights generation - all insights must come from bot engine AI models
  private createInsights(): AIInsight[] {
    // Insights should only be generated by the bot engine's AI models
    // Dashboard is display-only and should not generate mock insights
    // Return empty array when bot engine is unavailable
    return [];
  }

  private updatePredictions(): void {
    // Get predictions from bot engine - dashboard is display only
    this.fetchPredictionsFromBotEngine();
  }

  private async fetchPredictionsFromBotEngine(): Promise<void> {
    try {
      // Fetch predictions from bot engine API - dashboard is display only
      const botPredictions = await APIService.get<PredictiveModel[]>('predictions');
      this.predictions = botPredictions;
      // Notify for each prediction individually
      botPredictions.forEach(prediction => {
        this.notifySubscribers('prediction_updated', prediction);
      });
    } catch (error) {
      console.warn('Failed to fetch predictions from bot engine:', error);
      // Only use mock data if bot engine is unavailable
      this.predictions.forEach(model => {
        const newPrediction = this.generatePrediction();
        if (newPrediction) {
          model.predictions.unshift(newPrediction as any);
          if (model.predictions.length > 50) {
            model.predictions = model.predictions.slice(0, 50);
          }
          model.lastUpdated = new Date().toISOString();
          this.notifySubscribers('prediction_updated', model);
        }
      });
    }
  }

  private generatePrediction(): Record<string, unknown> {
    // Generate new prediction based on model type
    const baseValue = 1.0800 + (Math.random() - 0.5) * 0.01;
    const confidence = 0.6 + Math.random() * 0.3;
    
    return {
      timestamp: new Date().toISOString(),
      value: baseValue,
      confidence: confidence,
      direction: confidence > 0.7 ? (Math.random() > 0.5 ? 'up' : 'down') : 'sideways'
    };
  }

  private analyzeMarket(): void {
    // Get market analysis from bot engine - dashboard is display only
    this.fetchMarketAnalysisFromBotEngine();
  }

  private async fetchMarketAnalysisFromBotEngine(): Promise<void> {
    try {
      // Fetch market analysis from bot engine API - dashboard is display only
      const response = await APIService.get<any>('market-analysis');
      
      // Ensure we have an array of market analysis
      const botAnalysis = Array.isArray(response) ? response : 
                         (response && Array.isArray(response.analysis)) ? response.analysis : 
                         (response && Array.isArray(response.data)) ? response.data : [];
      
      if (botAnalysis.length > 0) {
        botAnalysis.forEach((analysis: MarketAnalysis) => {
          this.marketAnalysis.set(analysis.symbol, analysis);
          this.notifySubscribers('market_analysis_updated', analysis);
        });
      }
    } catch (error) {
      console.warn('Failed to fetch market analysis from bot engine:', error);
      // Clear any existing analysis when bot engine is unavailable
      this.marketAnalysis.clear();
      // Don't notify when clearing analysis
    }
  }


  private notifySubscribers(event: string, data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis): void {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in analytics subscriber:', error);
      }
    });
  }

  private showInsightNotification(insight: AIInsight): void {
    if (insight.priority === 'high' || insight.priority === 'critical') {
      notificationService.addNotification({
        // id: `insight-${insight.id}`, // id is auto-generated
        type: insight.impact === 'negative' ? 'warning' : 'info',
        title: `AI Insight: ${insight.title}`,
        message: insight.description,
        priority: insight.priority === 'critical' ? 'critical' : 'high',
        category: 'trading'
      });
    }
  }

  // Public API methods
  public calculateMetrics(trades: Array<{ pnl: number }>): TradingMetrics {
    if (!trades || trades.length === 0) {
      return this.getDefaultMetrics();
    }

    const winningTrades = trades.filter(t => t.pnl > 0);
    const losingTrades = trades.filter(t => t.pnl < 0);
    const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    const totalWins = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
    const totalLosses = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0));

    const metrics: TradingMetrics = {
      totalTrades: trades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate: trades.length > 0 ? (winningTrades.length / trades.length) * 100 : 0,
      totalPnL: totalPnL,
      averageWin: winningTrades.length > 0 ? totalWins / winningTrades.length : 0,
      averageLoss: losingTrades.length > 0 ? totalLosses / losingTrades.length : 0,
      profitFactor: totalLosses > 0 ? totalWins / totalLosses : 0,
      sharpeRatio: this.calculateSharpeRatio(trades),
      maxDrawdown: this.calculateMaxDrawdown(trades),
      maxDrawdownPercent: this.calculateMaxDrawdownPercent(trades),
      recoveryFactor: this.calculateRecoveryFactor(trades),
      expectancy: this.calculateExpectancy(trades),
      kellyPercent: this.calculateKellyPercent(trades),
      calmarRatio: this.calculateCalmarRatio(trades),
      sortinoRatio: this.calculateSortinoRatio(trades),
      var95: this.calculateVaR(trades, 0.95),
      cvar95: this.calculateCVaR(trades, 0.95),
      volatility: this.calculateVolatility(trades),
      annualizedReturn: this.calculateAnnualizedReturn(trades)
    };

    this.metrics = metrics;
    return metrics;
  }

  private getDefaultMetrics(): TradingMetrics {
    return {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      totalPnL: 0,
      averageWin: 0,
      averageLoss: 0,
      profitFactor: 0,
      sharpeRatio: 0,
      maxDrawdown: 0,
      maxDrawdownPercent: 0,
      recoveryFactor: 0,
      expectancy: 0,
      kellyPercent: 0,
      calmarRatio: 0,
      sortinoRatio: 0,
      var95: 0,
      cvar95: 0,
      volatility: 0,
      annualizedReturn: 0
    };
  }

  private calculateSharpeRatio(trades: Array<{ pnl: number }>): number {
    if (trades.length < 2) return 0;
    const returns = trades.map(t => t.pnl);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1);
    const stdDev = Math.sqrt(variance);
    return stdDev > 0 ? avgReturn / stdDev : 0;
  }

  private calculateMaxDrawdown(trades: Array<{ pnl: number }>): number {
    let peak = 0;
    let maxDrawdown = 0;
    let runningPnL = 0;

    for (const trade of trades) {
      runningPnL += trade.pnl;
      if (runningPnL > peak) {
        peak = runningPnL;
      }
      const drawdown = peak - runningPnL;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }

    return maxDrawdown;
  }

  private calculateMaxDrawdownPercent(trades: Array<{ pnl: number }>): number {
    const maxDrawdown = this.calculateMaxDrawdown(trades);
    const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    return totalPnL > 0 ? (maxDrawdown / totalPnL) * 100 : 0;
  }

  private calculateRecoveryFactor(trades: Array<{ pnl: number }>): number {
    const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    const maxDrawdown = this.calculateMaxDrawdown(trades);
    return maxDrawdown > 0 ? totalPnL / maxDrawdown : 0;
  }

  private calculateExpectancy(trades: Array<{ pnl: number }>): number {
    if (trades.length === 0) return 0;
    const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    return totalPnL / trades.length;
  }

  private calculateKellyPercent(trades: Array<{ pnl: number }>): number {
    const winningTrades = trades.filter(t => t.pnl > 0);
    const losingTrades = trades.filter(t => t.pnl < 0);
    
    if (winningTrades.length === 0 || losingTrades.length === 0) return 0;
    
    const winRate = winningTrades.length / trades.length;
    const avgWin = winningTrades.reduce((sum, t) => sum + t.pnl, 0) / winningTrades.length;
    const avgLoss = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length);
    
    if (avgLoss === 0) return 0;
    
    const kelly = (winRate * avgWin - (1 - winRate) * avgLoss) / avgWin;
    return Math.max(0, Math.min(kelly * 100, 25)); // Cap at 25%
  }

  private calculateCalmarRatio(trades: Array<{ pnl: number }>): number {
    const annualizedReturn = this.calculateAnnualizedReturn(trades);
    const maxDrawdown = this.calculateMaxDrawdown(trades);
    return maxDrawdown > 0 ? annualizedReturn / maxDrawdown : 0;
  }

  private calculateSortinoRatio(trades: Array<{ pnl: number }>): number {
    if (trades.length < 2) return 0;
    const returns = trades.map(t => t.pnl);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const negativeReturns = returns.filter(r => r < 0);
    const downsideVariance = negativeReturns.reduce((sum, r) => sum + Math.pow(r, 2), 0) / negativeReturns.length;
    const downsideDeviation = Math.sqrt(downsideVariance);
    return downsideDeviation > 0 ? avgReturn / downsideDeviation : 0;
  }

  private calculateVaR(trades: Array<{ pnl: number }>, confidence: number): number {
    if (trades.length === 0) return 0;
    const returns = trades.map(t => t.pnl).sort((a, b) => a - b);
    const index = Math.floor((1 - confidence) * returns.length);
    return returns[index] || 0;
  }

  private calculateCVaR(trades: Array<{ pnl: number }>, confidence: number): number {
    const var95 = this.calculateVaR(trades, confidence);
    const returns = trades.map(t => t.pnl);
    const tailReturns = returns.filter(r => r <= var95);
    return tailReturns.length > 0 ? tailReturns.reduce((sum, r) => sum + r, 0) / tailReturns.length : 0;
  }

  private calculateVolatility(trades: Array<{ pnl: number }>): number {
    if (trades.length < 2) return 0;
    const returns = trades.map(t => t.pnl);
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1);
    return Math.sqrt(variance);
  }

  private calculateAnnualizedReturn(trades: Array<{ pnl: number }>): number {
    if (trades.length === 0) return 0;
    const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    // Assuming trades span 1 year for simplicity
    return totalPnL;
  }

  public getInsights(filters?: {
    type?: string;
    priority?: string;
    symbol?: string;
    limit?: number;
  }): AIInsight[] {
    let filteredInsights = [...this.insights];

    if (filters) {
      if (filters.type) {
        filteredInsights = filteredInsights.filter(i => i.type === filters.type);
      }
      if (filters.priority) {
        filteredInsights = filteredInsights.filter(i => i.priority === filters.priority);
      }
      if (filters.symbol) {
        filteredInsights = filteredInsights.filter(i => i.symbol === filters.symbol);
      }
      if (filters.limit) {
        filteredInsights = filteredInsights.slice(0, filters.limit);
      }
    }

    return filteredInsights;
  }

  public getPredictions(symbol?: string): PredictiveModel[] {
    let filteredPredictions = [...this.predictions];

    if (symbol) {
      filteredPredictions = filteredPredictions.filter(p => p.symbol === symbol);
    }

    return filteredPredictions;
  }

  public getMarketAnalysis(symbol: string): MarketAnalysis | null {
    return this.marketAnalysis.get(symbol) || null;
  }

  public getAllMarketAnalysis(): MarketAnalysis[] {
    return Array.from(this.marketAnalysis.values());
  }

  public getMetrics(): TradingMetrics | null {
    return this.metrics;
  }

  public subscribe(event: string, callback: (data: TradingMetrics | AIInsight | PredictiveModel | MarketAnalysis) => void): () => void {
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

  public destroy(): void {
    this.stopAnalysis();
    this.subscribers.clear();
  }
}

export const analyticsService = AnalyticsService.getInstance();
