"use client"

import { APIService } from '@/lib/api';

export interface SimulationConfig {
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
  simulationType: 'backtest' | 'realtime' | 'monte_carlo';
  iterations?: number;
  confidenceLevel?: number;
}

export interface SimulationResult {
  id: string;
  config: SimulationConfig;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  startTime: string;
  endTime?: string;
  duration?: number;
  performance: SimulationPerformance;
  trades: SimulationTrade[];
  equity: EquityPoint[];
  drawdown: DrawdownPoint[];
  statistics: SimulationStatistics;
  errors?: string[];
  warnings?: string[];
}

export interface SimulationPerformance {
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

export interface SimulationTrade {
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

export interface SimulationStatistics {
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

class SimulationService {
  private simulations: Map<string, SimulationResult> = new Map();
  private subscribers: Map<string, ((data: SimulationResult) => void)[]> = new Map();

  constructor() {
    this.initializeService();
  }

  private initializeService(): void {
    this.loadStoredResults();
    this.startMonitoring();
  }

  private loadStoredResults(): void {
    try {
      const storedSimulations = localStorage.getItem('simulation_results');
      if (storedSimulations) {
        const simulations = JSON.parse(storedSimulations);
        simulations.forEach((result: SimulationResult) => {
          this.simulations.set(result.id, result);
        });
      }
    } catch (error) {
      console.warn('Failed to load stored simulation results:', error);
    }
  }

  private startMonitoring(): void {
    setInterval(() => {
        void this.updateRunningSimulations();
    }, 1000);
  }

  private async updateRunningSimulations(): Promise<void> {
    const runningSimulations = Array.from(this.simulations.values()).filter(
      sim => sim.status === 'running'
    );

    for (const simulation of runningSimulations) {
      try {
        const status = await APIService.get<{
          status: string;
          progress: number;
          result?: SimulationResult;
        }>(`simulation/${simulation.id}/status`);

        if (status.status === 'completed' && status.result) {
          simulation.status = 'completed';
          simulation.progress = 100;
          simulation.endTime = new Date().toISOString();
          simulation.duration = new Date(simulation.endTime).getTime() - new Date(simulation.startTime).getTime();
          Object.assign(simulation, status.result);
          this.notifySubscribers('simulation_completed', simulation);
        } else if (status.status === 'failed') {
          simulation.status = 'failed';
          simulation.endTime = new Date().toISOString();
          this.notifySubscribers('simulation_failed', simulation);
        } else {
          simulation.progress = status.progress;
          this.notifySubscribers('simulation_progress', simulation);
        }
      } catch (error) {
        console.warn(`Failed to update simulation ${simulation.id}:`, error);
      }
    }

    this.saveResults();
  }

  private saveResults(): void {
    try {
      localStorage.setItem('simulation_results', JSON.stringify(Array.from(this.simulations.values())));
    } catch (error) {
      console.warn('Failed to save simulation results:', error);
    }
  }

  private notifySubscribers(event: string, data: SimulationResult): void {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => callback(data));
  }

  public async runSimulation(config: SimulationConfig): Promise<SimulationResult> {
    try {
      const result = await APIService.post<SimulationResult>('simulation/start', config);
      
      this.simulations.set(result.id, result);
      this.notifySubscribers('simulation_started', result);
      this.saveResults();
      
      return result;
    } catch (error) {
      console.warn('Failed to run simulation via bot engine:', error);
      return this.generateMockSimulationResult(config);
    }
  }

  public async getSimulationResult(id: string): Promise<SimulationResult | null> {
    try {
      const result = await APIService.get<SimulationResult>(`simulation/${id}`);
      this.simulations.set(id, result);
      return result;
    } catch (error) {
      console.warn('Failed to fetch simulation result from bot engine:', error);
      return this.simulations.get(id) || null;
    }
  }

  public async getSimulationResults(): Promise<SimulationResult[]> {
    try {
      const results = await APIService.get<SimulationResult[]>('simulation/all');
      
      results.forEach(result => {
        this.simulations.set(result.id, result);
      });
      
      return results;
    } catch (error) {
      console.warn('Failed to fetch simulation results from bot engine:', error);
      return Array.from(this.simulations.values());
    }
  }

  public async cancelSimulation(id: string): Promise<boolean> {
    try {
      await APIService.post(`simulation/${id}/cancel`, {});
      
      const simulation = this.simulations.get(id);
      if (simulation) {
        simulation.status = 'cancelled';
        simulation.endTime = new Date().toISOString();
        this.notifySubscribers('simulation_cancelled', simulation);
        this.saveResults();
      }
      
      return true;
    } catch (error) {
      console.warn('Failed to cancel simulation via bot engine:', error);
      return false;
    }
  }

  public subscribe(event: string, callback: (data: SimulationResult) => void): () => void {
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

  // REMOVED: Mock data generation - all simulations must use real data from bot engine
  private generateMockSimulationResult(_config: SimulationConfig): SimulationResult {
    throw new Error('Mock simulation data generation is disabled. Use real data from bot engine.');
  }

  // REMOVED: Mock statistics generation - use real data from bot engine
  private generateMockStatistics(): SimulationStatistics {
    throw new Error('Mock statistics generation is disabled. Use real data from bot engine.');
  }
}

export const simulationService = new SimulationService();
