
"use client"
import type { ReactNode} from 'react';
import React, { createContext, useReducer, useEffect, useMemo, useCallback, useState, useRef, useContext } from 'react';

import { APIService } from '@/lib/api';
import { API_CONFIG } from '@/lib/api-config';

import type { Trade, Strategy, LogEvent, AccountStatus, PnLDataPoint, Signal, PriceDataPoint, AnalyticsData, TradingConfiguration, RiskSummary, EngineStatus, MT5Status } from "@/types";
import type { BotStatus } from "@/types/bot-engine";

// 1. State Shape
interface PerformanceMetrics {
  latency: number;
  updateFrequency: number;
  connectionUptime: number;
  messageCount: number;
  lastMessageTime: number;
}

interface AppState {
  accountStatus: AccountStatus;
  trades: Trade[];
  strategies: Strategy[];
  logEvents: LogEvent[];
  pnlData: PnLDataPoint[];
  signals: Signal[];
  priceData: PriceDataPoint[];
  analytics: AnalyticsData;
  tradingConfiguration: TradingConfiguration;
  riskSummary: RiskSummary;
  connectionStatus: 'connected' | 'disconnected' | 'connecting';
  engineStatus: EngineStatus;
  mt5Status: MT5Status;
  botStatus: BotStatus | null;
  performanceMetrics: PerformanceMetrics;
}

// 2. Actions
type AppAction =
  | { type: 'INITIALIZE_DATA'; payload: Omit<AppState, 'connectionStatus' | 'engineStatus' | 'mt5Status' | 'performanceMetrics'> }
  | { type: 'UPDATE_ACCOUNT_STATUS'; payload: AccountStatus }
  | { type: 'UPDATE_TRADES'; payload: Trade[] }
  | { type: 'UPDATE_PNL_DATA'; payload: PnLDataPoint[] }
  | { type: 'UPDATE_PRICE_DATA'; payload: PriceDataPoint[] }
  | { type: 'ADD_LOG_EVENT'; payload: LogEvent }
  | { type: 'SET_STRATEGIES'; payload: Strategy[] }
  | { type: 'UPDATE_STRATEGY'; payload: Strategy }
  | { type: 'SET_CONNECTION_STATUS'; payload: 'connected' | 'disconnected' | 'connecting' }
  | { type: 'NEW_SIGNAL'; payload: Signal }
  | { type: 'UPDATE_SIGNAL'; payload: Partial<Signal> & { id: string } }
  | { type: 'UPDATE_ANALYTICS'; payload: AnalyticsData }
  | { type: 'UPDATE_TRADING_CONFIGURATION'; payload: TradingConfiguration }
  | { type: 'UPDATE_RISK_SUMMARY'; payload: RiskSummary }
  | { type: 'UPDATE_ENGINE_STATUS'; payload: EngineStatus }
  | { type: 'SET_MT5_STATUS'; payload: MT5Status }
  | { type: 'UPDATE_BOT_STATUS'; payload: BotStatus }
  | { type: 'UPDATE_PERFORMANCE_METRICS'; payload: Partial<PerformanceMetrics> }
  | { type: 'INCREMENT_UPTIME' }
  | { type: 'TRACK_MESSAGE_LATENCY'; payload: { latency: number; timestamp: number } }
  | { type: 'INITIALIZE_LOGS'; payload: LogEvent[] };


// 3. Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'INITIALIZE_DATA':
      return { ...state, ...action.payload };
    case 'UPDATE_ACCOUNT_STATUS':
      return { ...state, accountStatus: action.payload };
    case 'UPDATE_TRADES':
      return { ...state, trades: action.payload };
    case 'UPDATE_PNL_DATA': {
        const newPnlData = [...state.pnlData, ...action.payload].slice(-30);
        const formattedPnl = newPnlData.map((d, i) => ({ ...d, time: i === newPnlData.length - 1 ? 'now' : `-${newPnlData.length - 1 - i}m` }));
        return { ...state, pnlData: formattedPnl };
    }
    case 'UPDATE_PRICE_DATA': {
        // When updating price data, we can just replace it instead of appending
        const newPriceData = action.payload.slice(-60);
        const formattedPrice = newPriceData.map((d, i) => ({ ...d, time: i === newPriceData.length - 1 ? 'now' : `-${newPriceData.length - 1 - i}s` }));
        return { ...state, priceData: formattedPrice };
    }
    case 'ADD_LOG_EVENT':
      // Ensure payload is a valid LogEvent object before adding
      if (action.payload && typeof action.payload === 'object' && 'id' in action.payload) {
          const currentLogEvents = Array.isArray(state.logEvents) ? state.logEvents : [];
          return { ...state, logEvents: [action.payload, ...currentLogEvents].slice(0, 100) };
      }
      return state;
    case 'SET_STRATEGIES':
        return { ...state, strategies: action.payload };
    case 'UPDATE_STRATEGY': {
        return {
            ...state,
            strategies: state.strategies.map(s =>
                s.id === action.payload.id ? {...s, ...action.payload} : s
            ),
        };
    }
    case 'NEW_SIGNAL':
        return { ...state, signals: [action.payload, ...state.signals] };
    case 'UPDATE_SIGNAL':
        return {
            ...state,
            signals: state.signals.map(s => s.id === action.payload.id ? { ...s, ...action.payload } : s)
        };
    case 'SET_CONNECTION_STATUS':
      return { ...state, connectionStatus: action.payload };
    case 'UPDATE_ANALYTICS':
        return { ...state, analytics: action.payload };
    case 'UPDATE_TRADING_CONFIGURATION':
        return { ...state, tradingConfiguration: action.payload };
    case 'UPDATE_RISK_SUMMARY':
        return { ...state, riskSummary: action.payload };
    case 'UPDATE_ENGINE_STATUS':
        return { ...state, engineStatus: action.payload };
    case 'SET_MT5_STATUS':
        return { ...state, mt5Status: action.payload };
    case 'UPDATE_BOT_STATUS':
        return { ...state, botStatus: action.payload };
    case 'UPDATE_PERFORMANCE_METRICS':
        return { 
          ...state, 
          performanceMetrics: { ...state.performanceMetrics, ...action.payload }
        };
    case 'INCREMENT_UPTIME':
        return { 
          ...state, 
          performanceMetrics: { 
            ...state.performanceMetrics, 
            connectionUptime: state.performanceMetrics.connectionUptime + 1 
          }
        };
    case 'TRACK_MESSAGE_LATENCY': {
        const now = Date.now();
        const timeSinceLastMessage = now - state.performanceMetrics.lastMessageTime;
        const newMessageCount = state.performanceMetrics.messageCount + 1;
        const updateFrequency = timeSinceLastMessage > 0 ? 1000 / timeSinceLastMessage : 0;
        
        return { 
          ...state, 
          performanceMetrics: { 
            ...state.performanceMetrics, 
            latency: action.payload.latency,
            updateFrequency: updateFrequency,
            messageCount: newMessageCount,
            lastMessageTime: action.payload.timestamp
          }
        };
    }
    case 'INITIALIZE_LOGS':
        return { ...state, logEvents: Array.isArray(action.payload) ? action.payload : [] };
    default:
      return state;
  }
};

