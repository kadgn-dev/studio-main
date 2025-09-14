

export interface Trade {
  id: string;
  symbol: string;
  direction: "LONG" | "SHORT";
  lotSize: number;
  stopLoss: number;
  takeProfit: number;
  entryPrice: number;
  pnl: number;
  status: "Open" | "Closed" | "Pending";
  timestamp?: number;
}

export interface Signal {
    id: string;
    symbol: string;
    direction: "BUY" | "SELL";
    type: string; // e.g. "BOS", "CHOCH"
    confidence: number;
    riskRewardRatio: number;
    entryPrice: number;
    stopLoss: number;
    tp1: number;
    tp2: number;
    tp3: number;
    status: "PENDING REVIEW" | "AUTO EXECUTED" | "EXECUTED" | "REJECTED" | "EXECUTING" | "REJECTING";
    autoExecutionQualified: boolean;
    timestamp: Date;
}

export interface Strategy {
  id: string;
  name: string;
  enabled: boolean;
  lotSize: number;
  symbols: string[];
  description: string;
}

export interface LogEvent {
  id: string;
  timestamp: Date;
  type: "Trade" | "Risk" | "System" | "Info";
  message: string;
  read?: boolean;
  data?: {
    level?: string;
    category?: string;
    message?: string;
  };
}

export interface AccountStatus {
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
  marginLevel: number;
  exposure: number;
}

export interface TradingConfiguration {
    tradingMode: "Semi-Automated" | "Fully-Automated";
    tradingModeDescription: string;
    mlModel: string;
    mlModelDescription: string;
    riskLevel: "Conservative" | "Moderate" | "Aggressive";
    riskLevelDescription: string;
    sessionState: "Trading" | "Blackout";
    sessionFilterDescription: string;
}

export interface RiskSummaryItem {
    value: string;
    description: string;
    footer: string;
}

export interface RiskSummary {
    equityProtection: RiskSummaryItem;
    atrRiskLevel: RiskSummaryItem;
    dailySummary: RiskSummaryItem;
}


export interface PnLDataPoint {
  time: string;
  pnl: number;
  timestamp?: number;
  value?: number;
}

export interface PriceDataPoint {
    time: string;
    open: number;
    high: number;
    low: number;
    close: number;
    openClose?: [number, number]; // For candlestick charts
    symbol: string;
}

// Analytics Types
export interface EquityDataPoint {
  date: string;
  equity: number;
}

export interface MonthlyPnLDataPoint {
  month: string;
  pnl: number;
}

export interface PieChartDataPoint {
  name: string;
  value: number;
  fill: string;
}

export interface KeyStatistics {
  totalTrades: number;
  winRate: string;
  averageR: string;
  bestTrade: string;
  worstTrade: string;
  profitFactor: number;
  maxDrawdown: string;
  sharpeRatio: number;
}

export interface AnalyticsData {
    equityCurve: EquityDataPoint[];
    keyStatistics: KeyStatistics;
    setupDistribution: PieChartDataPoint[];
    tradeOutcomes: PieChartDataPoint[];
}

// Settings Types
export interface SymbolSettings {
  selectedSymbols: string[];
}

export interface RiskSettings {
  maxDailyDrawdown: number;
  maxRiskPerTrade: number;
  maxOpenTrades: number;
  trailingStop: boolean;
}

export interface TelegramSettings {
  botToken: string;
  chatId: string;
}

export interface MT5Settings {
  accountNumber: string;
  password?: string;
  server: string;
}

export interface AllSettings {
    symbols: SymbolSettings;
    risk: RiskSettings;
    telegram: TelegramSettings;
    mt5: MT5Settings;
}

export interface AvailableSymbol {
    value: string;
    label: string;
}

export type EngineStatus = 'running' | 'paused' | 'stopped' | 'idle';

export type MT5Status = 'online' | 'offline' | 'degraded';
