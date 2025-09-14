"use client"

import { APIService } from '@/lib/api';

export interface OHLCVData {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicator {
  id: string;
  name: string;
  type: 'overlay' | 'oscillator' | 'volume' | 'trend';
  category: string;
  description: string;
  parameters: IndicatorParameter[];
  defaultValues: Record<string, number>;
  calculation: (data: OHLCVData[], params: Record<string, number>) => IndicatorResult[];
}

export interface IndicatorParameter {
  name: string;
  type: 'number' | 'color' | 'select';
  label: string;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  default: unknown;
}

export interface IndicatorResult {
  timestamp: string;
  value: number | number[];
  color?: string;
  style?: 'line' | 'histogram' | 'dots' | 'area';
}

export interface ChartPattern {
  id: string;
  name: string;
  type: 'reversal' | 'continuation' | 'neutral';
  description: string;
  confidence: number;
  startTime: string;
  endTime: string;
  points: ChartPoint[];
}

export interface ChartPoint {
  timestamp: string;
  price: number;
  type: 'high' | 'low' | 'support' | 'resistance' | 'pivot';
}

export interface DrawingTool {
  id: string;
  name: string;
  type: 'line' | 'trendline' | 'fibonacci' | 'rectangle' | 'ellipse' | 'text';
  points: ChartPoint[];
  style: DrawingStyle;
  visible: boolean;
}

export interface DrawingStyle {
  color: string;
  width: number;
  style: 'solid' | 'dashed' | 'dotted';
  opacity: number;
}

export interface ChartConfiguration {
  symbol: string;
  timeframe: string;
  indicators: ChartIndicator[];
  drawings: DrawingTool[];
  layout: ChartLayout;
  theme: 'light' | 'dark';
  autoRefresh: boolean;
  updateInterval: number;
}

export interface ChartIndicator {
  id: string;
  indicatorId: string;
  parameters: Record<string, unknown>;
  visible: boolean;
  color: string;
  style: 'line' | 'histogram' | 'dots' | 'area';
  opacity: number;
}

export interface ChartLayout {
  type: 'single' | 'dual' | 'quad';
  mainChart: {
    height: number;
    indicators: string[];
  };
  subCharts: {
    height: number;
    indicators: string[];
  }[];
}

export interface ChartData {
  symbol: string;
  timeframe: string;
  data: OHLCVData[];
  indicators: Record<string, IndicatorResult[]>;
  patterns: ChartPattern[];
  drawings: DrawingTool[];
  lastUpdate: string;
}

class ChartingService {
  private chartData: Map<string, ChartData> = new Map();
  private indicators: Map<string, TechnicalIndicator> = new Map();
  private subscribers: Map<string, ((data: ChartData | TechnicalIndicator | ChartIndicator) => void)[]> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;
  private config: ChartConfiguration = {
    symbol: 'Volatility 75 Index',
    timeframe: '1H',
    indicators: [],
    drawings: [],
    layout: {
      type: 'single',
      mainChart: { height: 70, indicators: [] },
      subCharts: []
    },
    theme: 'dark',
    autoRefresh: true,
    updateInterval: 1000
  };

  constructor() {
    this.initializeIndicators();
    this.startDataUpdates();
  }

