# NeuraCore Data Flow Architecture Diagram

## Bot Status Data Flow

```mermaid
graph TD
    A[Dashboard Components] --> B[useBotStatus Hook]
    B --> C[BotCommunicationService]
    C --> D[APIService.botStatus]
    D --> E[/api/bot/status]
    E --> F[Bot Engine :9003]
    
    B --> G[useBotWebSocket]
    G --> H[WebSocket Connection]
    H --> F
    
    style A fill:#e1f5fe
    style F fill:#c8e6c9
    style C fill:#fff3e0
    style E fill:#f3e5f5
```

## Trading Symbols Data Flow

```mermaid
graph TD
    A[Backtesting Components] --> B[BacktestingService]
    B --> C[APIService.get symbols]
    C --> D[/api/symbols]
    D --> E[Bot Engine :9003]
    
    A2[Charting Components] --> B2[ChartingService]
    B2 --> C2[APIService.get trading/symbols]
    C2 --> D2[/api/trading/symbols]
    D2 --> E
    
    style A fill:#e1f5fe
    style A2 fill:#e1f5fe
    style E fill:#c8e6c9
    style B fill:#fff3e0
    style B2 fill:#fff3e0
```

## Market Data Flow

```mermaid
graph TD
    A[Market Data Components] --> B[MarketDataService]
    B --> C[APIService.get market-data]
    C --> D[/api/market-data/live]
    D --> E[Bot Engine :9003]
    
    B --> F[Real-time Polling]
    F --> C
    
    style A fill:#e1f5fe
    style E fill:#c8e6c9
    style B fill:#fff3e0
    style F fill:#ffebee
```

## Complete Service Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Dashboard Components]
        B[React Hooks]
        C[UI Components]
    end
    
    subgraph "Service Layer"
        D[BotCommunicationService]
        E[BacktestingService]
        F[MarketDataService]
        G[Other Services...]
    end
    
    subgraph "API Layer"
        H[APIService]
        I[API Routes]
    end
    
    subgraph "Bot Engine"
        J[Bot Engine :9003]
        K[WebSocket Server]
    end
    
    A --> B
    B --> D
    B --> E
    B --> F
    B --> G
    
    D --> H
    E --> H
    F --> H
    G --> H
    
    H --> I
    I --> J
    I --> K
    
    style A fill:#e1f5fe
    style D fill:#fff3e0
    style E fill:#fff3e0
    style F fill:#fff3e0
    style G fill:#fff3e0
    style H fill:#f3e5f5
    style I fill:#f3e5f5
    style J fill:#c8e6c9
    style K fill:#c8e6c9
```

## Error Handling Flow

```mermaid
graph TD
    A[Component Request] --> B[Service Layer]
    B --> C{API Available?}
    C -->|Yes| D[Bot Engine]
    C -->|No| E[Fallback Data]
    D --> F{Response OK?}
    F -->|Yes| G[Return Data]
    F -->|No| H[Cache Check]
    H --> I{Cache Valid?}
    I -->|Yes| J[Return Cached]
    I -->|No| E
    E --> K[Return Fallback]
    
    style A fill:#e1f5fe
    style D fill:#c8e6c9
    style E fill:#ffebee
    style G fill:#c8e6c9
    style J fill:#fff3e0
    style K fill:#ffebee
```

## Development Guidelines

### ✅ Correct Pattern
```mermaid
sequenceDiagram
    participant C as Component
    participant H as Hook
    participant S as Service
    participant A as API
    participant B as Bot Engine
    
    C->>H: useBotStatus()
    H->>S: getBotStatus()
    S->>A: APIService.botStatus.getStatus()
    A->>B: GET /api/bot/status
    B-->>A: Status Data
    A-->>S: Formatted Response
    S-->>H: Service Response
    H-->>C: Hook Data
```

### ❌ Incorrect Pattern
```mermaid
sequenceDiagram
    participant C as Component
    participant A as API
    participant B as Bot Engine
    
    Note over C: ❌ Direct API call
    C->>A: fetch('/api/bot/status')
    A->>B: GET /api/bot/status
    B-->>A: Status Data
    A-->>C: Raw Response
    
    Note over C: ❌ Bypasses service layer
    Note over C: ❌ No error handling
    Note over C: ❌ No caching
```

## Key Principles

1. **Single Source of Truth**: Bot Engine is the authoritative source
2. **Service Layer**: All data access goes through services
3. **Error Handling**: Graceful degradation with fallbacks
4. **Caching**: Reduce Bot Engine load with intelligent caching
5. **WebSocket**: Real-time updates when available
6. **Display Only**: Dashboard never modifies trading data
