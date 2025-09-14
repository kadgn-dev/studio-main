"use client"

import { useAppContext } from '@/context/app-context';

export const usePerformanceMetrics = () => {
  const { performanceMetrics, state } = useAppContext();

  const formatUptime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const getPerformanceStatus = (): 'optimal' | 'degraded' | 'poor' => {
    if (performanceMetrics.latency < 100 && 
        performanceMetrics.updateFrequency > 0.5 && 
        state.connectionStatus === 'connected') {
      return 'optimal';
    } else if (performanceMetrics.latency < 300 && 
               performanceMetrics.updateFrequency > 0.1 && 
               state.connectionStatus === 'connected') {
      return 'degraded';
    } else {
      return 'poor';
    }
  };

  const getLatencyStatus = (): 'good' | 'warning' | 'critical' => {
    if (performanceMetrics.latency < 100) return 'good';
    if (performanceMetrics.latency < 300) return 'warning';
    return 'critical';
  };

  const getFrequencyStatus = (): 'good' | 'warning' | 'critical' => {
    if (performanceMetrics.updateFrequency > 1) return 'good';
    if (performanceMetrics.updateFrequency > 0.5) return 'warning';
    return 'critical';
  };

  return {
    ...performanceMetrics,
    connectionStatus: state.connectionStatus,
    formatUptime: () => formatUptime(performanceMetrics.connectionUptime),
    getPerformanceStatus,
    getLatencyStatus,
    getFrequencyStatus,
  };
};
