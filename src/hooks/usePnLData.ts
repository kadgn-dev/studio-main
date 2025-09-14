"use client";

import { APIService } from '@/lib/api';

import { useServiceStatus } from './useServiceStatus';

import type { ServiceStatusOptions } from './useServiceStatus';


export interface PnLData {
  totalPnL: number;
  dailyPnL: number;
  weeklyPnL: number;
  monthlyPnL: number;
  totalTrades: number;
  winRate: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  lastUpdated?: string;
  error?: string;
}

const checkPnLData = async (): Promise<Record<string, unknown>> => {
  try {
    const response = await APIService.get<PnLData>('pnl');
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch PnL data: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const usePnLData = (options?: ServiceStatusOptions) => {
  return useServiceStatus('PnL Data', checkPnLData, {
    pollInterval: 15000,
    maxRetries: 3,
    retryDelay: 5000,
    ...options
  });
};