// 4. Context
interface AppContextProps {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  connectionError: string | null;
  sendBotCommand: (command: string, payload?: Record<string, unknown>) => void;
  startTrading: () => void;
  stopTrading: () => void;
  pauseTrading: () => void;
  closeTrade: (tradeId: string) => void;
  performanceMetrics: PerformanceMetrics;
  addLogEvent: (logEvent: LogEvent) => void;
  persistLogs: (logs: LogEvent[]) => void;
  loadLogs: () => LogEvent[];
  cleanupOldLogs: () => void;
  reconnectAttempts: number;
  isReconnecting: boolean;
  connectWebSocket: () => WebSocket;
  forceReconnect: () => void;
  throttledDispatch: (action: AppAction, priority?: 'HIGH' | 'MEDIUM' | 'LOW') => void;
  highPriorityDispatch: (action: AppAction) => void;
  lowPriorityDispatch: (action: AppAction) => void;
  updateStats: {
    totalUpdates: number;
    throttledUpdates: number;
    lastUpdateTime: number;
    updateFrequency: number;
  };
}

export const AppContext = createContext<AppContextProps | undefined>(undefined);

const emptyAnalytics: AnalyticsData = {
    equityCurve: [],
    keyStatistics: { totalTrades: 0, winRate: "0%", averageR: "0R", bestTrade: "0R", worstTrade: "0R", profitFactor: 0, maxDrawdown: "0%", sharpeRatio: 0 },
    setupDistribution: [],
    tradeOutcomes: [],
};

const emptyTradingConfig: TradingConfiguration = {
    tradingMode: 'Semi-Automated',
    tradingModeDescription: '...',
    mlModel: '...',
    mlModelDescription: '...',
    riskLevel: 'Moderate',
    riskLevelDescription: '...',
    sessionState: 'Blackout',
    sessionFilterDescription: '...',
};

const emptyRiskSummary: RiskSummary = {
    equityProtection: { value: '...', description: '...', footer: '...' },
    atrRiskLevel: { value: '...', description: '...', footer: '...' },
    dailySummary: { value: '...', description: '...', footer: '...' },
};

// 5. Provider
const initialPerformanceMetrics: PerformanceMetrics = {
  latency: 0,
  updateFrequency: 0,
  connectionUptime: 0,
  messageCount: 0,
  lastMessageTime: Date.now(),
};

const initialState: AppState = {
  accountStatus: { balance: 0, equity: 0, margin: 0, freeMargin: 0, marginLevel: 0, exposure: 0 },
  trades: [],
  strategies: [],
  logEvents: [],
  pnlData: [],
  signals: [],
  priceData: [],
  analytics: emptyAnalytics,
  tradingConfiguration: emptyTradingConfig,
  riskSummary: emptyRiskSummary,
  connectionStatus: 'connecting',
  engineStatus: 'idle',
  mt5Status: 'degraded',
  botStatus: null,
  performanceMetrics: initialPerformanceMetrics,
};