  private initializeIndicators(): void {
    // Moving Averages
    this.registerIndicator({
      id: 'sma',
      name: 'Simple Moving Average',
      type: 'overlay',
      category: 'Trend',
      description: 'Simple moving average over specified period',
      parameters: [
        { name: 'period', type: 'number', label: 'Period', min: 1, max: 200, step: 1, default: 20 },
        { name: 'color', type: 'color', label: 'Color', default: '#2196F3' }
      ],
      defaultValues: { period: 20 },
      calculation: this.calculateSMA
    });

    this.registerIndicator({
      id: 'ema',
      name: 'Exponential Moving Average',
      type: 'overlay',
      category: 'Trend',
      description: 'Exponential moving average with faster response',
      parameters: [
        { name: 'period', type: 'number', label: 'Period', min: 1, max: 200, step: 1, default: 20 },
        { name: 'color', type: 'color', label: 'Color', default: '#FF9800' }
      ],
      defaultValues: { period: 20 },
      calculation: this.calculateEMA
    });

    // Oscillators
    this.registerIndicator({
      id: 'rsi',
      name: 'Relative Strength Index',
      type: 'oscillator',
      category: 'Momentum',
      description: 'Momentum oscillator measuring speed and change of price movements',
      parameters: [
        { name: 'period', type: 'number', label: 'Period', min: 2, max: 100, step: 1, default: 14 },
        { name: 'overbought', type: 'number', label: 'Overbought', min: 50, max: 100, step: 1, default: 70 },
        { name: 'oversold', type: 'number', label: 'Oversold', min: 0, max: 50, step: 1, default: 30 },
        { name: 'color', type: 'color', label: 'Color', default: '#9C27B0' }
      ],
      defaultValues: { period: 14, overbought: 70, oversold: 30 },
      calculation: this.calculateRSI
    });

    this.registerIndicator({
      id: 'macd',
      name: 'MACD',
      type: 'oscillator',
      category: 'Momentum',
      description: 'Moving Average Convergence Divergence',
      parameters: [
        { name: 'fastPeriod', type: 'number', label: 'Fast Period', min: 1, max: 50, step: 1, default: 12 },
        { name: 'slowPeriod', type: 'number', label: 'Slow Period', min: 1, max: 100, step: 1, default: 26 },
        { name: 'signalPeriod', type: 'number', label: 'Signal Period', min: 1, max: 50, step: 1, default: 9 },
        { name: 'color', type: 'color', label: 'Color', default: '#2196F3' }
      ],
      defaultValues: { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 },
      calculation: this.calculateMACD
    });

    // Volume Indicators
    this.registerIndicator({
      id: 'volume',
      name: 'Volume',
      type: 'volume',
      category: 'Volume',
      description: 'Trading volume bars',
      parameters: [
        { name: 'color', type: 'color', label: 'Color', default: '#4CAF50' }
      ],
      defaultValues: {},
      calculation: this.calculateVolume
    });

    this.registerIndicator({
      id: 'obv',
      name: 'On Balance Volume',
      type: 'oscillator',
      category: 'Volume',
      description: 'Volume-based momentum indicator',
      parameters: [
        { name: 'color', type: 'color', label: 'Color', default: '#FF5722' }
      ],
      defaultValues: {},
      calculation: this.calculateOBV
    });

    // Bollinger Bands
    this.registerIndicator({
      id: 'bollinger',
      name: 'Bollinger Bands',
      type: 'overlay',
      category: 'Volatility',
      description: 'Price channels based on standard deviation',
      parameters: [
        { name: 'period', type: 'number', label: 'Period', min: 1, max: 100, step: 1, default: 20 },
        { name: 'stdDev', type: 'number', label: 'Standard Deviation', min: 0.1, max: 5, step: 0.1, default: 2 },
        { name: 'color', type: 'color', label: 'Color', default: '#607D8B' }
      ],
      defaultValues: { period: 20, stdDev: 2 },
      calculation: this.calculateBollingerBands
    });

    // Stochastic
    this.registerIndicator({
      id: 'stochastic',
      name: 'Stochastic Oscillator',
      type: 'oscillator',
      category: 'Momentum',
      description: 'Momentum indicator comparing closing price to price range',
      parameters: [
        { name: 'kPeriod', type: 'number', label: 'K Period', min: 1, max: 50, step: 1, default: 14 },
        { name: 'dPeriod', type: 'number', label: 'D Period', min: 1, max: 50, step: 1, default: 3 },
        { name: 'smoothK', type: 'number', label: 'Smooth K', min: 1, max: 20, step: 1, default: 3 },
        { name: 'color', type: 'color', label: 'Color', default: '#E91E63' }
      ],
      defaultValues: { kPeriod: 14, dPeriod: 3, smoothK: 3 },
      calculation: this.calculateStochastic
    });
  }

  private registerIndicator(indicator: TechnicalIndicator): void {
    this.indicators.set(indicator.id, indicator);
  }

  private startDataUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    if (this.config.autoRefresh) {
      this.updateInterval = setInterval(() => {
        this.updateChartData();
      }, this.config.updateInterval);
    }
  }

