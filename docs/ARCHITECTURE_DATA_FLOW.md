# NeuraCore Trading Dashboard - Data Flow Architecture

## Overview

This document outlines the proper data flow architecture for the NeuraCore Trading Dashboard, ensuring the Bot Engine remains the single source of truth for all trading data.

## Core Principle

**The Dashboard is Display-Only**: The dashboard should never directly modify trading data or bypass the Bot Engine. All data flows through a proper service chain that ensures consistency and maintains the Bot Engine as the authoritative source.

## Data Flow Architecture

### 1. Bot Status Data Flow

```
Dashboard Components → useBotStatus Hook → BotCommunicationService → APIService → API Routes → Bot Engine
```

#### Detailed Flow:

1. **Dashboard Components** (e.g., `BotStatusWidget`, `Dashboard`)
   - Components use React hooks to get data
   - Never call APIs directly

2. **useBotStatus Hook** (`src/hooks/useBotStatus.ts`)
   - Provides standardized bot status data interface
   - Uses `botCommunicationService.getBotStatus()`
   - Handles WebSocket fallback and polling

3. **BotCommunicationService** (`src/services/bot-communication-service.ts`)
   - Centralized service for bot communication
   - Implements caching and error handling
   - Calls `APIService.botStatus.getStatus()`

4. **APIService** (`src/lib/api.ts`)
   - Standardized API client
   - Handles request/response formatting
   - Provides fallback data when Bot Engine is unavailable

5. **API Routes** (`src/app/api/bot/status/route.ts`)
   - Next.js API routes that proxy to Bot Engine
   - Handle authentication and error responses
   - Forward requests to `http://localhost:9003/api/bot/status`

6. **Bot Engine** (Port 9003)
   - Single source of truth for all trading data
   - Provides real-time status, metrics, and trading information

### 2. Trading Symbols Data Flow

```
Backtesting Components → BacktestingService → APIService → API Routes → Bot Engine
```

#### Detailed Flow:

1. **Backtesting Components** (e.g., `BacktestConfigurationDialog`)
   - Use `backtestingService.getAvailableSymbols()`
   - Display symbols with proper labels and types

2. **BacktestingService** (`src/services/backtesting-service.ts`)
   - Calls `APIService.get('symbols')`
   - Provides fallback symbols when Bot Engine unavailable

3. **APIService** (`src/lib/api.ts`)
   - Routes to `/api/symbols` endpoint

4. **API Routes** (`src/app/api/symbols/route.ts`)
   - Proxies to Bot Engine at `http://localhost:9003/api/symbols`
   - Returns structured symbol data with labels and types

5. **Bot Engine**
   - Provides available trading symbols (forex, synthetic, etc.)

### 3. Market Data Flow

```
Market Data Components → MarketDataService → APIService → API Routes → Bot Engine
```

#### Detailed Flow:

1. **Market Data Components** (e.g., `MarketDataDashboard`, `ChartingDashboard`)
   - Use `marketDataService.getMarketData()`
   - Display real-time market information

2. **MarketDataService** (`src/services/market-data-service.ts`)
   - Calls `APIService.get('market-data/live')`
   - Implements caching and real-time updates

3. **APIService** → **API Routes** → **Bot Engine**
   - Standard flow through API layer

## Service Layer Architecture

### Service Responsibilities

#### BotCommunicationService
- **Purpose**: Centralized bot communication and status management
- **Methods**:
  - `getBotStatus()`: Get comprehensive bot status
  - `getCachedBotStatus()`: Get cached status for high-frequency requests
  - `getSimpleBotStatus()`: Get lightweight status for quick checks
- **Features**:
  - Automatic caching with TTL
  - Error handling and retry logic
  - WebSocket integration

#### BacktestingService
- **Purpose**: Backtesting operations and symbol management
- **Methods**:
  - `getAvailableSymbols()`: Get trading symbols from Bot Engine
  - `getHistoricalData()`: Get historical market data
  - `runBacktest()`: Execute backtesting operations
- **Features**:
  - Symbol validation and formatting
  - Historical data caching
  - Fallback data when Bot Engine unavailable

#### MarketDataService
- **Purpose**: Real-time market data management
- **Methods**:
  - `getMarketData()`: Get current market data
  - `getMarketDepth()`: Get order book data
  - `getScannerResults()`: Get market scanner results
- **Features**:
  - Real-time updates via polling
  - Data normalization and formatting
  - Performance optimization

### API Layer Architecture

#### APIService Structure
```typescript
export const APIService = {
  // Bot Status API
  botStatus: {
    getStatus: () => APIService.get('bot/status'),
    getCachedStatus: () => APIService.get('bot/status/cached'),
    getSimpleStatus: () => APIService.get('bot/status/simple'),
    sendCommand: (data) => APIService.post('bot/command', data)
  },
  
  // Trading API
  trading: {
    getSymbols: () => APIService.get('symbols'),
    getMarketData: (symbols) => APIService.get('market-data/live', { params: { symbols } })
  },
  
  // Backtesting API
  backtesting: {
    getHistoricalData: (symbol, timeframe) => APIService.get(`backtesting/historical-data/${symbol}/${timeframe}`)
  }
};
```

#### API Route Structure
```
src/app/api/
├── bot/
│   ├── status/
│   │   ├── route.ts          # GET /api/bot/status
│   │   ├── cached/route.ts   # GET /api/bot/status/cached
│   │   └── simple/route.ts   # GET /api/bot/status/simple
│   └── events/route.ts       # POST /api/bot-events
├── symbols/route.ts          # GET /api/symbols
├── trading/
│   └── symbols/route.ts      # GET /api/trading/symbols
└── market-data/
    └── live/route.ts         # GET /api/market-data/live
```

