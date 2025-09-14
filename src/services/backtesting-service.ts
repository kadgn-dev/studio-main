"use client"

import { APIService } from '@/lib/api';

export interface HistoricalData {
  symbol: string;
  timeframe: string;
  data: MarketDataPoint[];
  startDate: string;
  endDate: string;
  totalBars: number;
}

export interface MarketDataPoint {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  spread?: number;
  commission?: number;
}

export interface BacktestConfig {
  strategyId: string;
  strategyName: string;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  lotSize: number;
  maxPositions: number;
  riskPerTrade: number;
  slippage: number;
  commission: number;
  spread: number;
  parameters: Record<string, unknown>;
  filters?: BacktestFilters;
}

export interface BacktestFilters {
  timeOfDay?: {
    start: string;
    end: string;
  };
  daysOfWeek?: number[];
  avoidNews?: boolean;
  minVolatility?: number;
  maxVolatility?: number;
  minVolume?: number;
  maxDrawdown?: number;
}

export interface BacktestResult {
  id: string;
  config: BacktestConfig;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  startTime: string;
  endTime?: string;
  duration?: number;
  performance: BacktestPerformance;
  trades: BacktestTrade[];
  equity: EquityPoint[];
  drawdown: DrawdownPoint[];
  statistics: BacktestStatistics;
  errors?: string[];
  warnings?: string[];
}

export interface BacktestPerformance {
  totalReturn: number;
  annualizedReturn: number;
  maxDrawdown: number;
  maxDrawdownDuration: number;
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  winRate: number;
  profitFactor: number;
  averageWin: number;
  averageLoss: number;
  largestWin: number;
  largestLoss: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  consecutiveWins: number;
  consecutiveLosses: number;
  averageTradeDuration: number;
  averageBarsHeld: number;
  finalEquity: number;
  initialEquity: number;
  netProfit: number;
  grossProfit: number;
  grossLoss: number;
  commissionPaid: number;
  slippageCost: number;
  totalCosts: number;
}

export interface BacktestTrade {
  id: string;
  symbol: string;
  type: 'buy' | 'sell';
  entryTime: string;
  exitTime?: string;
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  pnl: number;
  pnlPercent: number;
  commission: number;
  slippage: number;
  duration: number;
  barsHeld: number;
  exitReason: 'target' | 'stop' | 'time' | 'signal' | 'manual';
  tags: string[];
  notes?: string;
}

export interface EquityPoint {
  timestamp: string;
  equity: number;
  balance: number;
  unrealizedPnl: number;
  realizedPnl: number;
  drawdown: number;
  drawdownPercent: number;
}

export interface DrawdownPoint {
  timestamp: string;
  peak: number;
  trough: number;
  drawdown: number;
  drawdownPercent: number;
  duration: number;
  recoveryTime?: number;
}

export interface BacktestStatistics {
  monthlyReturns: MonthlyReturn[];
  yearlyReturns: YearlyReturn[];
  rollingMetrics: RollingMetric[];
  riskMetrics: RiskMetric[];
  performanceByMonth: PerformanceByMonth[];
  performanceByDayOfWeek: PerformanceByDayOfWeek[];
  performanceByHour: PerformanceByHour[];
  volatilityMetrics: VolatilityMetric[];
  correlationMetrics: CorrelationMetric[];
}

export interface MonthlyReturn {
  month: string;
  year: number;
  return: number;
  returnPercent: number;
  trades: number;
  winRate: number;
  sharpeRatio: number;
}

export interface YearlyReturn {
  year: number;
  return: number;
  returnPercent: number;
  trades: number;
  winRate: number;
  sharpeRatio: number;
  maxDrawdown: number;
}

export interface RollingMetric {
  timestamp: string;
  period: number;
  return: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
}

export interface RiskMetric {
  metric: string;
  value: number;
  description: string;
  benchmark?: number;
  percentile?: number;
}

export interface PerformanceByMonth {
  month: number;
  monthName: string;
  avgReturn: number;
  winRate: number;
  trades: number;
  bestReturn: number;
  worstReturn: number;
}

export interface PerformanceByDayOfWeek {
  dayOfWeek: number;
  dayName: string;
  avgReturn: number;
  winRate: number;
  trades: number;
  bestReturn: number;
  worstReturn: number;
}

export interface PerformanceByHour {
  hour: number;
  avgReturn: number;
  winRate: number;
  trades: number;
  bestReturn: number;
  worstReturn: number;
}

export interface VolatilityMetric {
  period: string;
  volatility: number;
  annualizedVolatility: number;
  downsideVolatility: number;
  upsideVolatility: number;
}

