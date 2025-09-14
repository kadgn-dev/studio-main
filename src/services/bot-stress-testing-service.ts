"use client"

import { APIService } from '@/lib/api';

export interface StressScenario {
  id: string;
  name: string;
  description?: string;
  parameters: Record<string, any>;
  created_at?: string;
}

export interface StressRunResult {
  run_id: string;
  scenario_id: string;
  started_at: string;
  finished_at?: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  metrics?: StressMetrics;
  error_message?: string;
}

export interface StressMetrics {
  orders_per_sec?: number;
  avg_latency_ms?: number;
  p95_latency_ms?: number;
  error_rate?: number;
  throughput_msgs_sec?: number;
  cpu_usage?: number;
  mem_usage_mb?: number;
  dropped_msgs?: number;
}

class BotStressTestingService {
  private static instance: BotStressTestingService;

  static getInstance(): BotStressTestingService {
    if (!BotStressTestingService.instance) {
      BotStressTestingService.instance = new BotStressTestingService();
    }
    return BotStressTestingService.instance;
  }

  async listScenarios(): Promise<StressScenario[]> {
    const res = await APIService.get<StressScenario[]>('/stress/scenarios');
    return Array.isArray(res) ? res : [];
  }

  async createScenario(scenario: Omit<StressScenario, 'id'>): Promise<StressScenario | null> {
    try {
      const res = await APIService.post<StressScenario>('/stress/scenarios', scenario);
      return res;
    } catch (e) {
      console.error('Failed to create scenario', e);
      return null;
    }
  }

  async deleteScenario(id: string): Promise<boolean> {
    try {
      await APIService.post('/stress/scenarios/delete', { id });
      return true;
    } catch (e) {
      console.error('Failed to delete scenario', e);
      return false;
    }
  }

  async runScenario(id: string): Promise<StressRunResult | null> {
    try {
      const res = await APIService.post<StressRunResult>('/stress/run', { scenario_id: id });
      return res;
    } catch (e) {
      console.error('Failed to start stress run', e);
      return null;
    }
  }

  async getRun(runId: string): Promise<StressRunResult | null> {
    try {
      const res = await APIService.get<StressRunResult>(`/stress/run/${runId}`);
      return res;
    } catch (e) {
      console.error('Failed to fetch run', e);
      return null;
    }
  }

  async listRuns(limit = 20): Promise<StressRunResult[]> {
    try {
      const res = await APIService.get<StressRunResult[]>(`/stress/runs?limit=${limit}`);
      return Array.isArray(res) ? res : [];
    } catch (e) {
      console.error('Failed to list runs', e);
      return [];
    }
  }
}

export const botStressTestingService = BotStressTestingService.getInstance();


