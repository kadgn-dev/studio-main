"use client"

import React from 'react';

import type { SyntheticPerformance, DerivSyntheticInstrument } from '@/services/deriv-synthetic-service';

interface SyntheticPerformanceAnalyticsProps {
  performance: SyntheticPerformance[];
  instruments: DerivSyntheticInstrument[];
  isLoading: boolean;
}

export function SyntheticPerformanceAnalytics({ 
  isLoading 
}: SyntheticPerformanceAnalyticsProps) {
  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h2>Synthetic Performance Analytics</h2>
      <p>Track and analyze trading performance across synthetic instruments</p>
    </div>
  );
}
