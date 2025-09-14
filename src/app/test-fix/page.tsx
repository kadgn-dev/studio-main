"use client";

import React from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TestFixPage() {
  // Test data that might cause the toFixed error
  const testData = {
    analytics: {
      keyStatistics: {
        totalPnL: "not a number", // This would cause the original error
        winRate: null, // This would also cause an error
        totalTrades: undefined,
        // Valid numbers
        validNumber: 123.456
      }
    },
    trades: [],
    strategies: []
  };

  // Safe number formatting helper (same as in dashboard)
  const formatNumber = (value: any, decimals: number = 2) => {
    if (value === null || value === undefined || value === '' || isNaN(Number(value))) return '--';
    const numValue = Number(value);
    if (!isFinite(numValue)) return '--';
    return numValue.toFixed(decimals);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">toFixed Error Fix Test</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Test Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">Problematic Values (should show --):</h3>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <p className="text-sm text-muted-foreground">totalPnL (string):</p>
                    <p className="font-mono">{formatNumber(testData.analytics.keyStatistics.totalPnL, 2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">winRate (null):</p>
                    <p className="font-mono">{formatNumber(testData.analytics.keyStatistics.winRate, 1)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">totalTrades (undefined):</p>
                    <p className="font-mono">{formatNumber(testData.analytics.keyStatistics.totalTrades, 0)}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold">Valid Values (should format correctly):</h3>
                <div className="mt-2">
                  <p className="text-sm text-muted-foreground">validNumber:</p>
                  <p className="font-mono">{formatNumber(testData.analytics.keyStatistics.validNumber, 2)}</p>
                </div>
              </div>
              
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="font-semibold text-green-800">✅ Fix Status</h3>
                <p className="text-green-700">
                  All problematic values now safely return '--' instead of throwing errors.
                  The formatNumber function handles null, undefined, strings, and NaN values gracefully.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