  private async updateChartData(): Promise<void> {
    try {
      // Get chart data from bot engine - dashboard is display only
      const data = await APIService.get<OHLCVData[]>(`charting/data/${this.config.symbol}/${this.config.timeframe}`);
      
      if (data && data.length > 0) {
        const chartData: ChartData = {
          symbol: this.config.symbol,
          timeframe: this.config.timeframe,
          data,
          indicators: {},
          patterns: [],
          drawings: this.config.drawings,
          lastUpdate: new Date().toISOString()
        };

        // Calculate indicators
        for (const indicator of this.config.indicators) {
          if (indicator.visible) {
            const indicatorDef = this.indicators.get(indicator.indicatorId);
            if (indicatorDef) {
              chartData.indicators[indicator.id] = indicatorDef.calculation(data, indicator.parameters);
            }
          }
        }

        // Detect patterns
        chartData.patterns = this.detectPatterns(data);

        this.chartData.set(`${this.config.symbol}_${this.config.timeframe}`, chartData);
        this.notifySubscribers('chart_data_update', chartData);
      }
    } catch (error) {
      console.warn('Failed to fetch chart data from bot engine:', error);
      // NO FALLBACK TO MOCK DATA - MT5 is the single source of truth
      console.error('MT5 data source unavailable. Waiting for next update cycle.');
    }
  }

  // REMOVED: Mock chart data generator - MT5 is the single source of truth
  // All chart data must come from MT5 through the bot engine

  private getTimeframeInterval(timeframe: string): number {
    const intervals: Record<string, number> = {
      '1M': 60 * 1000,
      '5M': 5 * 60 * 1000,
      '15M': 15 * 60 * 1000,
      '30M': 30 * 60 * 1000,
      '1H': 60 * 60 * 1000,
      '4H': 4 * 60 * 60 * 1000,
      '1D': 24 * 60 * 60 * 1000,
      '1W': 7 * 24 * 60 * 60 * 1000
    };
    return intervals[timeframe] || intervals['1H'];
  }

  // Technical Indicator Calculations
  private calculateSMA(data: OHLCVData[], params: Record<string, number>): IndicatorResult[] {
    const period = params.period || 20;
    const results: IndicatorResult[] = [];

    for (let i = period - 1; i < data.length; i++) {
      const sum = data.slice(i - period + 1, i + 1).reduce((acc, candle) => acc + candle.close, 0);
      const sma = sum / period;
      
      results.push({
        timestamp: data[i].timestamp,
        value: sma
      });
    }

    return results;
  }

  private calculateEMA(data: OHLCVData[], params: Record<string, number>): IndicatorResult[] {
    const period = params.period || 20;
    const multiplier = 2 / (period + 1);
    const results: IndicatorResult[] = [];

    if (data.length === 0) return results;

    let ema = data[0].close;
    results.push({
      timestamp: data[0].timestamp,
      value: ema
    });

    for (let i = 1; i < data.length; i++) {
      ema = (data[i].close * multiplier) + (ema * (1 - multiplier));
      results.push({
        timestamp: data[i].timestamp,
        value: ema
      });
    }

    return results;
  }

  private calculateRSI(data: OHLCVData[], params: Record<string, number>): IndicatorResult[] {
    const period = params.period || 14;
    const results: IndicatorResult[] = [];

    if (data.length < period + 1) return results;

    const gains: number[] = [];
    const losses: number[] = [];

    for (let i = 1; i < data.length; i++) {
      const change = data[i].close - data[i - 1].close;
      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
    }

    for (let i = period - 1; i < gains.length; i++) {
      const avgGain = gains.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
      const avgLoss = losses.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
      
      const rs = avgGain / (avgLoss || 0.0001);
      const rsi = 100 - (100 / (1 + rs));
      
      results.push({
        timestamp: data[i + 1].timestamp,
        value: rsi
      });
    }

    return results;
  }

