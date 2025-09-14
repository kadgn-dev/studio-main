"use client"

import { useAppContext } from '@/context/app-context';

export const useThrottledUpdates = () => {
  const { 
    throttledDispatch, 
    highPriorityDispatch, 
    lowPriorityDispatch, 
    updateStats 
  } = useAppContext();

  const getPerformanceMetrics = () => {
    const throttleRatio = updateStats.totalUpdates > 0 
      ? (updateStats.throttledUpdates / updateStats.totalUpdates) * 100 
      : 0;

    const performanceStatus = (() => {
      const frequency = updateStats.updateFrequency;
      if (frequency > 10) return 'high';
      if (frequency > 5) return 'medium';
      return 'low';
    })();

    return {
      totalUpdates: updateStats.totalUpdates,
      throttledUpdates: updateStats.throttledUpdates,
      throttleRatio,
      updateFrequency: updateStats.updateFrequency,
      performanceStatus,
      lastUpdateTime: updateStats.lastUpdateTime,
      isHighLoad: updateStats.updateFrequency > 10,
      isThrottlingEffective: throttleRatio > 20
    };
  };

  const dispatchUpdate = (action: Record<string, unknown>, priority: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM') => {
    switch (priority) {
      case 'HIGH':
        highPriorityDispatch(action);
        break;
      case 'LOW':
        lowPriorityDispatch(action);
        break;
      default:
        throttledDispatch(action, 'MEDIUM');
        break;
    }
  };

  return {
    // Dispatch functions
    throttledDispatch,
    highPriorityDispatch,
    lowPriorityDispatch,
    dispatchUpdate,
    
    // Performance metrics
    updateStats,
    getPerformanceMetrics,
    
    // Convenience methods
    dispatchCritical: highPriorityDispatch,
    dispatchNormal: (action: Record<string, unknown>) => throttledDispatch(action, 'MEDIUM'),
    dispatchLow: lowPriorityDispatch,
  };
};