export interface CorrelationMetric {
  symbol: string;
  correlation: number;
  significance: number;
  description: string;
}

export interface MonteCarloConfig {
  backtestId: string;
  iterations: number;
  confidenceLevel: number;
  seed?: number;
  parameters: {
    randomizeReturns?: boolean;
    randomizeTrades?: boolean;
    randomizeTiming?: boolean;
    preserveCorrelation?: boolean;
  };
}

export interface MonteCarloResult {
  id: string;
  backtestId: string;
  config: MonteCarloConfig;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  startTime: string;
  endTime?: string;
  results: MonteCarloIteration[];
  statistics: MonteCarloStatistics;
  percentiles: MonteCarloPercentiles;
  riskMetrics: MonteCarloRiskMetrics;
}

export interface MonteCarloIteration {
  iteration: number;
  finalReturn: number;
  maxDrawdown: number;
  sharpeRatio: number;
  winRate: number;
  totalTrades: number;
  finalEquity: number;
  equity: EquityPoint[];
}

export interface MonteCarloStatistics {
  meanReturn: number;
  medianReturn: number;
  stdReturn: number;
  meanMaxDrawdown: number;
  medianMaxDrawdown: number;
  stdMaxDrawdown: number;
  meanSharpeRatio: number;
  medianSharpeRatio: number;
  stdSharpeRatio: number;
  meanWinRate: number;
  medianWinRate: number;
  stdWinRate: number;
  successRate: number;
  failureRate: number;
}

export interface MonteCarloPercentiles {
  return: {
    p5: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
    p95: number;
  };
  maxDrawdown: {
    p5: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
    p95: number;
  };
  sharpeRatio: {
    p5: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
    p95: number;
  };
}

export interface MonteCarloRiskMetrics {
  var95: number;
  var99: number;
  cvar95: number;
  cvar99: number;
  expectedShortfall: number;
  tailRisk: number;
  extremeLossProbability: number;
  ruinProbability: number;
}

export interface WalkForwardConfig {
  strategyId: string;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  inSamplePeriod: number;
  outOfSamplePeriod: number;
  stepSize: number;
  optimizationMethod: 'grid' | 'genetic' | 'bayesian' | 'random';
  optimizationMetric: 'sharpe' | 'sortino' | 'calmar' | 'profit_factor' | 'return';
  parameterRanges: Record<string, { min: number; max: number; step?: number }>;
  constraints?: Record<string, unknown>;
}

export interface WalkForwardResult {
  id: string;
  config: WalkForwardConfig;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  startTime: string;
  endTime?: string;
  periods: WalkForwardPeriod[];
  summary: WalkForwardSummary;
  optimizationResults: OptimizationResult[];
}

export interface WalkForwardPeriod {
  period: number;
  inSampleStart: string;
  inSampleEnd: string;
  outOfSampleStart: string;
  outOfSampleEnd: string;
  optimizedParameters: Record<string, unknown>;
  inSamplePerformance: BacktestPerformance;
  outOfSamplePerformance: BacktestPerformance;
  optimizationScore: number;
  stability: number;
}

export interface WalkForwardSummary {
  totalPeriods: number;
  averageInSampleReturn: number;
  averageOutOfSampleReturn: number;
  averageOptimizationScore: number;
  averageStability: number;
  parameterStability: Record<string, number>;
  performanceDecay: number;
  overfittingRisk: number;
  robustnessScore: number;
}

export interface OptimizationResult {
  parameters: Record<string, unknown>;
  score: number;
  performance: BacktestPerformance;
  stability: number;
  rank: number;
}

class BacktestingService {
  private backtests: Map<string, BacktestResult> = new Map();
  private monteCarloResults: Map<string, MonteCarloResult> = new Map();
  private walkForwardResults: Map<string, WalkForwardResult> = new Map();
  private subscribers: Map<string, ((data: BacktestResult | MonteCarloResult | WalkForwardResult) => void)[]> = new Map();

  constructor() {
    this.initializeService();
  }

  private initializeService(): void {
    // Initialize service with default data
    this.loadStoredResults();
    this.startMonitoring();
  }

