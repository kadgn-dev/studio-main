import { NextResponse } from 'next/server';

export const offlineFallback = () =>
  NextResponse.json(
    {
      status: 'offline',
      cycle_count: 0,
      signals_count: 0,
      trades_count: 0,
      websocket_clients: 0,
      account_balance: 0,
      account_equity: 0,
      open_positions: 0,
      daily_pnl: 0,
      mt5_connected: false,
      timestamp: new Date().toISOString(),
      performance_metrics: {
        cpu_usage: 0,
        memory_usage: 0,
        cache_hit_rate: 0
      },
      error: 'Bot engine unavailable'
    },
    { status: 503, headers: { 'X-Bot-Engine-Status': 'offline' } }
  );


