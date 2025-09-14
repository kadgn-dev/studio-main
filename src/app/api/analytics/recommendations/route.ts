import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock recommendations data
    const recommendations = [
      {
        id: 'rec_1',
        type: 'strategy_adjustment',
        priority: 'high',
        title: 'Adjust V100 position size',
        description: 'Reduce position size by 20% due to increased volatility',
        action: 'reduce_position',
        symbol: 'V100',
        confidence: 0.88
      },
      {
        id: 'rec_2',
        type: 'portfolio_rebalance',
        priority: 'medium',
        title: 'Rebalance portfolio allocation',
        description: 'Shift 5% from V100 to B500 for better diversification',
        action: 'rebalance',
        confidence: 0.75
      },
      {
        id: 'rec_3',
        type: 'risk_management',
        priority: 'high',
        title: 'Tighten stop losses',
        description: 'Reduce stop loss distance by 10% for better risk control',
        action: 'adjust_stops',
        confidence: 0.82
      }
    ];

    return NextResponse.json(recommendations);
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return offlineFallback();
  }
}