  private calculateMACD(data: OHLCVData[], params: Record<string, number>): IndicatorResult[] {
    const fastPeriod = params.fastPeriod || 12;
    const slowPeriod = params.slowPeriod || 26;
    const signalPeriod = params.signalPeriod || 9;

    const fastEMA = this.calculateEMA(data, { period: fastPeriod });
    const slowEMA = this.calculateEMA(data, { period: slowPeriod });

    const macdLine: IndicatorResult[] = [];
    const histogram: IndicatorResult[] = [];

    for (let i = 0; i < fastEMA.length; i++) {
      const macd = (fastEMA[i].value as number) - (slowEMA[i].value as number);
      macdLine.push({
        timestamp: fastEMA[i].timestamp,
        value: macd
      });
    }

    // Calculate signal line (EMA of MACD)
    const signalEMA = this.calculateEMA(
      macdLine.map(m => ({ timestamp: m.timestamp, open: 0, high: 0, low: 0, close: m.value as number, volume: 0 })),
      { period: signalPeriod }
    );

    for (let i = 0; i < macdLine.length; i++) {
      const macd = macdLine[i].value as number;
      const signal = signalEMA[i]?.value || 0;
      const hist = macd - (signal as number);

      histogram.push({
        timestamp: macdLine[i].timestamp,
        value: hist
      });
    }

    return histogram; // Return histogram for MACD
  }

  private calculateVolume(data: OHLCVData[]): IndicatorResult[] {
    return data.map(candle => ({
      timestamp: candle.timestamp,
      value: candle.volume
    }));
  }

  private calculateOBV(data: OHLCVData[]): IndicatorResult[] {
    const results: IndicatorResult[] = [];
    let obv = 0;

    for (let i = 0; i < data.length; i++) {
      if (i === 0) {
        obv = data[i].volume;
      } else {
        if (data[i].close > data[i - 1].close) {
          obv += data[i].volume;
        } else if (data[i].close < data[i - 1].close) {
          obv -= data[i].volume;
        }
      }

      results.push({
        timestamp: data[i].timestamp,
        value: obv
      });
    }

    return results;
  }

  private calculateBollingerBands(data: OHLCVData[], params: Record<string, number>): IndicatorResult[] {
    const period = params.period || 20;
    const stdDev = params.stdDev || 2;
    const results: IndicatorResult[] = [];

    for (let i = period - 1; i < data.length; i++) {
      const slice = data.slice(i - period + 1, i + 1);
      const sma = slice.reduce((acc, candle) => acc + candle.close, 0) / period;
      
      const variance = slice.reduce((acc, candle) => acc + Math.pow(candle.close - sma, 2), 0) / period;
      const standardDeviation = Math.sqrt(variance);
      
      const upperBand = sma + (stdDev * standardDeviation);
      const lowerBand = sma - (stdDev * standardDeviation);
      
      results.push({
        timestamp: data[i].timestamp,
        value: [upperBand, sma, lowerBand]
      });
    }

    return results;
  }

  private calculateStochastic(data: OHLCVData[], params: Record<string, number>): IndicatorResult[] {
    const kPeriod = params.kPeriod || 14;
    const results: IndicatorResult[] = [];

    for (let i = kPeriod - 1; i < data.length; i++) {
      const slice = data.slice(i - kPeriod + 1, i + 1);
      const highest = Math.max(...slice.map(candle => candle.high));
      const lowest = Math.min(...slice.map(candle => candle.low));
      const currentClose = data[i].close;
      
      const k = ((currentClose - lowest) / (highest - lowest)) * 100;
      
      results.push({
        timestamp: data[i].timestamp,
        value: k
      });
    }

    return results;
  }

  private detectPatterns(data: OHLCVData[]): ChartPattern[] {
    const patterns: ChartPattern[] = [];
    
    // Simple pattern detection - can be expanded
    for (let i = 2; i < data.length - 2; i++) {
      // Double Top Pattern
      if (this.isDoubleTop(data, i)) {
        patterns.push({
          id: `double_top_${i}`,
          name: 'Double Top',
          type: 'reversal',
          description: 'Bearish reversal pattern',
          confidence: 0.7,
          startTime: data[i - 2].timestamp,
          endTime: data[i + 2].timestamp,
          points: [
            { timestamp: data[i - 1].timestamp, price: data[i - 1].high, type: 'high' },
            { timestamp: data[i + 1].timestamp, price: data[i + 1].high, type: 'high' }
          ]
        });
      }

      // Double Bottom Pattern
      if (this.isDoubleBottom(data, i)) {
        patterns.push({
          id: `double_bottom_${i}`,
          name: 'Double Bottom',
          type: 'reversal',
          description: 'Bullish reversal pattern',
          confidence: 0.7,
          startTime: data[i - 2].timestamp,
          endTime: data[i + 2].timestamp,
          points: [
            { timestamp: data[i - 1].timestamp, price: data[i - 1].low, type: 'low' },
            { timestamp: data[i + 1].timestamp, price: data[i + 1].low, type: 'low' }
          ]
        });
      }
    }

    return patterns;
  }