  private loadStoredResults(): void {
    // Load stored results from localStorage
    try {
      const storedBacktests = localStorage.getItem('backtest_results');
      if (storedBacktests) {
        const backtests = JSON.parse(storedBacktests);
        backtests.forEach((result: BacktestResult) => {
          this.backtests.set(result.id, result);
        });
      }

      const storedMonteCarlo = localStorage.getItem('monte_carlo_results');
      if (storedMonteCarlo) {
        const results = JSON.parse(storedMonteCarlo);
        results.forEach((result: MonteCarloResult) => {
          this.monteCarloResults.set(result.id, result);
        });
      }

      const storedWalkForward = localStorage.getItem('walk_forward_results');
      if (storedWalkForward) {
        const results = JSON.parse(storedWalkForward);
        results.forEach((result: WalkForwardResult) => {
          this.walkForwardResults.set(result.id, result);
        });
      }
    } catch {
      console.warn('Failed to load stored backtesting results:', error);
    }
  }

  private startMonitoring(): void {
    // Monitor running backtests and update progress
    setInterval(() => {
      this.updateRunningBacktests();
    }, 1000);
  }

  private async updateRunningBacktests(): Promise<void> {
    const runningBacktests = Array.from(this.backtests.values()).filter(
      bt => bt.status === 'running'
    );

    for (const backtest of runningBacktests) {
      try {
        // Check status with bot engine
        const status = await APIService.get<{
          status: string;
          progress: number;
          result?: BacktestResult;
        }>(`backtesting/${backtest.id}/status`);

        if (status.status === 'completed' && status.result) {
          backtest.status = 'completed';
          backtest.progress = 100;
          backtest.endTime = new Date().toISOString();
          backtest.duration = new Date(backtest.endTime).getTime() - new Date(backtest.startTime).getTime();
          Object.assign(backtest, status.result);
          this.notifySubscribers('backtest_completed', backtest);
        } else if (status.status === 'failed') {
          backtest.status = 'failed';
          backtest.endTime = new Date().toISOString();
          this.notifySubscribers('backtest_failed', backtest);
        } else {
          backtest.progress = status.progress;
          this.notifySubscribers('backtest_progress', backtest);
        }
      } catch {
        console.warn(`Failed to update backtest ${backtest.id}:`, error);
      }
    }

    this.saveResults();
  }

  private saveResults(): void {
    try {
      localStorage.setItem('backtest_results', JSON.stringify(Array.from(this.backtests.values())));
      localStorage.setItem('monte_carlo_results', JSON.stringify(Array.from(this.monteCarloResults.values())));
      localStorage.setItem('walk_forward_results', JSON.stringify(Array.from(this.walkForwardResults.values())));
    } catch {
      console.warn('Failed to save backtesting results:', error);
    }
  }