## Implementation Guidelines

### ✅ DO's

1. **Use Service Layer**
   ```typescript
   // ✅ Correct
   const symbols = await backtestingService.getAvailableSymbols();
   ```

2. **Use React Hooks**
   ```typescript
   // ✅ Correct
   const { status, isOnline } = useBotStatus();
   ```

3. **Handle Errors Gracefully**
   ```typescript
   // ✅ Correct
   try {
     const data = await service.getData();
   } catch (error) {
     console.warn('Service unavailable, using fallback');
     return fallbackData;
   }
   ```

4. **Implement Caching**
   ```typescript
   // ✅ Correct
   if (this.cache && !this.isCacheExpired()) {
     return this.cache;
   }
   ```

### ❌ DON'Ts

1. **Don't Call APIs Directly from Components**
   ```typescript
   // ❌ Wrong
   const response = await fetch('/api/bot/status');
   ```

2. **Don't Bypass Service Layer**
   ```typescript
   // ❌ Wrong
   const data = await APIService.get('bot/status');
   ```

3. **Don't Hardcode Data**
   ```typescript
   // ❌ Wrong
   const symbols = ['EURUSD', 'GBPUSD', 'USDJPY'];
   ```

4. **Don't Modify Bot Engine Data**
   ```typescript
   // ❌ Wrong
   // Dashboard should never modify trading data directly
   ```

## Error Handling Strategy

### Service Level
- Implement retry logic with exponential backoff
- Provide fallback data when Bot Engine unavailable
- Cache responses to reduce Bot Engine load

### Component Level
- Use error boundaries for graceful degradation
- Display user-friendly error messages
- Provide manual refresh options

### API Level
- Return appropriate HTTP status codes
- Include error details in response headers
- Implement request timeouts

## Development Workflow

### Adding New Data Sources

1. **Create Service Method**
   ```typescript
   // In appropriate service file
   public async getNewData(): Promise<NewDataType> {
     try {
       const data = await APIService.get('new-endpoint');
       return data;
     } catch (error) {
       console.warn('Failed to fetch new data:', error);
       return this.getFallbackNewData();
     }
   }
   ```

2. **Create API Route**
   ```typescript
   // In src/app/api/new-endpoint/route.ts
   export async function GET(request: NextRequest) {
     try {
       const response = await fetch(`${BOT_ENGINE_URL}/api/new-endpoint`);
       return NextResponse.json(await response.json());
     } catch (error) {
       return NextResponse.json(fallbackData, { status: 200 });
     }
   }
   ```

3. **Create React Hook (if needed)**
   ```typescript
   // In src/hooks/useNewData.ts
   export const useNewData = () => {
     const [data, setData] = useState<NewDataType | null>(null);
     
     useEffect(() => {
       newDataService.getNewData().then(setData);
     }, []);
     
     return { data };
   };
   ```

4. **Update Components**
   ```typescript
   // In component
   const { data } = useNewData();
   ```

## Testing Strategy

### Unit Tests
- Test service methods with mocked API responses
- Test error handling and fallback scenarios
- Test caching behavior

### Integration Tests
- Test complete data flow from component to Bot Engine
- Test API route proxying
- Test WebSocket integration

### End-to-End Tests
- Test dashboard functionality with real Bot Engine
- Test offline scenarios
- Test error recovery

## Monitoring and Debugging

### Logging
- Log all service calls with timing information
- Log Bot Engine connectivity status
- Log cache hit/miss ratios

### Metrics
- Track API response times
- Monitor Bot Engine availability
- Measure service performance

### Debug Tools
- Browser DevTools for network inspection
- Service status indicators in UI
- Bot Engine health dashboard

## Environment Configuration

### Development
```env
BOT_ENGINE_URL=http://localhost:9003
NEXT_PUBLIC_BOT_ENGINE_WS_URL=ws://localhost:9003/ws/stream
NODE_ENV=development
```

### Production
```env
BOT_ENGINE_URL=https://bot-engine.production.com
NEXT_PUBLIC_BOT_ENGINE_WS_URL=wss://bot-engine.production.com/ws/stream
NODE_ENV=production
```

## Troubleshooting

### Common Issues

1. **Bot Engine Connection Failed**
   - Check `BOT_ENGINE_URL` environment variable
   - Verify Bot Engine is running on correct port
   - Check network connectivity

2. **Data Not Updating**
   - Check service caching configuration
   - Verify WebSocket connection status
   - Check API route error logs

3. **Symbols Not Loading**
   - Verify `/api/symbols` endpoint is accessible
   - Check Bot Engine symbol configuration
   - Review fallback symbol data

### Debug Commands

```bash
# Check Bot Engine status
curl http://localhost:9003/api/bot/status

# Check symbols endpoint
curl http://localhost:9003/api/symbols

# Check dashboard API routes
curl http://localhost:3000/api/bot/status
curl http://localhost:3000/api/symbols
```

## Conclusion

This architecture ensures:
- **Consistency**: All data flows through standardized service chains
- **Reliability**: Proper error handling and fallback mechanisms
- **Maintainability**: Clear separation of concerns and responsibilities
- **Scalability**: Service layer can be extended without affecting components
- **Testability**: Each layer can be tested independently

Remember: **The Bot Engine is the single source of truth. The Dashboard is display-only.**
