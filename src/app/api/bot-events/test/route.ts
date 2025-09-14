import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Bot Events API is working!',
    endpoints: {
      'POST /api/bot-events': 'Receive bot events',
      'GET /api/bot-events': 'Retrieve bot events',
      'GET /api/bot-events?event_type=trading_signal': 'Filter events by type',
      'GET /api/bot-events?limit=10&offset=0': 'Paginated events'
    },
    authentication: {
      header: 'Authorization: Bearer neuratradic-bot-key',
      note: 'All endpoints require this authorization header'
    },
    example_event: {
      event_type: 'trading_signal',
      data: {
        symbol: 'EURUSD',
        signal_type: 'BUY',
        price: 1.0850,
        confidence: 0.85,
        strategy: 'simple_strategy'
      },
      source: 'bot_engine_test',
      timestamp: new Date().toISOString()
    }
  });
}
