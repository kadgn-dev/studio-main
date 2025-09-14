# NeuraCore Developer Quick Reference

## 🚀 Quick Start

### Adding New Data to Dashboard

1. **Create Service Method**
   ```typescript
   // In appropriate service file
   public async getNewData(): Promise<NewDataType> {
     try {
       const data = await APIService.get('new-endpoint');
       return data;
     } catch (error) {
       console.warn('Failed to fetch new data:', error);
       return this.getFallbackData();
     }
   }
   ```

2. **Create API Route**
   ```typescript
   // src/app/api/new-endpoint/route.ts
   export async function GET(request: NextRequest) {
     try {
       const response = await fetch(`${BOT_ENGINE_URL}/api/new-endpoint`);
       return NextResponse.json(await response.json());
     } catch (error) {
       return NextResponse.json(fallbackData, { status: 200 });
     }
   }
   ```

3. **Use in Component**
   ```typescript
   const { data } = useNewData(); // If you create a hook
   // OR
   const data = await newDataService.getNewData();
   ```

## 📋 Common Patterns

### ✅ Correct Service Usage

```typescript
// ✅ Get bot status
const { status, isOnline } = useBotStatus();

// ✅ Get trading symbols
const symbols = await backtestingService.getAvailableSymbols();

// ✅ Get market data
const marketData = await marketDataService.getMarketData();

// ✅ Get historical data
const historicalData = await backtestingService.getHistoricalData(symbol, timeframe, startDate, endDate);
```

### ❌ Incorrect Patterns

```typescript
// ❌ Direct API calls
const response = await fetch('/api/bot/status');

// ❌ Bypassing service layer
const data = await APIService.get('bot/status');

// ❌ Hardcoded data
const symbols = ['EURUSD', 'GBPUSD', 'USDJPY'];
```

## 🔧 Service Methods Reference

### BotCommunicationService
```typescript
// Get comprehensive bot status
const status = await botCommunicationService.getBotStatus();

// Get cached status (faster)
const cachedStatus = await botCommunicationService.getCachedBotStatus();

// Get simple status (lightweight)
const simpleStatus = await botCommunicationService.getSimpleBotStatus();
```

### BacktestingService
```typescript
// Get available trading symbols
const symbols = await backtestingService.getAvailableSymbols();

// Get historical data
const data = await backtestingService.getHistoricalData(symbol, timeframe, startDate, endDate);

// Run backtest
const result = await backtestingService.runBacktest(config);
```

### MarketDataService
```typescript
// Get current market data
const data = await marketDataService.getMarketData(symbols);

// Get market depth
const depth = await marketDataService.getMarketDepth(symbol);

// Get scanner results
const results = await marketDataService.getScannerResults(criteria);
```

## 🎣 React Hooks Reference

### useBotStatus
```typescript
const { 
  status,           // 'running' | 'idle' | 'stopped' | 'unknown'
  isOnline,         // boolean
  isOffline,        // boolean
  isConnecting,     // boolean
  hasError,         // boolean
  lastUpdated,      // string
  error,            // string | null
  retryCount,       // number
  nextRetryIn,      // number
  forceRefresh      // function
} = useBotStatus();
```

### useBotWebSocket
```typescript
const { 
  connectionStatus, // { isConnected, isConnecting, reconnectAttempts }
  botStatus,        // BotStatusData | null
  connect,          // function
  disconnect        // function
} = useBotWebSocket();
```

## 🛠️ API Endpoints Reference

### Bot Status
- `GET /api/bot/status` - Comprehensive bot status
- `GET /api/bot/status/cached` - Cached bot status
- `GET /api/bot/status/simple` - Simple bot status

### Trading Data
- `GET /api/symbols` - Available trading symbols
- `GET /api/trading/symbols` - Trading symbols (for charting)
- `GET /api/market-data/live` - Real-time market data

### Backtesting
- `GET /api/backtesting/historical-data/{symbol}/{timeframe}` - Historical data

## 🐛 Common Issues & Solutions

### Bot Engine Connection Failed
```typescript
// Check environment variable
console.log(process.env.BOT_ENGINE_URL); // Should be http://localhost:9003

// Test Bot Engine directly
curl http://localhost:9003/api/bot/status
```

### Data Not Updating
```typescript
// Check service caching
const service = new SomeService();
console.log(service.cache); // Check if cache is stale

// Force refresh
const { forceRefresh } = useBotStatus();
forceRefresh();
```

### Symbols Not Loading
```typescript
// Check symbols endpoint
curl http://localhost:3000/api/symbols

// Check Bot Engine symbols
curl http://localhost:9003/api/symbols
```

## 🔍 Debugging Tools

### Browser DevTools
```javascript
// Check service calls
console.log('Bot Status:', await botCommunicationService.getBotStatus());

// Check API responses
fetch('/api/bot/status').then(r => r.json()).then(console.log);

// Check WebSocket connection
console.log('WebSocket Status:', window.ws?.readyState);
```

### Service Debugging
```typescript
// Enable debug logging
localStorage.setItem('debug', 'true');

// Check service cache
console.log('Cache:', service.cache);
console.log('Cache TTL:', service.cacheTimeout);
```

## 📁 File Structure

```
src/
├── components/           # React components
│   ├── dashboard.tsx    # Main dashboard
│   ├── widgets/         # Dashboard widgets
│   └── backtesting/     # Backtesting components
├── hooks/               # React hooks
│   ├── useBotStatus.ts  # Bot status hook
│   └── use-bot-websocket.ts # WebSocket hook
├── services/            # Service layer
│   ├── bot-communication-service.ts
│   ├── backtesting-service.ts
│   └── market-data-service.ts
├── lib/
│   └── api.ts          # API client
└── app/api/            # API routes
    ├── bot/status/     # Bot status endpoints
    ├── symbols/        # Symbols endpoint
    └── trading/        # Trading endpoints
```

## 🚨 Error Handling Checklist

- [ ] Service method has try/catch
- [ ] Fallback data provided
- [ ] Error logged to console
- [ ] User-friendly error message
- [ ] Retry mechanism implemented
- [ ] Cache fallback available

## 🧪 Testing Checklist

- [ ] Service method tested with mock data
- [ ] Error scenarios tested
- [ ] Fallback data tested
- [ ] Component renders with loading state
- [ ] Component handles error state
- [ ] WebSocket connection tested
- [ ] API route tested

## 📝 Code Review Checklist

- [ ] Uses service layer (not direct API calls)
- [ ] Proper error handling
- [ ] Fallback data provided
- [ ] TypeScript types defined
- [ ] No hardcoded data
- [ ] Follows naming conventions
- [ ] Includes JSDoc comments
- [ ] Handles loading states
- [ ] Handles error states

## 🔗 Useful Links

- [Architecture Documentation](./ARCHITECTURE_DATA_FLOW.md)
- [Data Flow Diagrams](./DATA_FLOW_DIAGRAM.md)
- [API Documentation](../README.md)
- [Bot Engine Documentation](../../neuratradic_bot/README.md)

## 💡 Pro Tips

1. **Always use services** - Never call APIs directly from components
2. **Handle errors gracefully** - Provide fallback data and user feedback
3. **Use TypeScript** - Define proper interfaces for all data
4. **Cache intelligently** - Reduce Bot Engine load with smart caching
5. **Test offline scenarios** - Ensure app works when Bot Engine is down
6. **Monitor performance** - Use browser DevTools to track API calls
7. **Document changes** - Update this guide when adding new patterns
