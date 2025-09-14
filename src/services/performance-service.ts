"use client"

import { notificationService } from './notification-service';

import type { PerformanceMetrics } from '@/components/performance/performance-dashboard';


export class PerformanceService {
  private static instance: PerformanceService;
  private metrics: PerformanceMetrics[] = [];
  private listeners: ((metrics: PerformanceMetrics[]) => void)[] = [];
  private monitoringInterval: NodeJS.Timeout | null = null;
  private isMonitoring = false;

  // Performance thresholds
  private thresholds = {
    cpu: { warning: 70, critical: 90 },
    memory: { warning: 80, critical: 95 },
    latency: { warning: 100, critical: 200 },
    executionTime: { warning: 200, critical: 500 },
    errorRate: { warning: 5, critical: 10 },
    diskUsage: { warning: 80, critical: 95 }
  };

  private constructor() {
    this.loadStoredMetrics();
  }

  public static getInstance(): PerformanceService {
    if (!PerformanceService.instance) {
      PerformanceService.instance = new PerformanceService();
    }
    return PerformanceService.instance;
  }

  private loadStoredMetrics(): void {
    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      const stored = localStorage.getItem('performance-metrics');
      if (stored) {
        this.metrics = JSON.parse(stored);
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Failed to load stored performance metrics:', error);
    }
  }

  private saveMetrics(): void {
    try {
      // Keep only last 1000 metrics to prevent storage bloat
      const metricsToSave = this.metrics.slice(-1000);
      localStorage.setItem('performance-metrics', JSON.stringify(metricsToSave));
    } catch (error) {
      console.error('Failed to save performance metrics:', error);
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener([...this.metrics]));
  }

  public subscribe(listener: (metrics: PerformanceMetrics[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.metrics]); // Initial call
    
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  public startMonitoring(intervalMs: number = 5000): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(() => {
      this.collectMetrics();
    }, intervalMs);

    // Collect initial metrics
    this.collectMetrics();
  }

