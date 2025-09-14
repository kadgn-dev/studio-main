"use client"

import { APIService } from '@/lib/api';

export interface HealthSummary {
  status: 'healthy' | 'degraded' | 'down';
  uptime_sec?: number;
  last_heartbeat?: string;
  components_healthy?: number;
  components_total?: number;
}

export interface HealthComponent {
  name: string;
  status: 'healthy' | 'degraded' | 'down' | 'unknown';
  latency_ms?: number;
  last_check?: string;
  details?: Record<string, any>;
}

export interface HealthEvent {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  component?: string;
  message: string;
}

class BotSystemHealthService {
  private static instance: BotSystemHealthService;

  static getInstance(): BotSystemHealthService {
    if (!BotSystemHealthService.instance) {
      BotSystemHealthService.instance = new BotSystemHealthService();
    }
    return BotSystemHealthService.instance;
  }

  async getSummary(): Promise<HealthSummary | null> {
    try {
      return await APIService.get<HealthSummary>('/health/summary');
    } catch (e) {
      console.error('Failed to fetch health summary', e);
      return null;
    }
  }

  async getComponents(): Promise<HealthComponent[]> {
    try {
      const res = await APIService.get<HealthComponent[]>('/health/components');
      return Array.isArray(res) ? res : [];
    } catch (e) {
      console.error('Failed to fetch components', e);
      return [];
    }
  }

  async getEvents(limit = 50): Promise<HealthEvent[]> {
    try {
      const res = await APIService.get<HealthEvent[]>(`/health/events?limit=${limit}`);
      return Array.isArray(res) ? res : [];
    } catch (e) {
      console.error('Failed to fetch health events', e);
      return [];
    }
  }
}

export const botSystemHealthService = BotSystemHealthService.getInstance();


