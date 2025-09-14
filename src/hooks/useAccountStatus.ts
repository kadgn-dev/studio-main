"use client";

import { useState } from 'react';

import { APIService } from '@/lib/api';

import { useServiceStatus } from './useServiceStatus';

import type { ServiceStatusOptions } from './useServiceStatus';


export interface AccountStatusData {
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
  marginLevel: number;
  exposure: number;
  lastUpdated?: string;
  error?: string;
}

const checkAccountStatus = async (): Promise<Record<string, unknown>> => {
  try {
    const response = await APIService.get<AccountStatusData>('account/status');
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch account status: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const useAccountStatus = (options?: ServiceStatusOptions) => {
  const [accountData] = useState<AccountStatusData | null>(null);

  const serviceStatus = useServiceStatus('Account', checkAccountStatus, {
    pollInterval: 10000,
    maxRetries: 3,
    retryDelay: 3000,
    ...options
  });

  // Always return a proper account status object structure
  const accountStatusData: AccountStatusData = {
    balance: 0,
    equity: 0,
    margin: 0,
    freeMargin: 0,
    marginLevel: 0,
    exposure: 0,
    lastUpdated: undefined,
    error: undefined
  };

  // Return service status with proper account status data structure
  return {
    ...serviceStatus,
    ...accountStatusData,
    // Override with actual account data if available
    ...(accountData || {}),
    // Ensure we have the proper structure for account status
    balance: accountData?.balance || 0,
    equity: accountData?.equity || 0,
    margin: accountData?.margin || 0,
    freeMargin: accountData?.freeMargin || 0,
    marginLevel: accountData?.marginLevel || 0,
    exposure: accountData?.exposure || 0
  };
};
