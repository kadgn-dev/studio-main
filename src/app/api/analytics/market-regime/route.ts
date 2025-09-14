import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock market regime data
    const marketRegime = {
      currentRegime: 'trending',
      confidence: 0.78,
      volatility: 'medium',
      trend: 'upward',
      indicators: {
        vix: 18.5,
        rsi: 65.2,
        macd: 0.12,
        bollingerPosition: 0.7
      },
      recommendation: 'favorable_for_trend_following'
    };

    return NextResponse.json(marketRegime);
  } catch (error) {
    console.error('Error fetching market regime:', error);
    return offlineFallback();
  }
}
