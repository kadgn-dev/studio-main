// Bot Engine Event Types
export type BotEngineEventType = 
  | 'FEATURE_EVENT'
  | 'TRADE_SIGNAL_EVENT'
  | 'TRADE_STATUS_EVENT'
  | 'POSITION_UPDATE_EVENT'
  | 'ACCOUNT_UPDATE_EVENT'
  | 'ENGINE_STATUS_EVENT'
  | 'RISK_UPDATE_EVENT'
  | 'STRATEGY_UPDATE_EVENT'
  | 'SYSTEM_HEALTH_EVENT'
  | 'LOG_EVENT';

// Base event structure
export interface BotEngineEvent {
  type: BotEngineEventType;
  timestamp: string;
  source: 'bot-engine';
  data: Record<string, unknown>;
}

// Feature extraction events
export interface FeatureEvent extends BotEngineEvent {
  type: 'FEATURE_EVENT';
  data: {
    symbol: string;
    features: {
      [key: string]: number;
    };
    timestamp: string;
  };
}

// Trade signal events
export interface TradeSignalEvent extends BotEngineEvent {
  type: 'TRADE_SIGNAL_EVENT';
  data: {
    signalId: string;
    symbol: string;
    direction: 'BUY' | 'SELL';
    signalType: string;
    confidence: number;
    riskRewardRatio: number;
    entryPrice: number;
    stopLoss: number;
    takeProfit1: number;
    takeProfit2: number;
    takeProfit3: number;
    status: 'PENDING_REVIEW' | 'AUTO_EXECUTED' | 'EXECUTED' | 'REJECTED';
    autoExecutionQualified: boolean;
    strategyId: string;
    features: {
      [key: string]: number;
    };
  };
}

// Trade status events
export interface TradeStatusEvent extends BotEngineEvent {
  type: 'TRADE_STATUS_EVENT';
  data: {
    tradeId: string;
    signalId: string;
    status: 'OPENING' | 'OPEN' | 'CLOSING' | 'CLOSED' | 'CANCELLED';
    symbol: string;
    direction: 'LONG' | 'SHORT';
    lotSize: number;
    entryPrice: number;
    currentPrice: number;
    stopLoss: number;
    takeProfit: number;
    pnl: number;
    pnlPercent: number;
    openTime: string;
    closeTime?: string;
  };
}

// Position update events
export interface PositionUpdateEvent extends BotEngineEvent {
  type: 'POSITION_UPDATE_EVENT';
  data: {
    positions: Array<{
      id: string;
      symbol: string;
      direction: 'LONG' | 'SHORT';
      lotSize: number;
      entryPrice: number;
      currentPrice: number;
      stopLoss: number;
      takeProfit: number;
      pnl: number;
      pnlPercent: number;
      openTime: string;
    }>;
    totalPnl: number;
    totalExposure: number;
  };
}

// Account update events
export interface AccountUpdateEvent extends BotEngineEvent {
  type: 'ACCOUNT_UPDATE_EVENT';
  data: {
    balance: number;
    equity: number;
    margin: number;
    freeMargin: number;
    marginLevel: number;
    exposure: number;
    dailyPnL: number;
    totalPnL: number;
  };
}

// Engine status events
export interface EngineStatusEvent extends BotEngineEvent {
  type: 'ENGINE_STATUS_EVENT';
  data: {
    status: 'running' | 'paused' | 'stopped' | 'idle';
    uptime: number;
    lastHeartbeat: string;
    activeStrategies: number;
    totalSignals: number;
    successfulTrades: number;
    failedTrades: number;
  };
}

// Risk update events
export interface RiskUpdateEvent extends BotEngineEvent {
  type: 'RISK_UPDATE_EVENT';
  data: {
    currentRisk: number;
    maxRisk: number;
    dailyDrawdown: number;
    maxDailyDrawdown: number;
    riskPerTrade: number;
    openTrades: number;
    maxOpenTrades: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  };
}

// Strategy update events
export interface StrategyUpdateEvent extends BotEngineEvent {
  type: 'STRATEGY_UPDATE_EVENT';
  data: {
    strategyId: string;
    name: string;
    enabled: boolean;
    status: 'ACTIVE' | 'PAUSED' | 'DISABLED';
    performance: {
      totalTrades: number;
      winRate: number;
      averageR: number;
      profitFactor: number;
    };
    symbols: string[];
    lotSize: number;
  };
}

// System health events
export interface SystemHealthEvent extends BotEngineEvent {
  type: 'SYSTEM_HEALTH_EVENT';
  data: {
    mt5Status: 'online' | 'offline' | 'degraded';
    websocketStatus: 'connected' | 'disconnected' | 'reconnecting';
    apiLatency: number;
    databaseStatus: 'healthy' | 'degraded' | 'error';
    memoryUsage: number;
    cpuUsage: number;
    lastUpdate: string;
  };
}

// Log events
export interface LogEvent extends BotEngineEvent {
  type: 'LOG_EVENT';
  data: {
    id: string;
    level: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
    category: 'TRADE' | 'RISK' | 'SYSTEM' | 'STRATEGY';
    message: string;
    details?: Record<string, unknown>;
  };
}

