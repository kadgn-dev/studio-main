"use client"

import { useAppContext } from '@/context/app-context';

import type { LogEvent } from '@/types';

export const useLogPersistence = () => {
  const { addLogEvent, persistLogs, loadLogs, cleanupOldLogs, state } = useAppContext();

  const addSystemLog = (message: string, type: 'System' | 'Info' | 'Risk' | 'Trade' = 'System') => {
    const logEvent: LogEvent = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      message,
      timestamp: new Date()
    };
    addLogEvent(logEvent);
  };

  const addInfoLog = (message: string) => {
    addSystemLog(message, 'Info');
  };

  const addRiskLog = (message: string) => {
    addSystemLog(message, 'Risk');
  };

  const addTradeLog = (message: string) => {
    addSystemLog(message, 'Trade');
  };

  const clearAllLogs = () => {
    try {
      localStorage.removeItem('trading_logs');
      // Clear logs from state by dispatching an empty array
      addLogEvent({
        id: `clear-${Date.now()}`,
        type: 'System',
        message: 'Log history cleared',
        timestamp: new Date()
      });
    } catch (error) {
      console.warn('Failed to clear logs:', error);
    }
  };

  const exportLogs = () => {
    try {
      const logs = state.logEvents;
      const dataStr = JSON.stringify(logs, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `trading-logs-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.warn('Failed to export logs:', error);
    }
  };

  const getLogStats = () => {
    const logs = state.logEvents;
    const stats = {
      total: logs.length,
      byType: {
        System: logs.filter(log => log.type === 'System').length,
        Info: logs.filter(log => log.type === 'Info').length,
        Risk: logs.filter(log => log.type === 'Risk').length,
        Trade: logs.filter(log => log.type === 'Trade').length,
      },
      oldest: logs.length > 0 ? logs[logs.length - 1].timestamp : null,
      newest: logs.length > 0 ? logs[0].timestamp : null,
    };
    return stats;
  };

  return {
    // Core functions
    addLogEvent,
    persistLogs,
    loadLogs,
    cleanupOldLogs,
    
    // Convenience functions
    addSystemLog,
    addInfoLog,
    addRiskLog,
    addTradeLog,
    clearAllLogs,
    exportLogs,
    getLogStats,
    
    // State
    logs: state.logEvents,
    logCount: state.logEvents.length,
  };
};
