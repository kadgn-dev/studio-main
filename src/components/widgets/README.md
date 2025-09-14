# Modular Dashboard Widgets

This directory contains a fully modular dashboard widget system designed for production-ready trading applications. Each widget operates independently with proper error handling, offline resilience, and graceful degradation.

## 🏗️ Architecture

### Core Principles

1. **Widget Isolation**: Each widget fetches its own data independently
2. **Error Boundaries**: Widget failures don't crash the entire dashboard
3. **Offline Resilience**: Graceful handling of connection failures
4. **Retry Logic**: Automatic retry with exponential backoff
5. **Type Safety**: Full TypeScript support with proper interfaces

### Directory Structure

```
src/components/widgets/
├── EngineStatusWidget.tsx      # Engine status monitoring
├── BotStatusWidget.tsx         # Bot status and performance metrics
├── AccountStatusWidget.tsx     # Account balance and exposure
├── PnLWidget.tsx              # Profit & Loss analytics
├── WidgetDemo.tsx             # Demo page showing all widgets
├── index.ts                   # Export all widgets
└── README.md                  # This documentation
```

## 🚀 Usage

### Basic Widget Usage

```tsx
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { EngineStatusWidget } from '@/components/widgets';

function Dashboard() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ErrorBoundary 
        widgetName="Engine Status" 
        fallback={<div className="p-4 border rounded-md bg-muted">Engine Status unavailable</div>}
      >
        <EngineStatusWidget />
      </ErrorBoundary>
    </div>
  );
}
```

### Using with Higher-Order Component

```tsx
import { withErrorBoundary } from '@/components/widgets';

const SafeEngineWidget = withErrorBoundary(EngineStatusWidget, 'Engine Status');

function Dashboard() {
  return (
    <div>
      <SafeEngineWidget />
    </div>
  );
}
```

## 🔧 Service Hooks

### Available Hooks

- `useEngineStatus()` - Engine status monitoring
- `useBotStatus()` - Bot status and performance metrics  
- `useAccountStatus()` - Account balance and exposure
- `usePnLData()` - Profit & Loss analytics
- `useServiceStatus()` - Generic service status hook

### Hook Usage Pattern

```tsx
import { useEngineStatus } from '@/hooks/useEngineStatus';

function MyWidget() {
  const { 
    status, 
    isOnline, 
    isOffline, 
    isConnecting, 
    hasError, 
    lastUpdated, 
    error, 
    retryCount, 
    nextRetryIn, 
    forceRefresh 
  } = useEngineStatus();

  if (isOffline || hasError) {
    return <OfflineFallback error={error} retryCount={retryCount} />;
  }

  return <OnlineContent status={status} lastUpdated={lastUpdated} />;
}
```

## 🛡️ Error Handling

### ErrorBoundary Component

The `ErrorBoundary` component catches JavaScript errors anywhere in the widget tree and displays a fallback UI.

```tsx
<ErrorBoundary 
  widgetName="Widget Name"
  fallback={<CustomFallback />}
  onRetry={() => console.log('Retrying...')}
>
  <YourWidget />
</ErrorBoundary>
```

### Service Status Hook

The `useServiceStatus` hook provides:

- **Automatic retry** with exponential backoff
- **Connection status** tracking
- **Error handling** with detailed error messages
- **Polling** with configurable intervals
- **Manual refresh** capability

```tsx
const serviceStatus = useServiceStatus('Service Name', checkFunction, {
  pollInterval: 5000,    // Poll every 5 seconds
  maxRetries: 5,         // Max 5 retry attempts
  retryDelay: 1000,      // Start with 1 second delay
  maxRetryDelay: 30000,  // Max 30 second delay
  onStatusChange: (status) => console.log('Status changed:', status),
  onError: (error) => console.error('Service error:', error)
});
```

## 📊 Widget States

### Online State
- Widget displays real-time data
- Shows last updated timestamp
- Refresh button available
- Performance metrics visible

### Offline State
- Clear "Offline" indicator
- Error message display
- Retry count and next retry time
- Fallback data if available

### Error State
- Error details in development mode
- Retry button for manual refresh
- Graceful degradation

## 🔄 Retry Logic

### Exponential Backoff

The retry logic uses exponential backoff to prevent overwhelming failed services:

```tsx
const calculateRetryDelay = (attempt: number): number => {
  const delay = Math.min(retryDelay * Math.pow(2, attempt), maxRetryDelay);
  return delay;
};
```

### Retry Configuration

```tsx
const options = {
  pollInterval: 5000,    // How often to check service
  maxRetries: 5,         // Maximum retry attempts
  retryDelay: 1000,      // Initial retry delay (ms)
  maxRetryDelay: 30000,  // Maximum retry delay (ms)
};
```

## 🎨 Styling

### Status Colors

- **Online**: Green (`text-green-500`, `bg-green-500`)
- **Offline**: Red (`text-red-500`, `bg-red-500`)
- **Connecting**: Yellow (`text-yellow-500`, `bg-yellow-500`)
- **Error**: Red with destructive variant

### Responsive Design

All widgets are responsive and work on:
- Desktop (lg:grid-cols-4)
- Tablet (md:grid-cols-2)
- Mobile (grid-cols-1)

## 🧪 Testing

### Testing Widgets

```tsx
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { EngineStatusWidget } from '@/components/widgets';

test('renders widget with error boundary', () => {
  render(
    <ErrorBoundary widgetName="Engine Status">
      <EngineStatusWidget />
    </ErrorBoundary>
  );
  
  expect(screen.getByText('Engine Status')).toBeInTheDocument();
});
```

### Testing Service Hooks

```tsx
import { renderHook } from '@testing-library/react';
import { useEngineStatus } from '@/hooks/useEngineStatus';

test('returns offline status when service fails', () => {
  const { result } = renderHook(() => useEngineStatus());
  
  expect(result.current.isOffline).toBe(true);
  expect(result.current.status).toBe('offline');
});
```

## 🚀 Production Considerations

### Performance

- Widgets use `React.memo` for optimization
- Debounced status updates prevent excessive re-renders
- Lazy loading with `dynamic` imports
- Efficient polling with cleanup

### Monitoring

- Error logging to console in development
- Google Analytics integration for production errors
- Retry attempt tracking
- Connection health monitoring

### Security

- API calls use proper authentication headers
- WebSocket connections with secure protocols
- Input validation and sanitization
- Error messages don't expose sensitive data

## 📝 Best Practices

1. **Always wrap widgets in ErrorBoundary**
2. **Use appropriate fallback UI for each widget**
3. **Configure retry logic based on service requirements**
4. **Test offline scenarios thoroughly**
5. **Monitor error rates and retry patterns**
6. **Use TypeScript for type safety**
7. **Keep widgets focused on single responsibilities**

## 🔧 Customization

### Creating Custom Widgets

1. Create a new widget component
2. Create a corresponding service hook
3. Add proper TypeScript interfaces
4. Include error handling and offline states
5. Export from `index.ts`

### Custom Service Hooks

```tsx
export const useCustomService = (options?: ServiceStatusOptions) => {
  const checkCustomService = async (): Promise<CustomData> => {
    // Your service check logic
  };

  return useServiceStatus('Custom Service', checkCustomService, {
    pollInterval: 10000,
    maxRetries: 3,
    ...options
  });
};
```

## 📚 Examples

See `WidgetDemo.tsx` for a complete example of all widgets working together with proper error handling and offline resilience.

## 🤝 Contributing

When adding new widgets:

1. Follow the established patterns
2. Include proper TypeScript types
3. Add error handling and offline states
4. Update this documentation
5. Add tests for new functionality
