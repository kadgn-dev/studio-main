import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET() {
  try {
    // Mock ML models data
    const mlModels = [
      {
        id: 'model_1',
        name: 'Vol75 ML Model',
        version: '1.0.0',
        status: 'active',
        accuracy: 0.85,
        lastTrained: new Date().toISOString(),
        performance: {
          precision: 0.82,
          recall: 0.78,
          f1Score: 0.80
        }
      },
      {
        id: 'model_2',
        name: 'Boom500 ML Model',
        version: '1.1.0',
        status: 'training',
        accuracy: 0.88,
        lastTrained: new Date().toISOString(),
        performance: {
          precision: 0.85,
          recall: 0.83,
          f1Score: 0.84
        }
      }
    ];

    return NextResponse.json(mlModels);
  } catch (error) {
    console.error('Error fetching ML models:', error);
    return offlineFallback();
  }
}
