# NeuraCore Trading Dashboard

A modern, real-time trading dashboard built with Next.js, TypeScript, and Tailwind CSS. This dashboard provides comprehensive monitoring and control capabilities for the NeuraCore trading bot system.

## 🏗️ Architecture

The dashboard follows a strict **display-only** architecture where the Bot Engine serves as the single source of truth for all trading data.

### Data Flow
```
Dashboard Components → Service Layer → API Layer → Bot Engine
```

## 📚 Documentation

- **[Architecture & Data Flow](./docs/ARCHITECTURE_DATA_FLOW.md)** - Comprehensive guide to the system architecture
- **[Data Flow Diagrams](./docs/DATA_FLOW_DIAGRAM.md)** - Visual diagrams of data flow patterns
- **[Developer Quick Reference](./docs/DEVELOPER_QUICK_REFERENCE.md)** - Quick reference for developers

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Bot Engine running on port 9003

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

## 🔧 Environment Configuration

Create `.env.local`:
```env
BOT_ENGINE_URL=http://localhost:9003
NEXT_PUBLIC_BOT_ENGINE_WS_URL=ws://localhost:9003/ws/stream
NODE_ENV=development
```

## 🏛️ Key Principles

1. **Bot Engine as Source of Truth** - All trading data comes from the Bot Engine
2. **Display Only** - Dashboard never modifies trading data directly
3. **Service Layer Architecture** - All data access goes through services
4. **Graceful Degradation** - Fallback data when Bot Engine unavailable
5. **Real-time Updates** - WebSocket integration for live data

## 🎯 Features

- **Real-time Bot Status** - Monitor bot performance and health
- **Trading Dashboard** - View positions, signals, and performance
- **Backtesting** - Historical strategy testing with Bot Engine data
- **Risk Management** - Portfolio risk monitoring and alerts
- **Market Data** - Real-time market data and analysis
- **Mobile Responsive** - Optimized for all device sizes

## 🛠️ Technology Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **State Management**: React Hooks
- **Real-time**: WebSocket
- **Charts**: Recharts
- **Icons**: Lucide React

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── dashboard.tsx   # Main dashboard
│   ├── widgets/        # Dashboard widgets
│   ├── trading/        # Trading components
│   ├── backtesting/    # Backtesting components
│   └── ui/            # Reusable UI components
├── hooks/              # Custom React hooks
├── services/           # Service layer
├── lib/               # Utilities and API client
├── types/             # TypeScript type definitions
└── app/               # Next.js app router
    └── api/           # API routes
```

## 🔄 Service Layer

### BotCommunicationService
Centralized service for bot communication and status management.

### BacktestingService
Handles backtesting operations and symbol management.

### MarketDataService
Manages real-time market data and updates.

## 🚨 Error Handling

The dashboard implements comprehensive error handling:
- Service-level retry logic
- Fallback data when Bot Engine unavailable
- User-friendly error messages
- Graceful degradation

## 🧪 Testing

```bash
# Run tests
npm test

# Run linting
npm run lint

# Type checking
npm run type-check
```

## 📊 Monitoring

- Real-time bot status monitoring
- Performance metrics tracking
- Error logging and alerting
- WebSocket connection monitoring

## 🔒 Security

- Environment-based configuration
- Secure API communication
- Input validation and sanitization
- Error message sanitization

## 🤝 Contributing

1. Follow the architecture patterns documented in `/docs`
2. Use the service layer for all data access
3. Implement proper error handling
4. Add TypeScript types for all data
5. Test offline scenarios

## 📝 License

This project is part of the NeuraCore trading system.

## 🆘 Support

For issues and questions:
1. Check the documentation in `/docs`
2. Review the architecture patterns
3. Check Bot Engine connectivity
4. Verify environment configuration

---

**Remember**: The Bot Engine is the single source of truth. The Dashboard is display-only.