export const AppProvider = React.memo(({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [reconnectTimeoutId, setReconnectTimeoutId] = useState<NodeJS.Timeout | null>(null);
  
  // Throttling and optimization state
  const [updateStats, setUpdateStats] = useState({
    totalUpdates: 0,
    throttledUpdates: 0,
    lastUpdateTime: 0,
    updateFrequency: 0
  });
  
  // Throttling configuration (configurable via environment variables)
  const THROTTLE_CONFIG = {
    HIGH_PRIORITY: typeof window !== 'undefined' ? parseInt(process.env.NEXT_PUBLIC_THROTTLE_HIGH_PRIORITY || '50') : 50,    // 20 updates/sec for critical updates
    MEDIUM_PRIORITY: typeof window !== 'undefined' ? parseInt(process.env.NEXT_PUBLIC_THROTTLE_MEDIUM_PRIORITY || '200') : 200, // 5 updates/sec for normal updates
    LOW_PRIORITY: typeof window !== 'undefined' ? parseInt(process.env.NEXT_PUBLIC_THROTTLE_LOW_PRIORITY || '500') : 500,    // 2 updates/sec for non-critical updates
    BATCH_DELAY: typeof window !== 'undefined' ? parseInt(process.env.NEXT_PUBLIC_THROTTLE_BATCH_DELAY || '100') : 100      // Batch updates within 100ms
  };
  
  // Update tracking
  const lastUpdateTimes = useRef<Record<string, number>>({});
  const pendingUpdates = useRef<Record<string, AppAction>>({});
  const batchTimeout = useRef<NodeJS.Timeout | null>(null);
  const statsUpdateTimeout = useRef<NodeJS.Timeout | null>(null);
  const statsBatch = useRef<{ totalUpdates: number; throttledUpdates: number; lastUpdateTime: number }>({
    totalUpdates: 0,
    throttledUpdates: 0,
    lastUpdateTime: 0
  });

  // Update statistics tracking
  const updateStatsRef = useRef(updateStats);
  updateStatsRef.current = updateStats;

  // Throttled dispatch function
  const throttledDispatch = useCallback((action: AppAction, priority: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM') => {
    const now = Date.now();
    const actionType = action.type;
    const throttleDelay = THROTTLE_CONFIG[`${priority}_PRIORITY` as keyof typeof THROTTLE_CONFIG];
    
    // Batch statistics updates to reduce re-renders
    if (!statsUpdateTimeout.current) {
      statsUpdateTimeout.current = setTimeout(() => {
        setUpdateStats(prev => ({
          ...prev,
          totalUpdates: prev.totalUpdates + statsBatch.current.totalUpdates,
          throttledUpdates: prev.throttledUpdates + statsBatch.current.throttledUpdates,
          lastUpdateTime: statsBatch.current.lastUpdateTime
        }));
        statsBatch.current = { totalUpdates: 0, throttledUpdates: 0, lastUpdateTime: 0 };
        statsUpdateTimeout.current = null;
      }, 100);
    }
    
    // Update batch statistics
    statsBatch.current.totalUpdates++;
    statsBatch.current.lastUpdateTime = now;

    // Check if this action type should be throttled
    const lastUpdate = lastUpdateTimes.current[actionType] || 0;
    const timeSinceLastUpdate = now - lastUpdate;

    if (timeSinceLastUpdate >= throttleDelay) {
      // Update immediately
      lastUpdateTimes.current[actionType] = now;
      dispatch(action as AppAction);
    } else {
      // Throttle the update
      statsBatch.current.throttledUpdates++;

      // Store the latest update for this action type
      pendingUpdates.current[actionType] = action;

      // Schedule a delayed update if not already scheduled
      if (!batchTimeout.current) {
        batchTimeout.current = setTimeout(() => {
          // Process all pending updates in a single batch
          const updatesToProcess: Array<{ actionType: string; action: AppAction }> = [];
          
          Object.entries(pendingUpdates.current).forEach(([actionType, action]) => {
            const lastUpdate = lastUpdateTimes.current[actionType] || 0;
            const timeSinceLastUpdate = Date.now() - lastUpdate;
            
            if (timeSinceLastUpdate >= throttleDelay) {
              updatesToProcess.push({ actionType, action });
            }
          });
          
          // Process all updates in a single batch
          updatesToProcess.forEach(({ actionType, action }) => {
            lastUpdateTimes.current[actionType] = Date.now();
            dispatch(action as AppAction);
          });
          
          // Clear pending updates and timeout
          pendingUpdates.current = {};
          batchTimeout.current = null;
        }, THROTTLE_CONFIG.BATCH_DELAY);
      }
    }
  }, []);

  // High priority dispatch (for critical updates)
  const highPriorityDispatch = useCallback((action: AppAction) => {
    throttledDispatch(action, 'HIGH');
  }, [throttledDispatch]);

  // Low priority dispatch (for non-critical updates)
  const lowPriorityDispatch = useCallback((action: AppAction) => {
    throttledDispatch(action, 'LOW');
  }, [throttledDispatch]);

  // Track latency when messages arrive
  const trackLatency = useCallback((message: Record<string, unknown>) => {
    if (message.timestamp) {
      const latency = Date.now() - new Date(message.timestamp).getTime();
      highPriorityDispatch({
        type: 'TRACK_MESSAGE_LATENCY',
        payload: {
          latency: Math.max(0, latency), // Ensure non-negative latency
          timestamp: Date.now()
        }
      });
    }
  }, [highPriorityDispatch]);

  // Log persistence functions
  const persistLogs = useCallback((logs: LogEvent[]) => {
    if (typeof window === "undefined") return;
    
    try {
      // Limit logs to prevent localStorage bloat (keep last 1000 logs)
      const limitedLogs = logs.slice(-1000);
      localStorage.setItem('trading_logs', JSON.stringify(limitedLogs));
    } catch (error) {
      console.warn('Failed to persist logs to localStorage:', error);
    }
  }, []);

  const loadLogs = useCallback(() => {
    if (typeof window === "undefined") return;
    
    try {
      const savedLogs = localStorage.getItem('trading_logs');
      if (savedLogs) {
        const parsedLogs = JSON.parse(savedLogs);
        // Ensure logs have proper timestamps
        const logsWithTimestamps = parsedLogs.map((log: Record<string, unknown>) => ({
          ...log,
          timestamp: log.timestamp ? new Date(log.timestamp) : new Date()
        }));
        dispatch({ type: 'INITIALIZE_LOGS', payload: logsWithTimestamps });
        return logsWithTimestamps;
      }
    } catch (error) {
      console.warn('Failed to load logs from localStorage:', error);
    }
    return [];
  }, []);

  // Cleanup old logs to prevent localStorage bloat
  const cleanupOldLogs = useCallback(() => {
    if (typeof window === "undefined") return;
    
    try {
      const savedLogs = localStorage.getItem('trading_logs');
      if (savedLogs) {
        const parsedLogs = JSON.parse(savedLogs);
        const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000); // 7 days ago
        
        // Filter out logs older than 1 week
        const recentLogs = parsedLogs.filter((log: Record<string, unknown>) => {
          const logTime = log.timestamp ? new Date(log.timestamp).getTime() : 0;
          return logTime > oneWeekAgo;
        });
        
        // If we removed logs, update localStorage
        if (recentLogs.length < parsedLogs.length) {
          localStorage.setItem('trading_logs', JSON.stringify(recentLogs));
          console.log(`Cleaned up ${parsedLogs.length - recentLogs.length} old log entries`);
        }
      }
    } catch (error) {
      console.warn('Failed to cleanup old logs:', error);
    }
  }, []);

  // Helper function to add log event and persist it
  const addLogEvent = useCallback((logEvent: LogEvent) => {
    dispatch({ type: 'ADD_LOG_EVENT', payload: logEvent });
    // Persist updated logs after adding new event
    // We'll persist in a separate effect to avoid dependency issues
  }, [dispatch]);

  // Performance monitoring for message handlers
  const performanceMonitor = useRef({
    messageCount: 0,
    totalProcessingTime: 0,
    maxProcessingTime: 0,
    averageProcessingTime: 0
  });

  const trackMessagePerformance = useCallback((startTime: number, messageType: string) => {
    const processingTime = Date.now() - startTime;
    const monitor = performanceMonitor.current;
    
    monitor.messageCount++;
    monitor.totalProcessingTime += processingTime;
    monitor.maxProcessingTime = Math.max(monitor.maxProcessingTime, processingTime);
    monitor.averageProcessingTime = monitor.totalProcessingTime / monitor.messageCount;
    
    // Log performance warnings
    if (processingTime > 16) { // More than one frame (16ms at 60fps)
      console.warn(`[Performance] Message handler took ${processingTime}ms for ${messageType}`);
    }
    
    // Log performance summary every 100 messages
    if (monitor.messageCount % 100 === 0) {
      console.log(`[Performance] Processed ${monitor.messageCount} messages. Avg: ${monitor.averageProcessingTime.toFixed(2)}ms, Max: ${monitor.maxProcessingTime}ms`);
    }
  }, []);

  // Optimized WebSocket message handler with performance improvements
  const handleWebSocketMessage = useCallback((data: Record<string, unknown>) => {
    const startTime = Date.now();
    const messageType = data.topic || data.type || 'unknown';
    
    // Use requestIdleCallback for non-critical processing
    const processMessage = () => {
      // Track latency for performance monitoring (async)
      requestIdleCallback(() => trackLatency(data));
      
      // Track performance
      trackMessagePerformance(startTime, messageType);
      
      // Handle channel-based messages from bot
      if (data.topic) {
        switch (data.topic) {
          case 'signals':
            // High priority - trading signals are critical
            highPriorityDispatch({ type: 'NEW_SIGNAL', payload: data.data });
            break;
          case 'trades':
            // High priority - trade updates are critical
            highPriorityDispatch({ type: 'UPDATE_TRADES', payload: data.data });
            break;
          case 'account':
            // Medium priority - account updates are important but not critical
            throttledDispatch({ type: 'UPDATE_ACCOUNT_STATUS', payload: data.data }, 'MEDIUM');
            break;
          case 'logs':
            // Low priority - logs can be throttled more aggressively
            lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: data.data });
            break;
          case 'engine_state':
            // High priority - engine status is critical
            highPriorityDispatch({ type: 'UPDATE_ENGINE_STATUS', payload: data.data });
            break;
          default:
            console.warn('Unknown WebSocket topic:', data.topic);
            break;
        }
        return;
      }
    };

    // Process immediately for high-priority topics, defer others
    if (data.topic && ['signals', 'trades', 'engine_state'].includes(data.topic)) {
      processMessage();
    } else {
      requestIdleCallback(processMessage);
    }
    
    // Handle legacy message format
    const eventType = data.event_type || data.type; // Accommodate both formats
    switch(eventType) {
      case 'CONNECTION_ESTABLISHED':
        // High priority - connection events are critical
        highPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
          id: `ws-conn-est-${Date.now()}`, 
          type: 'System', 
          message: data.data?.message || 'WebSocket connection established.', 
          timestamp: new Date()
        }});
        break;

      case 'MESSAGE_RECEIVED':
        // This is a confirmation for heartbeats, etc. Can be ignored or logged lightly.
        console.log('WebSocket message receipt acknowledged by server.');
        break;

      case 'ENGINE_STATUS_EVENT':
        // High priority - engine status is critical
        highPriorityDispatch({ type: 'UPDATE_ENGINE_STATUS', payload: data.data.status });
        // Low priority - log can be throttled
        lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
          id: `engine-${Date.now()}`, 
          type: 'System', 
          message: `Engine status: ${data.data.status}`, 
          timestamp: new Date()
        }});
        break;
        
      case 'ACCOUNT_EVENT':
        // Medium priority - account updates are important but not critical
        throttledDispatch({ type: 'UPDATE_ACCOUNT_STATUS', payload: data.data }, 'MEDIUM');
        break;
        
      case 'POSITION_EVENT':
        // High priority - position updates are critical for trading
        // Use requestIdleCallback for object creation to avoid blocking
        requestIdleCallback(() => {
          const trade: Trade = {
            id: data.data.id,
            symbol: data.data.symbol,
            direction: data.data.type === 'buy' ? 'LONG' : 'SHORT',
            lotSize: data.data.lotSize,
            stopLoss: 0, // Will be set from Bot Engine data
            takeProfit: 0, // Will be set from Bot Engine data
            entryPrice: data.data.openPrice,
            pnl: data.data.pnl,
            status: data.data.status === 'open' ? 'Open' : 
                   data.data.status === 'closed' ? 'Closed' : 'Pending'
          };
          highPriorityDispatch({ type: 'UPDATE_TRADES', payload: [trade] });
        });
        break;
        
      case 'TRADE_SIGNAL_EVENT':
        // High priority - trading signals are critical
        // Use requestIdleCallback for object creation to avoid blocking
        requestIdleCallback(() => {
          const signal: Signal = {
            id: data.data.id,
            symbol: data.data.symbol,
            direction: data.data.type.toUpperCase(),
            type: 'BOS', // Default type
            confidence: data.data.confidence * 100,
            riskRewardRatio: 2.0, // Default
            entryPrice: 0, // Will be set when executed
            stopLoss: data.data.stopLoss || 0,
            tp1: data.data.takeProfit || 0,
            tp2: 0,
            tp3: 0,
            status: 'PENDING REVIEW',
            autoExecutionQualified: data.data.confidence > 0.8,
            timestamp: new Date(data.data.timestamp)
          };
          highPriorityDispatch({ type: 'NEW_SIGNAL', payload: signal });
        });
        break;
        
      case 'FEATURE_EVENT':
        // Low priority - feature updates are not critical
        lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
          id: `feature-${Date.now()}`, 
          type: 'Info', 
          message: `Features updated for ${data.data.symbol}`, 
          timestamp: new Date()
        }});
        break;
        
      case 'SYSTEM_HEALTH_EVENT':
        // Medium priority - system health is important
        if (data.data.mt5Status) {
          throttledDispatch({ type: 'SET_MT5_STATUS', payload: data.data.mt5Status }, 'MEDIUM');
        }
        break;
        
      case 'LOG_EVENT':
        // Low priority - logs can be throttled aggressively
        lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: {
          id: data.data.id,
          type: data.data.level === 'info' ? 'Info' : 
                data.data.level === 'warning' ? 'Risk' : 
                data.data.level === 'error' ? 'System' : 'Info',
          message: data.data.message,
          timestamp: new Date(data.data.timestamp)
        }});
        break;
        
      case 'STRATEGY_EVENT': {
        // Medium priority - strategy updates are important
        const strategy: Strategy = {
          id: data.data.id,
          name: data.data.name,
          enabled: data.data.enabled,
          lotSize: data.data.parameters?.lotSize || 0.1,
          symbols: [], // Will be populated from strategy config
          description: `Strategy: ${data.data.name}`
        };
        throttledDispatch({ type: 'UPDATE_STRATEGY', payload: strategy }, 'MEDIUM');
        break;
      }
        
      case 'RISK_EVENT':
        // High priority - risk events are critical for trading safety
        // Use requestIdleCallback for object creation to avoid blocking
        requestIdleCallback(() => {
          const riskSummary: RiskSummary = {
            equityProtection: { 
              value: data.data.riskLevel === 'high' ? 'Warning' : 'Active', 
              description: `Current drawdown: ${data.data.currentDrawdown.toFixed(2)}%`, 
              footer: `Max drawdown: ${data.data.maxDrawdown.toFixed(2)}%` 
            },
            atrRiskLevel: { 
              value: 'Dynamic', 
              description: 'Risk management active', 
              footer: `Exposure: ${data.data.totalExposure.toFixed(2)}%` 
            },
            dailySummary: { 
              value: 'Active', 
              description: 'Risk monitoring', 
              footer: `Margin utilization: ${data.data.marginUtilization.toFixed(1)}%` 
            }
          };
          highPriorityDispatch({ type: 'UPDATE_RISK_SUMMARY', payload: riskSummary });
        });
        break;
        
      // Legacy event types for backward compatibility
      case 'ACCOUNT_STATUS_UPDATE':
        throttledDispatch({ type: 'UPDATE_ACCOUNT_STATUS', payload: data.payload }, 'MEDIUM');
        break;
      case 'TRADES_UPDATE':
        highPriorityDispatch({ type: 'UPDATE_TRADES', payload: data.payload });
        break;
      case 'PNL_UPDATE':
        throttledDispatch({ type: 'UPDATE_PNL_DATA', payload: [data.payload] }, 'MEDIUM');
        break;
      case 'PRICE_UPDATE': {
        // Low priority - price updates can be throttled heavily
        const currentState = (dispatch as unknown as { _currentState?: { priceData: unknown[] } })._currentState;
        const currentPriceData = currentState ? currentState.priceData : [];
        const newPriceData = [...currentPriceData, data.payload].slice(-60);
        lowPriorityDispatch({ type: 'UPDATE_PRICE_DATA', payload: newPriceData });
        break;
      }
      case 'NEW_LOG':
        lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: data.payload });
        break;
      case 'STRATEGY_UPDATE':
        throttledDispatch({ type: 'UPDATE_STRATEGY', payload: data.payload }, 'MEDIUM');
        break;
      case 'NEW_SIGNAL':
        highPriorityDispatch({ type: 'NEW_SIGNAL', payload: data.payload });
        break;
      case 'SIGNAL_UPDATE':
        highPriorityDispatch({ type: 'UPDATE_SIGNAL', payload: data.payload });
        break;
      case 'ANALYTICS_UPDATE':
        lowPriorityDispatch({ type: 'UPDATE_ANALYTICS', payload: data.payload });
        break;
      case 'TRADING_CONFIGURATION_UPDATE':
        throttledDispatch({ type: 'UPDATE_TRADING_CONFIGURATION', payload: data.payload }, 'MEDIUM');
        break;
      case 'RISK_SUMMARY_UPDATE':
        highPriorityDispatch({ type: 'UPDATE_RISK_SUMMARY', payload: data.payload });
        break;
      case 'ENGINE_STATUS_UPDATE':
        highPriorityDispatch({ type: 'UPDATE_ENGINE_STATUS', payload: data.data.status });
        break;
      case 'TRADING_MODE_ACK': {
        // Normalize to UI shape if engine payload differs
        const mode = data?.payload?.tradingMode || data?.payload?.trading_mode;
        if (mode) {
          const humanReadable = mode === 'FULLY_AUTOMATED' || mode === 'Fully-Automated' ? 'Fully-Automated' : 'Semi-Automated';
          throttledDispatch({
            type: 'UPDATE_TRADING_CONFIGURATION',
            payload: {
              ...state.tradingConfiguration,
              tradingMode: humanReadable,
              tradingModeDescription: humanReadable === 'Fully-Automated'
                ? 'Automatic execution - No manual approval required'
                : 'Manual approval required',
            }
          }, 'MEDIUM');
        }
        break;
      }
      case 'TRADING_MODE_ERROR': {
        // Rollback visual optimistic change by requesting a fresh engine_state
        highPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { id: `mode-error-${Date.now()}`, type: 'System', message: `Trading mode change failed: ${data?.error || 'unknown error'}`, timestamp: new Date() } });
        break;
      }

      // Bot Engine WebSocket events
      case 'HEARTBEAT_ACK':
        console.debug('✅ Heartbeat acknowledged by server:', data);
        // Low priority - heartbeat logs can be throttled
        lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
          id: `heartbeat-${Date.now()}`, 
          type: 'System', 
          message: `Heartbeat acknowledged - Server status: ${data.server_status || 'unknown'}`, 
          timestamp: new Date()
        }});
        break;

      case 'BOT_STATUS_UPDATE':
        console.debug('📊 Live bot status update:', data.data);
        // Update bot status in the context state
        if (data.data) {
          // High priority - bot status is critical
          highPriorityDispatch({ type: 'UPDATE_ENGINE_STATUS', payload: data.data.status });
          
          // Medium priority - MT5 status is important
          if (data.data.mt5_status) {
            throttledDispatch({ type: 'SET_MT5_STATUS', payload: data.data.mt5_status }, 'MEDIUM');
          }
          
          // Low priority - status change logs can be throttled
          lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
            id: `bot-status-${Date.now()}`, 
            type: 'System', 
            message: `Bot status updated: ${data.data.status} (${data.data.cycle_count || 0} cycles)`, 
            timestamp: new Date()
          }});
        }
        break;

      case 'STATUS_RESPONSE':
        console.debug('📊 Status response received:', data.status);
        // Handle explicit status requests
        if (data.status) {
          highPriorityDispatch({ type: 'UPDATE_ENGINE_STATUS', payload: data.status.status });
        }
        break;

      case 'ERROR':
        console.warn('⚠️ Bot Engine error:', data.message);
        // High priority - errors are critical
        highPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
          id: `error-${Date.now()}`, 
          type: 'System', 
          message: `Bot Engine Error: ${data.message}`, 
          timestamp: new Date()
        }});
        break;

      case 'COMMAND_ACK':
        console.debug('✅ Command acknowledged:', data);
        // Medium priority - command acknowledgments are important
        if (data.action) {
          throttledDispatch({ type: 'ADD_LOG_EVENT', payload: { 
            id: `command-${Date.now()}`, 
            type: 'System', 
            message: `Command '${data.action}' executed successfully`, 
            timestamp: new Date()
          }}, 'MEDIUM');
        }
        break;

      case 'SIGNAL_GENERATED':
        console.debug('🚨 Trading signal generated:', data.data);
        // High priority - trading signals are critical
        if (data.data) {
          const signal: Signal = {
            id: data.data.id || `signal-${Date.now()}`,
            symbol: data.data.symbol || 'Unknown',
            direction: data.data.direction?.toUpperCase() || 'BUY',
            type: data.data.type || 'BOS',
            confidence: (data.data.confidence || 0.5) * 100,
            riskRewardRatio: data.data.risk_reward_ratio || 2.0,
            entryPrice: data.data.entry_price || 0,
            stopLoss: data.data.stop_loss || 0,
            tp1: data.data.take_profit || 0,
            tp2: 0,
            tp3: 0,
            status: 'PENDING REVIEW',
            autoExecutionQualified: (data.data.confidence || 0) > 0.8,
            timestamp: new Date(data.data.timestamp || Date.now())
          };
          highPriorityDispatch({ type: 'NEW_SIGNAL', payload: signal });
        }
        break;

      case 'TRADING_RESULTS':
        console.debug('💰 Trading results received:', data.data);
        // High priority - trading results are critical
        if (data.data) {
          highPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
            id: `trade-result-${Date.now()}`, 
            type: 'Info', 
            message: `Trade executed: ${data.data.symbol} ${data.data.direction} - P&L: ${data.data.pnl || 0}`, 
            timestamp: new Date()
          }});
        }
        break;

      case 'PERFORMANCE_METRICS':
        console.debug('📊 Performance metrics received:', data.data);
        // Low priority - performance metrics can be throttled
        if (data.data) {
          lowPriorityDispatch({ type: 'ADD_LOG_EVENT', payload: { 
            id: `perf-${Date.now()}`, 
            type: 'Info', 
            message: `Performance: CPU ${data.data.cpu_usage?.toFixed(1)}%, Memory ${data.data.memory_usage?.toFixed(1)}%, Cache ${data.data.cache_hit_rate?.toFixed(1)}%`, 
            timestamp: new Date()
          }});
        }
        break;
        
      default:
        console.log('Unhandled WebSocket event type:', eventType);
    }
  }, [trackLatency, trackMessagePerformance, highPriorityDispatch, throttledDispatch, lowPriorityDispatch, state.tradingConfiguration]);

  // Calculate exponential backoff delay
  const getReconnectDelay = useCallback((attempts: number): number => {
    // Exponential backoff: 1s, 2s, 4s, 8s, 10s (max)
    const baseDelay = 1000;
    const maxDelay = 10000;
    const delay = Math.min(maxDelay, baseDelay * Math.pow(2, attempts));
    return delay;
  }, []);

  // Connect WebSocket with retry logic
  const ENABLE_BOT = typeof window !== 'undefined' ? process.env.NEXT_PUBLIC_ENABLE_BOT === 'true' : false;
  const connectWebSocket = useCallback(() => {
    if (!ENABLE_BOT) {
      console.log('🤖 Bot integration disabled. Standalone mode.');
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'disconnected' });
      return null as unknown as WebSocket;
    }
    const wsUrl = API_CONFIG.BOT_WEBSOCKET_URL;
    
    console.log('🔌 WebSocket URL:', wsUrl);
    console.log('🔍 Environment check:', {
      NEXT_PUBLIC_BOT_WEBSOCKET_URL: typeof window !== 'undefined' ? process.env.NEXT_PUBLIC_BOT_WEBSOCKET_URL : 'undefined',
      NODE_ENV: typeof window !== 'undefined' ? process.env.NODE_ENV : 'undefined'
    });
    
    addLogEvent({
      id: `ws-connect-attempt-${Date.now()}`,
      type: 'System',
      message: `Attempting to connect to WebSocket: ${wsUrl} (attempt ${reconnectAttempts + 1})...`,
      timestamp: new Date()
    });

    const websocket = new WebSocket(wsUrl);
    setWs(websocket);
    setIsReconnecting(true);

    websocket.onopen = () => {
      console.log('✅ WebSocket connected successfully');
      setConnectionError(null);
      setReconnectAttempts(0);
      setIsReconnecting(false);
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'connected' });
      
      addLogEvent({
        id: `ws-conn-success-${Date.now()}`,
        type: 'System',
        message: 'Live connection to bot engine established.',
        timestamp: new Date()
      });
      
      // Subscribe to channels
      const channels = ['signals', 'trades', 'engine_state', 'account', 'logs'];
      channels.forEach(channel => {
        const subscribeMessage = { action: 'subscribe', topic: channel };
        websocket.send(JSON.stringify(subscribeMessage));
        console.log(`📡 Subscribed to ${channel} channel`);
      });
    };

    websocket.onclose = (event) => {
      console.error('❌ WebSocket closed:', {
        code: event.code,
        reason: event.reason,
        wasClean: event.wasClean,
        readyState: websocket.readyState
      });
      
      // Log specific error codes
      const errorMessages = {
        1000: 'Normal closure',
        1001: 'Going away',
        1002: 'Protocol error',
        1003: 'Unsupported data',
        1004: 'Reserved',
        1005: 'No status received',
        1006: 'Abnormal closure (handshake failure)',
        1007: 'Invalid frame payload data',
        1008: 'Policy violation',
        1009: 'Message too big',
        1010: 'Missing extension',
        1011: 'Internal error',
        1012: 'Service restart',
        1013: 'Try again later',
        1014: 'Bad gateway',
        1015: 'TLS handshake failure'
      };
      
      const errorMessage = errorMessages[event.code as keyof typeof errorMessages] || `Unknown error code: ${event.code}`;
      console.error(`🔎 WebSocket close reason: ${errorMessage}`);
      
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: 'disconnected' });
      setIsReconnecting(false);
      
      // Don't reconnect if it was a clean close (code 1000) or if we're shutting down
      if (event.code === 1000) {
        addLogEvent({
          id: `ws-conn-clean-${Date.now()}`,
          type: 'System',
          message: 'WebSocket connection closed cleanly.',
          timestamp: new Date()
        });
        return;
      }

      // Retry with exponential backoff
      const newAttempts = reconnectAttempts + 1;
      setReconnectAttempts(newAttempts);
      
      const delay = getReconnectDelay(newAttempts);
      
      addLogEvent({
        id: `ws-disconn-retry-${Date.now()}`,
        type: 'System',
        message: `Connection lost. Retrying in ${delay / 1000}s (attempt ${newAttempts})...`,
        timestamp: new Date()
      });

      setConnectionError(`Connection lost. Retrying in ${delay / 1000}s...`);
      
      const timeoutId = setTimeout(() => {
        console.log(`🔄 Attempting reconnection (attempt ${newAttempts})...`);
        connectWebSocket();
      }, delay);
      
      setReconnectTimeoutId(timeoutId);
    };

    websocket.onerror = (event) => {
      console.error("❌ WebSocket error event:", event);
      console.error("🔎 Ready state:", websocket.readyState); // 0=CONNECTING, 1=OPEN, 2=CLOSING, 3=CLOSED
      console.error("🔎 WebSocket URL:", wsUrl);
      console.error("🔎 Connection state:", {
        readyState: websocket.readyState,
        url: websocket.url,
        protocol: websocket.protocol,
        extensions: websocket.extensions
      });
      
      setConnectionError('WebSocket connection failed');
      setIsReconnecting(false);
      
      addLogEvent({
        id: `ws-error-${Date.now()}`,
        type: 'System',
        message: `WebSocket connection error occurred. Ready state: ${websocket.readyState}`,
        timestamp: new Date()
      });
    };

    websocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        trackLatency(data);
        handleWebSocketMessage(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
        addLogEvent({
          id: `ws-parse-error-${Date.now()}`,
          type: 'System',
          message: 'Failed to parse WebSocket message.',
          timestamp: new Date()
        });
      }
    };

    return websocket;
  }, [reconnectAttempts, getReconnectDelay, addLogEvent, trackLatency, handleWebSocketMessage]);


  // Cleanup effect for performance monitoring
  useEffect(() => {
    return () => {
      // Clear all timeouts on unmount
      if (batchTimeout.current) {
        clearTimeout(batchTimeout.current);
      }
      if (statsUpdateTimeout.current) {
        clearTimeout(statsUpdateTimeout.current);
      }
    };
  }, []);

  useEffect(() => {
    // Load persisted logs first
    loadLogs();
    
    // Fetch initial data from REST API
    const fetchInitialData = async () => {
        addLogEvent({ id: `init-${Date.now()}`, type: 'System', message: 'Fetching initial data from bot engine...', timestamp: new Date()});
        try {
            const mt5Test = APIService.post(`${API_CONFIG.endpoints.mt5Test}`, {});
            const [
                accountStatus, trades, strategies, logEvents, pnlData, signals, priceData, analytics, tradingConfiguration, riskSummary, engineStatus
            ] = await Promise.all([
                APIService.get<AccountStatus>(API_CONFIG.endpoints.accountStatus),
                APIService.get<Trade[]>(API_CONFIG.endpoints.trades),
                APIService.get<Strategy[]>(API_CONFIG.endpoints.strategies),
                APIService.get<LogEvent[]>(API_CONFIG.endpoints.logs),
                APIService.get<PnLDataPoint[]>(API_CONFIG.endpoints.pnl),
                APIService.get<Signal[]>(API_CONFIG.endpoints.signals),
                APIService.get<PriceDataPoint[]>(API_CONFIG.endpoints.price),
                APIService.get<AnalyticsData>(API_CONFIG.endpoints.analytics),
                APIService.get<TradingConfiguration>(API_CONFIG.endpoints.tradingConfiguration),
                APIService.get<RiskSummary>(API_CONFIG.endpoints.riskSummary),
                APIService.get<{ status: EngineStatus }>(API_CONFIG.endpoints.engineStatus).then(res => res.status),
            ]);
            
            dispatch({ type: 'INITIALIZE_DATA', payload: { accountStatus, trades, strategies, logEvents, pnlData, signals, priceData, analytics, tradingConfiguration, riskSummary, botStatus: null }});
            dispatch({ type: 'UPDATE_ENGINE_STATUS', payload: engineStatus });
            addLogEvent({ id: `init-success-${Date.now()}`, type: 'System', message: 'Successfully initialized dashboard.', timestamp: new Date()});

            await mt5Test;
            dispatch({ type: 'SET_MT5_STATUS', payload: 'online' });
            addLogEvent({ id: `mt5-conn-ok-${Date.now()}`, type: 'System', message: 'MT5 Adapter connection successful.', timestamp: new Date()});

        } catch (error) {
            console.error('Initialization error:', error);
            addLogEvent({ id: `init-fail-${Date.now()}`, type: 'Error', message: 'Failed to initialize dashboard', timestamp: new Date(), error });
        }
    };

    fetchInitialData();
  }, []);

  // Track connection uptime
  useEffect(() => {
    const interval = setInterval(() => {
      if (state.connectionStatus === 'connected') {
        dispatch({ type: 'INCREMENT_UPTIME' });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [state.connectionStatus]);

  // Performance monitoring for update frequency
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastUpdate = now - updateStatsRef.current.lastUpdateTime;
      
      // Calculate update frequency (updates per second)
      const frequency = timeSinceLastUpdate > 0 ? 1000 / timeSinceLastUpdate : 0;
      
      setUpdateStats(prev => ({
        ...prev,
        updateFrequency: frequency
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []); // Empty dependency array - only run once on mount

  // Cleanup old logs periodically (every hour)
  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      cleanupOldLogs();
    }, 60 * 60 * 1000); // 1 hour
    
    // Run cleanup once on mount
    cleanupOldLogs();
    
    return () => clearInterval(cleanupInterval);
  }, [cleanupOldLogs]);

  // Persist logs when they change
  useEffect(() => {
    if (state.logEvents.length > 0) {
      persistLogs(state.logEvents);
    }
  }, [state.logEvents, persistLogs]);

  // Two-way command system
  const sendBotCommand = useCallback((command: string, payload?: Record<string, unknown>) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      const message = {
        action: 'command',
        command,
        payload,
        timestamp: new Date().toISOString()
      };
      ws.send(JSON.stringify(message));
      
      dispatch({ type: 'ADD_LOG_EVENT', payload: { 
        id: `cmd-${Date.now()}`, 
        type: 'System', 
        message: `Sent command: ${command}`,
        timestamp: new Date()
      }});
    } else {
      console.error('WebSocket not connected');
      dispatch({ type: 'ADD_LOG_EVENT', payload: { 
        id: `cmd-error-${Date.now()}`, 
        type: 'System', 
        message: `Failed to send command: ${command} - WebSocket not connected`,
        timestamp: new Date()
      }});
    }
  }, [ws]);

  // Manual reconnection function
  const forceReconnect = useCallback(() => {
    if (reconnectTimeoutId) {
      clearTimeout(reconnectTimeoutId);
      setReconnectTimeoutId(null);
    }
    
    if (ws) {
      ws.close();
    }
    
    setReconnectAttempts(0);
    setIsReconnecting(false);
    setConnectionError(null);
    
    addLogEvent({
      id: `ws-manual-reconnect-${Date.now()}`,
      type: 'System',
      message: 'Manual reconnection initiated by user.',
      timestamp: new Date()
    });
    
    // Start new connection
    setTimeout(() => {
      connectWebSocket();
    }, 100);
  }, [ws, reconnectTimeoutId, connectWebSocket, addLogEvent]);

  // Command functions
  const startTrading = useCallback(() => sendBotCommand('start_engine'), [sendBotCommand]);
  const stopTrading = useCallback(() => sendBotCommand('stop_engine'), [sendBotCommand]);
  const pauseTrading = useCallback(() => sendBotCommand('pause_engine'), [sendBotCommand]);
  const closeTrade = useCallback((tradeId: string) => sendBotCommand('close_trade', { tradeId }), [sendBotCommand]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    state,
    dispatch,
    connectionError,
    sendBotCommand,
    startTrading,
    stopTrading,
    pauseTrading,
    closeTrade,
    performanceMetrics: state.performanceMetrics,
    addLogEvent,
    persistLogs,
    loadLogs,
    cleanupOldLogs,
    reconnectAttempts,
    isReconnecting,
    connectWebSocket,
    forceReconnect,
    throttledDispatch,
    highPriorityDispatch,
    lowPriorityDispatch,
    updateStats
  }), [state, connectionError, sendBotCommand, startTrading, stopTrading, pauseTrading, closeTrade, addLogEvent, persistLogs, loadLogs, cleanupOldLogs, reconnectAttempts, isReconnecting, connectWebSocket, forceReconnect, throttledDispatch, highPriorityDispatch, lowPriorityDispatch, updateStats]);

  // Expose a reference to the reducer's state for the websocket handler
  (dispatch as unknown as { _currentState: AppState })._currentState = state;

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
});

AppProvider.displayName = 'AppProvider';

// Export the useAppContext hook
export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
};