  public stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
  }

  public collectMetrics(): void {
    const metrics: PerformanceMetrics = {
      timestamp: new Date().toISOString(),
      cpu: this.getCpuMetrics(),
      memory: this.getMemoryMetrics(),
      network: this.getNetworkMetrics(),
      trading: this.getTradingMetrics(),
      system: this.getSystemMetrics()
    };

    this.addMetrics(metrics);
    this.checkThresholds(metrics);
  }

  private getCpuMetrics() {
    // Simulate CPU metrics - in a real app, you'd use system APIs
    const usage = Math.random() * 100;
    return {
      usage: Math.round(usage * 10) / 10,
      cores: navigator.hardwareConcurrency || 4,
      temperature: Math.random() * 20 + 50 // Simulated temperature
    };
  }

  private getMemoryMetrics() {
    // Use browser memory API if available
    const memory = (performance as Record<string, unknown>).memory;
    if (memory) {
      const used = memory.usedJSHeapSize;
      const total = memory.totalJSHeapSize;
      const usage = (used / total) * 100;
      
      return {
        used,
        total,
        usage: Math.round(usage * 10) / 10
      };
    }

    // Fallback simulation
    const usage = Math.random() * 100;
    const total = 8 * 1024 * 1024 * 1024; // 8GB
    return {
      used: (usage / 100) * total,
      total,
      usage: Math.round(usage * 10) / 10
    };
  }

  private getNetworkMetrics() {
    // Simulate network metrics
    return {
      latency: Math.random() * 200 + 20,
      throughput: Math.random() * 100 + 10,
      connections: Math.floor(Math.random() * 50) + 10
    };
  }

  private getTradingMetrics() {
    // Simulate trading metrics
    return {
      executionTime: Math.random() * 500 + 50,
      ordersPerSecond: Math.random() * 10 + 1,
      errorRate: Math.random() * 5
    };
  }

  private getSystemMetrics() {
    // Simulate system metrics
    return {
      uptime: Date.now() - (Math.random() * 86400000 * 7), // Random uptime up to 7 days
      loadAverage: Math.random() * 4 + 0.5,
      diskUsage: Math.random() * 100
    };
  }

  public addMetrics(metrics: PerformanceMetrics): void {
    this.metrics.push(metrics);
    
    // Keep only last 1000 metrics
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }

    this.saveMetrics();
    this.notifyListeners();
  }

  private checkThresholds(metrics: PerformanceMetrics): void {
    // Check CPU threshold
    if (metrics.cpu.usage >= this.thresholds.cpu.critical) {
      notificationService.notifyPerformanceAlert(
        'CPU Usage',
        `${metrics.cpu.usage.toFixed(1)}%`,
        `${this.thresholds.cpu.critical}%`
      );
    }

    // Check Memory threshold
    if (metrics.memory.usage >= this.thresholds.memory.critical) {
      notificationService.notifyPerformanceAlert(
        'Memory Usage',
        `${metrics.memory.usage.toFixed(1)}%`,
        `${this.thresholds.memory.critical}%`
      );
    }

    // Check Network Latency threshold
    if (metrics.network.latency >= this.thresholds.latency.critical) {
      notificationService.notifyPerformanceAlert(
        'Network Latency',
        `${metrics.network.latency.toFixed(0)}ms`,
        `${this.thresholds.latency.critical}ms`
      );
    }

    // Check Trading Execution Time threshold
    if (metrics.trading.executionTime >= this.thresholds.executionTime.critical) {
      notificationService.notifyPerformanceAlert(
        'Trade Execution Time',
        `${metrics.trading.executionTime.toFixed(0)}ms`,
        `${this.thresholds.executionTime.critical}ms`
      );
    }

    // Check Error Rate threshold
    if (metrics.trading.errorRate >= this.thresholds.errorRate.critical) {
      notificationService.notifyPerformanceAlert(
        'Trading Error Rate',
        `${metrics.trading.errorRate.toFixed(2)}%`,
        `${this.thresholds.errorRate.critical}%`
      );
    }

    // Check Disk Usage threshold
    if (metrics.system.diskUsage >= this.thresholds.diskUsage.critical) {
      notificationService.notifyPerformanceAlert(
        'Disk Usage',
        `${metrics.system.diskUsage.toFixed(1)}%`,
        `${this.thresholds.diskUsage.critical}%`
      );
    }
  }

  public getCurrentMetrics(): PerformanceMetrics | null {
    return this.metrics[this.metrics.length - 1] || null;
  }

  public getMetricsHistory(limit?: number): PerformanceMetrics[] {
    if (limit) {
      return this.metrics.slice(-limit);
    }
    return [...this.metrics];
  }

  public getAverageMetrics(timeRange: '1h' | '6h' | '24h' | '7d'): Partial<PerformanceMetrics> | null {
    const now = new Date();
    const cutoff = new Date();
    
    switch (timeRange) {
      case '1h':
        cutoff.setHours(now.getHours() - 1);
        break;
      case '6h':
        cutoff.setHours(now.getHours() - 6);
        break;
      case '24h':
        cutoff.setDate(now.getDate() - 1);
        break;
      case '7d':
        cutoff.setDate(now.getDate() - 7);
        break;
    }
    
    const filteredMetrics = this.metrics.filter(m => new Date(m.timestamp) >= cutoff);
    
    if (filteredMetrics.length === 0) return null;

    const averages = {
      cpu: {
        usage: filteredMetrics.reduce((sum, m) => sum + m.cpu.usage, 0) / filteredMetrics.length,
        cores: filteredMetrics[0].cpu.cores,
        temperature: filteredMetrics.reduce((sum, m) => sum + (m.cpu.temperature || 0), 0) / filteredMetrics.length
      },
      memory: {
        usage: filteredMetrics.reduce((sum, m) => sum + m.memory.usage, 0) / filteredMetrics.length,
        used: filteredMetrics.reduce((sum, m) => sum + m.memory.used, 0) / filteredMetrics.length,
        total: filteredMetrics[0].memory.total
      },
      network: {
        latency: filteredMetrics.reduce((sum, m) => sum + m.network.latency, 0) / filteredMetrics.length,
        throughput: filteredMetrics.reduce((sum, m) => sum + m.network.throughput, 0) / filteredMetrics.length,
        connections: filteredMetrics.reduce((sum, m) => sum + m.network.connections, 0) / filteredMetrics.length
      },
      trading: {
        executionTime: filteredMetrics.reduce((sum, m) => sum + m.trading.executionTime, 0) / filteredMetrics.length,
        ordersPerSecond: filteredMetrics.reduce((sum, m) => sum + m.trading.ordersPerSecond, 0) / filteredMetrics.length,
        errorRate: filteredMetrics.reduce((sum, m) => sum + m.trading.errorRate, 0) / filteredMetrics.length
      },
      system: {
        uptime: filteredMetrics[0].system.uptime,
        loadAverage: filteredMetrics.reduce((sum, m) => sum + m.system.loadAverage, 0) / filteredMetrics.length,
        diskUsage: filteredMetrics.reduce((sum, m) => sum + m.system.diskUsage, 0) / filteredMetrics.length
      }
    };

    return averages as PerformanceMetrics;
  }

  public updateThresholds(newThresholds: Partial<typeof this.thresholds>): void {
    this.thresholds = { ...this.thresholds, ...newThresholds };
    
    try {
      localStorage.setItem('performance-thresholds', JSON.stringify(this.thresholds));
    } catch (error) {
      console.error('Failed to save performance thresholds:', error);
    }
  }

  public getThresholds() {
    return { ...this.thresholds };
  }

  public exportMetrics(format: 'json' | 'csv' = 'json'): string {
    if (format === 'csv') {
      const headers = 'Timestamp,CPU Usage,Memory Usage,Network Latency,Execution Time,Error Rate\n';
      const csvContent = this.metrics.map(m => 
        `${m.timestamp},${m.cpu.usage},${m.memory.usage},${m.network.latency},${m.trading.executionTime},${m.trading.errorRate}`
      ).join('\n');
      return headers + csvContent;
    }
    
    return JSON.stringify(this.metrics, null, 2);
  }

  public clearMetrics(): void {
    this.metrics = [];
    this.saveMetrics();
    this.notifyListeners();
  }

  public isMonitoringActive(): boolean {
    return this.isMonitoring;
  }
}

// Export singleton instance
export const performanceService = PerformanceService.getInstance();
