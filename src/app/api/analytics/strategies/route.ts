import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock strategies analytics data
    const strategies = [
      {
        id: 'strategy_1',
        name: 'ICT Strategy',
        performance: {
          totalReturn: 12.5,
          sharpeRatio: 1.8,
          maxDrawdown: -5.2,
          winRate: 0.68,
          avgTrade: 0.15
        },
        trades: 156,
        status: 'active'
      },
      {
        id: 'strategy_2',
        name: 'SMC Strategy',
        performance: {
          totalReturn: 8.3,
          sharpeRatio: 1.4,
          maxDrawdown: -7.1,
          winRate: 0.62,
          avgTrade: 0.12
        },
        trades: 98,
        status: 'active'
      }
    ];

    return NextResponse.json(strategies);
  } catch (error) {
    console.error('Error fetching strategies analytics:', error);
    return offlineFallback();
  }
}
