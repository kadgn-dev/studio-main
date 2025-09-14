import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock AI trading models data
    const aiModels = [
      {
        id: 'ai_model_1',
        name: 'Order Optimization Model',
        type: 'order_optimization',
        status: 'active',
        accuracy: 0.92,
        lastUpdated: new Date().toISOString(),
        metrics: {
          orderFillRate: 0.95,
          slippageReduction: 0.15,
          executionSpeed: 0.08
        }
      },
      {
        id: 'ai_model_2',
        name: 'Market Analysis Model',
        type: 'market_analysis',
        status: 'active',
        accuracy: 0.88,
        lastUpdated: new Date().toISOString(),
        metrics: {
          trendAccuracy: 0.89,
          volatilityPrediction: 0.85,
          regimeDetection: 0.91
        }
      },
      {
        id: 'ai_model_3',
        name: 'Risk Assessment Model',
        type: 'risk_assessment',
        status: 'training',
        accuracy: 0.90,
        lastUpdated: new Date().toISOString(),
        metrics: {
          riskPrediction: 0.87,
          drawdownForecast: 0.83,
          positionSizing: 0.89
        }
      }
    ];

    return NextResponse.json(aiModels);
  } catch (error) {
    console.error('Error fetching AI trading models:', error);
    return offlineFallback();
  }
}
