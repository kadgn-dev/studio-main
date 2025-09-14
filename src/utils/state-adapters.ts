import type { 
  TradingConfiguration, 
  RiskSummary, 
  LogEvent, 
  Strategy, 
  Signal,
  AccountStatus 
} from '@/types';
import type { BotEngineState } from '@/types/bot-engine';

// Convert Bot Engine trading configuration to component interface
export const adaptTradingConfiguration = (config: BotEngineState['tradingConfiguration']): TradingConfiguration => {
  return {
    tradingMode: config.tradingMode,
    tradingModeDescription: config.tradingMode === 'Semi-Automated' 
      ? 'Manual approval required' 
      : 'Fully automated trading',
    mlModel: 'Ensemble v2.1',
    mlModelDescription: 'High-frequency model',
    riskLevel: config.riskLevel,
    riskLevelDescription: config.riskLevel === 'Conservative' 
      ? 'Max 0.5% risk per trade'
      : config.riskLevel === 'Moderate'
      ? 'Max 1% risk per trade'
      : 'Max 2% risk per trade',
    sessionState: config.sessionState,
    sessionFilterDescription: config.sessionState === 'Trading'
      ? 'Trading hours are active.'
      : 'Trading is paused during blackout period.'
  };
};

// Convert Bot Engine risk data to component interface
export const adaptRiskSummary = (risk: BotEngineState['risk']): RiskSummary => {
  return {
    equityProtection: {
      value: risk.currentRisk > risk.maxRisk * 0.8 ? 'Warning' : 'Active',
      description: `Current risk: ${risk.currentRisk.toFixed(2)}%`,
      footer: `Max allowed: ${risk.maxRisk}%`
    },
    atrRiskLevel: {
      value: `${risk.riskPerTrade}x ATR`,
      description: 'Dynamic stop loss',
      footer: `Risk per trade: ${risk.riskPerTrade}%`
    },
    dailySummary: {
      value: `${risk.dailyDrawdown >= 0 ? '+' : ''}${risk.dailyDrawdown.toFixed(2)}%`,
      description: 'Net PnL for today',
      footer: `${risk.openTrades} open trades`
    }
  };
};

// Convert Bot Engine log events to component interface
export const adaptLogEvents = (logEvents: BotEngineState['logEvents']): LogEvent[] => {
  return logEvents.map(event => ({
    id: event.id,
    timestamp: new Date(event.timestamp),
    type: event.category === 'TRADE' ? 'Trade' 
      : event.category === 'RISK' ? 'Risk'
      : event.category === 'SYSTEM' ? 'System'
      : 'Info',
    message: event.message
  }));
};

// Convert Bot Engine strategies to component interface
export const adaptStrategies = (strategies: BotEngineState['strategies']): Strategy[] => {
  return strategies.map(strategy => ({
    id: strategy.id,
    name: strategy.name,
    enabled: strategy.enabled,
    lotSize: strategy.lotSize,
    symbols: strategy.symbols,
    description: `${strategy.name} - ${strategy.status} strategy with ${strategy.performance.totalTrades} trades`
  }));
};

// Convert Bot Engine signals to component interface
export const adaptSignals = (signals: BotEngineState['signals']): Signal[] => {
  return signals.map(signal => ({
    id: signal.id,
    symbol: signal.symbol,
    direction: signal.direction,
    type: signal.signalType,
    confidence: signal.confidence,
    riskRewardRatio: signal.riskRewardRatio,
    entryPrice: signal.entryPrice,
    stopLoss: signal.stopLoss,
    tp1: signal.takeProfit1,
    tp2: signal.takeProfit2,
    tp3: signal.takeProfit3,
    status: signal.status === 'PENDING_REVIEW' ? 'PENDING REVIEW'
      : signal.status === 'AUTO_EXECUTED' ? 'AUTO EXECUTED'
      : signal.status === 'EXECUTED' ? 'EXECUTED'
      : 'REJECTED',
    autoExecutionQualified: signal.autoExecutionQualified,
    timestamp: new Date(signal.timestamp)
  }));
};

// Convert Bot Engine account data to component interface
export const adaptAccountStatus = (account: BotEngineState['account']): AccountStatus => {
  return {
    balance: account.balance,
    equity: account.equity,
    margin: account.margin,
    freeMargin: account.freeMargin,
    marginLevel: account.marginLevel,
    exposure: account.exposure
  };
};