  private notifySubscribers(event: string, data: BacktestResult | MonteCarloResult | WalkForwardResult): void {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => callback(data));
  }

  // Public API methods
  public async getAvailableSymbols(): Promise<Array<{ value: string; label: string; type: string }>> {
    try {
      // Get available symbols from bot engine - dashboard is display only
      const symbols = await APIService.get<Array<{ value: string; label: string; type: string }>>('symbols');
      return symbols;
    } catch {
      console.warn('Failed to fetch symbols from bot engine:', error);
      // Fallback to hardcoded symbols
      return [
        { value: 'EURUSD', label: 'EUR/USD', type: 'forex' },
        { value: 'GBPUSD', label: 'GBP/USD', type: 'forex' },
        { value: 'USDJPY', label: 'USD/JPY', type: 'forex' },
        { value: 'USDCHF', label: 'USD/CHF', type: 'forex' },
        { value: 'AUDUSD', label: 'AUD/USD', type: 'forex' },
        { value: 'USDCAD', label: 'USD/CAD', type: 'forex' },
        { value: 'NZDUSD', label: 'NZD/USD', type: 'forex' },
        { value: 'EURGBP', label: 'EUR/GBP', type: 'forex' },
        { value: 'EURJPY', label: 'EUR/JPY', type: 'forex' },
        { value: 'GBPJPY', label: 'GBP/JPY', type: 'forex' },
        { value: 'AUDJPY', label: 'AUD/JPY', type: 'forex' },
        { value: 'CADJPY', label: 'CAD/JPY', type: 'forex' },
        { value: 'CHFJPY', label: 'CHF/JPY', type: 'forex' },
        { value: 'NZDJPY', label: 'NZD/JPY', type: 'forex' },
        { value: 'EURAUD', label: 'EUR/AUD', type: 'forex' },
        { value: 'EURCAD', label: 'EUR/CAD', type: 'forex' },
        { value: 'EURNZD', label: 'EUR/NZD', type: 'forex' },
        { value: 'GBPAUD', label: 'GBP/AUD', type: 'forex' },
        { value: 'GBPCAD', label: 'GBP/CAD', type: 'forex' },
        { value: 'GBPNZD', label: 'GBP/NZD', type: 'forex' },
        { value: 'AUDCAD', label: 'AUD/CAD', type: 'forex' },
        { value: 'AUDNZD', label: 'AUD/NZD', type: 'forex' },
        { value: 'CADCHF', label: 'CAD/CHF', type: 'forex' },
        { value: 'NZDCHF', label: 'NZD/CHF', type: 'forex' },
        { value: 'AUDCHF', label: 'AUD/CHF', type: 'forex' },
        { value: 'EURCHF', label: 'EUR/CHF', type: 'forex' }
      ];
    }
  }

  public async getHistoricalData(symbol: string, timeframe: string, startDate: string, endDate: string): Promise<HistoricalData> {
    try {
      // Get historical data from bot engine - dashboard is display only
      const data = await APIService.get<HistoricalData>(`backtesting/historical-data/${symbol}/${timeframe}`, {
        // Query parameters are handled in the URL
      });
      return data;
    } catch {
      console.warn('Failed to fetch historical data from bot engine:', error);
      // Fallback to mock data if bot engine is unavailable
      return this.generateMockHistoricalData(symbol, timeframe, startDate, endDate);
    }
  }

  public async runBacktest(config: BacktestConfig): Promise<BacktestResult> {
    try {
      // Send backtest request to bot engine - dashboard is display only
      const result = await APIService.post<BacktestResult>('backtesting/run', config);
      
      this.backtests.set(result.id, result);
      this.notifySubscribers('backtest_started', result);
      this.saveResults();
      
      return result;
    } catch {
      console.warn('Failed to run backtest via bot engine:', error);
      // Fallback to mock backtest if bot engine is unavailable
      return this.generateMockBacktestResult(config);
    }
  }

  public async getBacktestResult(id: string): Promise<BacktestResult | null> {
    try {
      // Get backtest result from bot engine - dashboard is display only
      const result = await APIService.get<BacktestResult>(`backtesting/${id}`);
      this.backtests.set(id, result);
      return result;
    } catch {
      console.warn('Failed to fetch backtest result from bot engine:', error);
      // Fallback to stored result
      return this.backtests.get(id) || null;
    }
  }

  public async getBacktestResults(): Promise<BacktestResult[]> {
    try {
      // Get all backtest results from bot engine - dashboard is display only
      const results = await APIService.get<BacktestResult[]>('backtesting/all');
      
      results.forEach(result => {
        this.backtests.set(result.id, result);
      });
      
      return results;
    } catch {
      console.warn('Failed to fetch backtest results from bot engine:', error);
      // Fallback to stored results
      return Array.from(this.backtests.values());
    }
  }

  public async cancelBacktest(id: string): Promise<boolean> {
    try {
      // Cancel backtest via bot engine - dashboard is display only
      await APIService.post(`backtesting/${id}/cancel`, {});
      
      const backtest = this.backtests.get(id);
      if (backtest) {
        backtest.status = 'cancelled';
        backtest.endTime = new Date().toISOString();
        this.notifySubscribers('backtest_cancelled', backtest);
        this.saveResults();
      }
      
      return true;
    } catch {
      console.warn('Failed to cancel backtest via bot engine:', error);
      return false;
    }
  }

  public async runMonteCarlo(config: MonteCarloConfig): Promise<MonteCarloResult> {
    try {
      // Send Monte Carlo request to bot engine - dashboard is display only
      const result = await APIService.post<MonteCarloResult>('backtesting/monte-carlo', config);
      
      this.monteCarloResults.set(result.id, result);
      this.notifySubscribers('monte_carlo_started', result);
      this.saveResults();
      
      return result;
    } catch {
      console.warn('Failed to run Monte Carlo via bot engine:', error);
      // Fallback to mock Monte Carlo if bot engine is unavailable
      return this.generateMockMonteCarloResult(config);
    }
  }

  public async getMonteCarloResult(id: string): Promise<MonteCarloResult | null> {
    try {
      // Get Monte Carlo result from bot engine - dashboard is display only
      const result = await APIService.get<MonteCarloResult>(`backtesting/monte-carlo/${id}`);
      this.monteCarloResults.set(id, result);
      return result;
    } catch {
      console.warn('Failed to fetch Monte Carlo result from bot engine:', error);
      // Fallback to stored result
      return this.monteCarloResults.get(id) || null;
    }
  }

  public async runWalkForward(config: WalkForwardConfig): Promise<WalkForwardResult> {
    try {
      // Send walk-forward request to bot engine - dashboard is display only
      const result = await APIService.post<WalkForwardResult>('backtesting/walk-forward', config);
      
      this.walkForwardResults.set(result.id, result);
      this.notifySubscribers('walk_forward_started', result);
      this.saveResults();
      
      return result;
    } catch {
      console.warn('Failed to run walk-forward via bot engine:', error);
      // Fallback to mock walk-forward if bot engine is unavailable
      return this.generateMockWalkForwardResult(config);
    }
  }

  public async getWalkForwardResult(id: string): Promise<WalkForwardResult | null> {
    try {
      // Get walk-forward result from bot engine - dashboard is display only
      const result = await APIService.get<WalkForwardResult>(`backtesting/walk-forward/${id}`);
      this.walkForwardResults.set(id, result);
      return result;
    } catch {
      console.warn('Failed to fetch walk-forward result from bot engine:', error);
      // Fallback to stored result
      return this.walkForwardResults.get(id) || null;
    }
  }

  public async compareBacktests(backtestIds: string[]): Promise<{
    backtests: BacktestResult[];
    comparison: {
      metrics: Record<string, number[]>;
      rankings: Record<string, number>;
      summary: string;
    };
  }> {
    try {
      // Compare backtests via bot engine - dashboard is display only
      const result = await APIService.post<{
        backtests: BacktestResult[];
        comparison: {
          metrics: Record<string, number[]>;
          rankings: Record<string, number>;
          summary: string;
        };
      }>('backtesting/compare', { backtestIds });
      
      return result;
    } catch {
      console.warn('Failed to compare backtests via bot engine:', error);
      // Fallback to local comparison
      return this.performLocalComparison(backtestIds);
    }
  }

  public async optimizeParameters(config: {
    strategyId: string;
    symbol: string;
    timeframe: string;
    startDate: string;
    endDate: string;
    parameterRanges: Record<string, { min: number; max: number; step?: number }>;
    optimizationMethod: 'grid' | 'genetic' | 'bayesian' | 'random';
    optimizationMetric: 'sharpe' | 'sortino' | 'calmar' | 'profit_factor' | 'return';
    maxIterations?: number;
  }): Promise<{
    id: string;
    status: string;
    progress: number;
    bestParameters: Record<string, unknown>;
    bestScore: number;
    optimizationHistory: OptimizationResult[];
  }> {
    try {
      // Optimize parameters via bot engine - dashboard is display only
      const result = await APIService.post<{
        id: string;
        status: string;
        progress: number;
        bestParameters: Record<string, unknown>;
        bestScore: number;
        optimizationHistory: OptimizationResult[];
      }>('backtesting/optimize', config);
      
      return result;
    } catch {
      console.warn('Failed to optimize parameters via bot engine:', error);
      // Fallback to mock optimization
      return this.generateMockOptimizationResult(config);
    }
  }

  // Event subscription
  public subscribe(event: string, callback: (data: BacktestResult | MonteCarloResult | WalkForwardResult) => void): () => void {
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

  // REMOVED: Mock historical data generator - MT5 is the single source of truth
  // All historical data must come from MT5 through the bot engine

  // REMOVED: Mock backtest result generator - all backtests must use real data
  // Backtests should only be performed with actual historical data from MT5

  // REMOVED: Mock Monte Carlo result generator - all simulations must use real data

  // REMOVED: Mock Walk Forward result generator - all walk forward tests must use real data
  // REMOVED: Mock performance generator - all performance data must come from real backtests
  // REMOVED: Mock statistics generator - all statistics must be calculated from real data

  private performLocalComparison(backtestIds: string[]): {
    backtests: BacktestResult[];
    comparison: {
      metrics: Record<string, number[]>;
      rankings: Record<string, number>;
      summary: string;
    };
  } {
    const backtests = backtestIds.map(id => this.backtests.get(id)).filter(Boolean) as BacktestResult[];
    
    const metrics = {
      totalReturn: backtests.map(bt => bt.performance.totalReturn),
      sharpeRatio: backtests.map(bt => bt.performance.sharpeRatio),
      maxDrawdown: backtests.map(bt => bt.performance.maxDrawdown),
      winRate: backtests.map(bt => bt.performance.winRate),
      profitFactor: backtests.map(bt => bt.performance.profitFactor)
    };
    
    const rankings: Record<string, number> = {};
    backtests.forEach((bt, index) => {
      rankings[bt.id] = index + 1;
    });
    
    return {
      backtests,
      comparison: {
        metrics,
        rankings,
        summary: `Compared ${backtests.length} backtests across ${Object.keys(metrics).length} metrics`
      }
    };
  }

  // REMOVED: Mock optimization result generator - all optimizations must use real data
}

export const backtestingService = new BacktestingService();
