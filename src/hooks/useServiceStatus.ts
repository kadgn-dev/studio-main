"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

import { API_CONFIG } from '@/lib/api-config';

export interface ServiceStatus {
  status: 'online' | 'offline' | 'connecting' | 'error';
  lastUpdated?: string;
  error?: string;
  retryCount: number;
  nextRetryIn?: number;
}

export interface ServiceStatusOptions {
  pollInterval?: number;
  maxRetries?: number;
  retryDelay?: number;
  maxRetryDelay?: number;
  onStatusChange?: (status: ServiceStatus) => void;
  onError?: (error: Error) => void;
}

export const useServiceStatus = (
  serviceName: string,
  checkFunction: () => Promise<Record<string, unknown>>,
  options: ServiceStatusOptions = {}
) => {
  const {
    pollInterval = API_CONFIG.DEFAULT_POLL_INTERVAL, // Increased default to 8 seconds to reduce flashing
  } = options;

  const [status, setStatus] = useState<ServiceStatus>({
    status: 'offline',
    retryCount: 0
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);
  const checkFunctionRef = useRef(checkFunction);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Update the ref when checkFunction changes
  useEffect(() => {
    checkFunctionRef.current = checkFunction;
  }, [checkFunction]);

  const checkService = useCallback(async () => {
    // Early return if component is not mounted
    if (!isMountedRef.current) return;
    
    // Create a new AbortController for this check
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;
    
    try {
      // Double-check component is still mounted before setting state
      if (!isMountedRef.current || signal.aborted) return;
      
      // Use a safe state update function
      const safeSetStatus = (updater: (prev: ServiceStatus) => ServiceStatus) => {
        if (isMountedRef.current && !signal.aborted) {
          try {
            setStatus(updater);
          } catch (error) {
            // Silently ignore state update errors
            return;
          }
        }
      };
      
      safeSetStatus(prev => ({ ...prev, status: 'connecting' }));
      
      // Check if component is still mounted before the async call
      if (!isMountedRef.current || signal.aborted) return;
      
      await checkFunctionRef.current();
      
      // Check if component is still mounted and not aborted after async call
      if (!isMountedRef.current || signal.aborted) return;
      
      safeSetStatus({
        status: 'online',
        lastUpdated: new Date().toISOString(),
        retryCount: 0,
        error: undefined
      });
      
    } catch (error) {
      // Check if component is still mounted and not aborted before setting error state
      if (!isMountedRef.current || signal.aborted) return;
      
      const safeSetStatus = (updater: (prev: ServiceStatus) => ServiceStatus) => {
        if (isMountedRef.current && !signal.aborted) {
          try {
            setStatus(updater);
          } catch (stateError) {
            // Silently ignore state update errors
            return;
          }
        }
      };
      
      safeSetStatus(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        retryCount: prev.retryCount + 1
      }));
    } finally {
      // Clean up the abort controller
      abortControllerRef.current = null;
    }
  }, []); // Empty dependency array to prevent infinite re-renders

  const startPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Only start if component is still mounted
    if (!isMountedRef.current) return;
    
    // Initial check
    checkService();
    
    // Set up polling
    intervalRef.current = setInterval(() => {
      if (isMountedRef.current) {
        checkService();
      }
    }, pollInterval);
  }, [pollInterval]); // Remove checkService from dependencies to prevent infinite loop

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
    // Abort any ongoing operations
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const forceRefresh = useCallback(() => {
    if (!isMountedRef.current) return;
    
    stopPolling();
    
    // Use safe state update
    const safeSetStatus = (updater: (prev: ServiceStatus) => ServiceStatus) => {
      if (isMountedRef.current) {
        try {
          setStatus(updater);
        } catch (error) {
          // Silently ignore state update errors
          return;
        }
      }
    };
    
    safeSetStatus(prev => ({ ...prev, retryCount: 0 }));
    checkService();
    startPolling();
  }, [stopPolling, startPolling]); // Remove checkService from dependencies

  const reset = useCallback(() => {
    stopPolling();
    setStatus({
      status: 'offline',
      retryCount: 0,
      error: undefined,
      lastUpdated: undefined,
      nextRetryIn: undefined
    });
  }, [stopPolling]);

  useEffect(() => {
    isMountedRef.current = true;
    
    // Add a longer delay to ensure component is fully mounted and stable
    const timeoutId = setTimeout(() => {
      if (isMountedRef.current) {
        startPolling();
      }
    }, 200); // Increased delay to 200ms
    
    return () => {
      clearTimeout(timeoutId);
      isMountedRef.current = false;
      // Abort any ongoing operations before stopping polling
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      stopPolling();
    };
  }, []); // Empty dependency array - only run once on mount

  return {
    ...status,
    isOnline: status.status === 'online',
    isOffline: status.status === 'offline',
    isConnecting: status.status === 'connecting',
    hasError: status.status === 'error',
    forceRefresh,
    reset,
    startPolling,
    stopPolling
  };
};
