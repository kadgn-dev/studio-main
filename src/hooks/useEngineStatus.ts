"use client";

import { APIService } from '@/lib/api';

import { useServiceStatus } from './useServiceStatus';

import type { ServiceStatusOptions } from './useServiceStatus';


export interface EngineStatus {
  status: 'running' | 'paused' | 'stopped' | 'idle';
  lastUpdated?: string;
  error?: string;
}

const checkEngineStatus = async (): Promise<Record<string, unknown>> => {
  try {
    const response = await APIService.get<EngineStatus>('bot/status');
    return response;
  } catch (error) {
    throw new Error(`Failed to fetch engine status: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const useEngineStatus = (options?: ServiceStatusOptions) => {

  return useServiceStatus('Engine', checkEngineStatus, {
    pollInterval: 5000,
    maxRetries: 5,
    retryDelay: 2000,
    ...options
  });
};