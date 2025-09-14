import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock portfolio optimization data
    const optimization = {
      currentAllocation: {
        'V100': 0.4,
        'B500': 0.3,
        'C1000': 0.2,
        'V250': 0.1
      },
      optimizedAllocation: {
        'V100': 0.35,
        'B500': 0.35,
        'C1000': 0.2,
        'V250': 0.1
      },
      expectedReturn: 0.12,
      expectedRisk: 0.08,
      sharpeRatio: 1.5,
      recommendations: [
        'Increase B500 allocation by 5%',
        'Reduce V100 allocation by 5%',
        'Consider adding V250 for diversification'
      ]
    };

    return NextResponse.json(optimization);
  } catch (error) {
    console.error('Error fetching portfolio optimization:', error);
    return offlineFallback();
  }
}