// Bot Engine Command Types
export type BotEngineCommand = 
  | 'START_ENGINE'
  | 'PAUSE_ENGINE'
  | 'STOP_ENGINE'
  | 'RESTART_ENGINE'
  | 'EMERGENCY_STOP'
  | 'SET_TRADING_MODE'
  | 'UPDATE_RISK_SETTINGS'
  | 'TOGGLE_STRATEGY'
  | 'UPDATE_STRATEGY_PARAMS';

// Command structure
export interface BotEngineCommandMessage {
  type: BotEngineCommand;
  payload?: Record<string, unknown>;
  timestamp: string;
  requestId: string;
}

// Command responses
export interface BotEngineCommandResponse {
  requestId: string;
  success: boolean;
  message: string;
  data?: Record<string, unknown>;
  timestamp: string;
}

// Bot Engine State (single source of truth)
export interface BotEngineState {
  // Engine status
  engineStatus: 'running' | 'paused' | 'stopped' | 'idle';
  uptime: number;
  lastHeartbeat: string;
  
  // Account information
  account: {
    balance: number;
    equity: number;
    margin: number;
    freeMargin: number;
    marginLevel: number;
    exposure: number;
    dailyPnL: number;
    totalPnL: number;
  };
  
  // Active positions
  positions: Array<{
    id: string;
    symbol: string;
    direction: 'LONG' | 'SHORT';
    lotSize: number;
    entryPrice: number;
    currentPrice: number;
    stopLoss: number;
    takeProfit: number;
    pnl: number;
    pnlPercent: number;
    openTime: string;
  }>;
  
  // Pending signals
  signals: Array<{
    id: string;
    symbol: string;
    direction: 'BUY' | 'SELL';
    signalType: string;
    confidence: number;
    riskRewardRatio: number;
    entryPrice: number;
    stopLoss: number;
    takeProfit1: number;
    takeProfit2: number;
    takeProfit3: number;
    status: 'PENDING_REVIEW' | 'AUTO_EXECUTED' | 'EXECUTED' | 'REJECTED';
    autoExecutionQualified: boolean;
    strategyId: string;
    timestamp: string;
  }>;
  
  // Strategies
  strategies: Array<{
    id: string;
    name: string;
    enabled: boolean;
    status: 'ACTIVE' | 'PAUSED' | 'DISABLED';
    performance: {
      totalTrades: number;
      winRate: number;
      averageR: number;
      profitFactor: number;
    };
    symbols: string[];
    lotSize: number;
  }>;
  
  // Risk management
  risk: {
    currentRisk: number;
    maxRisk: number;
    dailyDrawdown: number;
    maxDailyDrawdown: number;
    riskPerTrade: number;
    openTrades: number;
    maxOpenTrades: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  };
  
  // System health
  systemHealth: {
    mt5Status: 'online' | 'offline' | 'degraded';
    websocketStatus: 'connected' | 'disconnected' | 'reconnecting';
    apiLatency: number;
    databaseStatus: 'healthy' | 'degraded' | 'error';
    memoryUsage: number;
    cpuUsage: number;
  };
  
  // Trading configuration
  tradingConfiguration: {
    tradingMode: 'Semi-Automated' | 'Fully-Automated';
    riskLevel: 'Conservative' | 'Moderate' | 'Aggressive';
    sessionState: 'Trading' | 'Blackout';
  };
  
  // Log events
  logEvents: Array<{
    id: string;
    level: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
    category: 'TRADE' | 'RISK' | 'SYSTEM' | 'STRATEGY';
    message: string;
    timestamp: string;
    details?: Record<string, unknown>;
  }>;
  
  // Market features (latest)
  features: {
    [symbol: string]: {
      [featureName: string]: number | string;
      timestamp: string;
    };
  };
}

// WebSocket connection status
export interface WebSocketStatus {
  connected: boolean;
  lastConnected?: string;
  lastDisconnected?: string;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
}

// Bot Engine Service interface
export interface BotEngineService {
  // Connection management
  connect(): Promise<void>;
  disconnect(): void;
  isConnected(): boolean;
  
  // State management
  getState(): BotEngineState;
  subscribeToState(callback: (state: BotEngineState) => void): () => void;
  
  // Command sending
  sendCommand(command: BotEngineCommandMessage): Promise<BotEngineCommandResponse>;
  
  // Event subscription
  subscribeToEvents(eventTypes: BotEngineEventType[], callback: (event: BotEngineEvent) => void): () => void;
  
  // Connection status
  getConnectionStatus(): WebSocketStatus;
}

// Bot status interfaces
export interface BotStatus {
  bot_running: boolean;
  bot_status: string;
  cycle_count: number;
  websocket_server_running: boolean;
  connected_clients: number;
  signals_count: number;
  trades_count: number;
  performance_metrics?: {
    cpu_usage: number;
    memory_usage: number;
    cache_hit_rate: number;
  };
  timestamp: string;
}

export interface NormalizedBotStatus {
  status: string;
  cycle_count: number;
  signals_count: number;
  trades_count: number;
  websocket_clients: number;
  bot_running: boolean;
  websocket_server_running: boolean;
  performance_metrics?: {
    cpu_usage: number;
    memory_usage: number;
    cache_hit_rate: number;
  };
  timestamp: string;
  uptime: number;
  mt5_connected: boolean;
  account_balance: number;
  account_equity: number;
  open_positions: number;
  daily_pnl: number;
  active_symbols: string[];
  last_trade_time: string | null;
}