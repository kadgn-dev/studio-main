import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock anomalies data
    const anomalies = [
      {
        id: 'anomaly_1',
        type: 'price_spike',
        symbol: 'V100',
        severity: 'medium',
        timestamp: new Date().toISOString(),
        description: 'Unusual price spike detected',
        impact: 'potential_opportunity',
        confidence: 0.85
      },
      {
        id: 'anomaly_2',
        type: 'volume_surge',
        symbol: 'B500',
        severity: 'high',
        timestamp: new Date().toISOString(),
        description: 'Volume surge detected',
        impact: 'market_volatility',
        confidence: 0.92
      },
      {
        id: 'anomaly_3',
        type: 'pattern_break',
        symbol: 'C1000',
        severity: 'low',
        timestamp: new Date().toISOString(),
        description: 'Trading pattern break detected',
        impact: 'strategy_adjustment',
        confidence: 0.73
      }
    ];

    return NextResponse.json(anomalies);
  } catch (error) {
    console.error('Error fetching anomalies:', error);
    return offlineFallback();
  }
}
