// Centralized API Configuration Module

type ApiService = 'botEngine' | 'marketData' | 'userService'
type ApiEndpoint = 'health' | 'symbols' | 'account' | 'orders' | 'positions' | 'mt5Test' | 'accountStatus' | 'trades' | 'strategies' | 'logs' | 'pnl' | 'signals' | 'price' | 'analytics' | 'tradingConfiguration' | 'riskSummary' | 'engineStatus' | 'executions' | 'statistics' | 'riskData' | 'templates' | 'alerts' | 'createOrder' | 'cancelAllOrders' | 'acknowledgeAlert' | 'orderBook'

interface ApiConfig {
  baseUrls: Record<ApiService, string>
  endpoints: Record<ApiEndpoint, string>
  timeouts: {
    default: number
    critical: number
    slowOperation: number
  }
  retry: {
    maxAttempts: number
    delay: number
  }
  // Legacy properties for backward compatibility
  BOT_ENGINE_URL: string
  BOT_WEBSOCKET_URL: string
  COLLABORATION_WS_URL: string
  DEFAULT_POLL_INTERVAL: number
  HIGH_PRIORITY_POLL_INTERVAL: number
}

const API_CONFIG: ApiConfig = {
  baseUrls: {
    botEngine: process.env.NEXT_PUBLIC_BOT_ENGINE_API_URL || 'http://localhost:9003',
    marketData: process.env.NEXT_PUBLIC_MARKET_DATA_URL || 'http://localhost:9004',
    userService: process.env.NEXT_PUBLIC_USER_SERVICE_URL || 'http://localhost:9005'
  },
  endpoints: {
    health: '/health',
    symbols: '/api/symbols',
    account: '/account',
    orders: '/orders',
    positions: '/positions',
    mt5Test: '/settings/mt5/test',
    accountStatus: '/account/status',
    trades: '/trades',
    strategies: '/strategies',
    logs: '/logs',
    pnl: '/pnl',
    signals: '/signals',
    price: '/price',
    analytics: '/analytics',
    tradingConfiguration: '/trading-configuration',
    riskSummary: '/risk-summary',
    engineStatus: '/engine/status',
    executions: '/orders/executions',
    statistics: '/orders/statistics',
    riskData: '/orders/risk',
    templates: '/orders/templates',
    alerts: '/orders/alerts',
    createOrder: '/orders/create',
    cancelAllOrders: '/orders/cancel-all',
    acknowledgeAlert: '/orders/alerts',
    orderBook: '/orders/book'
  },
  timeouts: {
    default: 10000, // 10 seconds
    critical: 5000, // 5 seconds
    slowOperation: 30000 // 30 seconds
  },
  retry: {
    maxAttempts: 3,
    delay: 1000 // 1 second
  },
  // Legacy properties for backward compatibility
  BOT_ENGINE_URL: process.env.NEXT_PUBLIC_BOT_ENGINE_API_URL || 'http://localhost:9003',
  BOT_WEBSOCKET_URL: process.env.NEXT_PUBLIC_BOT_WEBSOCKET_URL || 'ws://localhost:9003',
  COLLABORATION_WS_URL: process.env.NEXT_PUBLIC_COLLABORATION_WS_URL || 'ws://localhost:9006',
  DEFAULT_POLL_INTERVAL: 8000, // 8 seconds
  HIGH_PRIORITY_POLL_INTERVAL: 5000 // 5 seconds
}

// Runtime validation in development
if (process.env.NODE_ENV !== 'production') {
  const requiredVars: ApiService[] = ['botEngine']
  requiredVars.forEach(service => {
    const envVar = `NEXT_PUBLIC_${service.toUpperCase()}_API_URL`
    if (!process.env[envVar]) {
      console.info(`ℹ️ Using default configuration for ${service}: ${API_CONFIG.baseUrls[service]}`)
      console.info(`   To customize, set environment variable: ${envVar}`)
    }
  })
}

export const getFullUrl = (
  service: ApiService,
  endpoint: ApiEndpoint,
  params?: Record<string, string>
): string => {
  let url = `${API_CONFIG.baseUrls[service]}${API_CONFIG.endpoints[endpoint]}`
  
  if (params) {
    const query = new URLSearchParams(params).toString()
    url += `?${query}`
  }
  
  return url
}

export const getTimeout = (type: keyof ApiConfig['timeouts'] = 'default') => {
  return API_CONFIG.timeouts[type]
}

export const getRetryConfig = () => {
  return API_CONFIG.retry
}

export { API_CONFIG }
export default API_CONFIG