  private isDoubleTop(data: OHLCVData[], index: number): boolean {
    if (index < 2 || index >= data.length - 2) return false;
    
    const left = data[index - 1];
    const center = data[index];
    const right = data[index + 1];
    
    return left.high > center.high && right.high > center.high && 
           Math.abs(left.high - right.high) / left.high < 0.02;
  }

  private isDoubleBottom(data: OHLCVData[], index: number): boolean {
    if (index < 2 || index >= data.length - 2) return false;
    
    const left = data[index - 1];
    const center = data[index];
    const right = data[index + 1];
    
    return left.low < center.low && right.low < center.low && 
           Math.abs(left.low - right.low) / left.low < 0.02;
  }

  // Public API methods
  public async getChartData(symbol: string, timeframe: string): Promise<ChartData | null> {
    try {
      // Get chart data from bot engine - dashboard is display only
      const data = await APIService.get<OHLCVData[]>(`charting/data/${symbol}/${timeframe}`);
      
      if (data && data.length > 0) {
        const chartData: ChartData = {
          symbol,
          timeframe,
          data,
          indicators: {},
          patterns: this.detectPatterns(data),
          drawings: this.config.drawings,
          lastUpdate: new Date().toISOString()
        };

        // Calculate indicators
        for (const indicator of this.config.indicators) {
          if (indicator.visible) {
            const indicatorDef = this.indicators.get(indicator.indicatorId);
            if (indicatorDef) {
              chartData.indicators[indicator.id] = indicatorDef.calculation(data, indicator.parameters);
            }
          }
        }

        return chartData;
      }
    } catch (error) {
      console.warn('Failed to fetch chart data from bot engine:', error);
    }

    // Fallback to stored data
    return this.chartData.get(`${symbol}_${timeframe}`) || null;
  }

  public getAvailableIndicators(): TechnicalIndicator[] {
    return Array.from(this.indicators.values());
  }

  public getIndicatorById(id: string): TechnicalIndicator | null {
    return this.indicators.get(id) || null;
  }

  public addIndicator(indicator: ChartIndicator): void {
    this.config.indicators.push(indicator);
    this.updateChartData();
  }

  public removeIndicator(indicatorId: string): void {
    this.config.indicators = this.config.indicators.filter(ind => ind.id !== indicatorId);
    this.updateChartData();
  }

  public updateIndicator(indicatorId: string, updates: Partial<ChartIndicator>): void {
    const index = this.config.indicators.findIndex(ind => ind.id === indicatorId);
    if (index !== -1) {
      this.config.indicators[index] = { ...this.config.indicators[index], ...updates };
      this.updateChartData();
    }
  }

  public addDrawing(drawing: DrawingTool): void {
    this.config.drawings.push(drawing);
    this.notifySubscribers('drawing_added', drawing);
  }

  public removeDrawing(drawingId: string): void {
    this.config.drawings = this.config.drawings.filter(d => d.id !== drawingId);
    this.notifySubscribers('drawing_removed', { id: drawingId });
  }

  public updateConfiguration(config: Partial<ChartConfiguration>): void {
    this.config = { ...this.config, ...config };
    
    if (config.updateInterval || config.autoRefresh) {
      this.startDataUpdates();
    }
    
    this.notifySubscribers('config_updated', this.config);
  }

  public getConfiguration(): ChartConfiguration {
    return { ...this.config };
  }

  public subscribe(event: string, callback: (data: ChartData | TechnicalIndicator | ChartIndicator) => void): () => void {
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

  private notifySubscribers(event: string, data: ChartData | TechnicalIndicator | ChartIndicator): void {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => callback(data));
  }
}

export const chartingService = new ChartingService();
