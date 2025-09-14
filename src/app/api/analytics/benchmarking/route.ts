import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock benchmarking data
    const benchmarking = {
      performance: {
        ourReturn: 12.5,
        benchmarkReturn: 8.3,
        alpha: 4.2,
        beta: 0.85,
        sharpeRatio: 1.8,
        benchmarkSharpe: 1.2
      },
      riskMetrics: {
        ourVolatility: 0.12,
        benchmarkVolatility: 0.15,
        maxDrawdown: -5.2,
        benchmarkMaxDrawdown: -8.1
      },
      comparison: {
        outperformance: true,
        riskAdjustedReturn: 'superior',
        consistency: 'high'
      }
    };

    return NextResponse.json(benchmarking);
  } catch (error) {
    console.error('Error fetching benchmarking:', error);
    return offlineFallback();
  }
}
