"use client";

import React, { Suspense } from 'react';

// Test dynamic imports
const TestComponent = React.lazy(() => import('../components/analytics-view'));

export default function TestPerformance() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Performance Test</h1>
      <p className="mb-4">Testing dynamic imports and Suspense boundaries...</p>
      
      <Suspense fallback={
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      }>
        <TestComponent 
          pnlData={[]}
          equityCurve={[]}
          keyStatistics={{
            totalTrades: 0,
            winRate: "0%",
            averageR: "0R",
            bestTrade: "0R",
            worstTrade: "0R",
            profitFactor: 0,
            maxDrawdown: "0%",
            sharpeRatio: 0
          }}
          setupDistribution={[]}
          tradeOutcomes={[]}
        />
      </Suspense>
    </div>
  );
}
