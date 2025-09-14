/**
 * useHydrationDebug Hook
 * 
 * A React hook for debugging hydration issues in components
 */

import { useEffect, useRef, useState } from 'react';

import { checkHydrationIssues, getHydrationReport, clearHydrationWarnings } from '../utils/hydration-debug';

interface HydrationDebugOptions {
  enabled?: boolean;
  componentName?: string;
  logOnMount?: boolean;
  logOnUpdate?: boolean;
}

export function useHydrationDebug(options: HydrationDebugOptions = {}) {
  const {
    enabled = process.env.NODE_ENV === 'development',
    componentName = 'Unknown',
    logOnMount = true,
    logOnUpdate = false
  } = options;

  const elementRef = useRef<HTMLElement>(null);
  const [isClient, setIsClient] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);

  // Track client-side mounting
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Check for hydration issues on mount
  useEffect(() => {
    if (!enabled || !isClient || !logOnMount) return;

    const timeoutId = setTimeout(() => {
      if (elementRef.current) {
        checkHydrationIssues(componentName, elementRef.current);
        const report = getHydrationReport();
        if (report !== '✅ No hydration issues detected') {
          setWarnings(prev => [...prev, report]);
        }
      }
    }, 100); // Small delay to ensure DOM is ready

    return () => clearTimeout(timeoutId);
  }, [enabled, isClient, componentName, logOnMount]);

  // Check for hydration issues on updates
  useEffect(() => {
    if (!enabled || !isClient || !logOnUpdate) return;

    const timeoutId = setTimeout(() => {
      if (elementRef.current) {
        checkHydrationIssues(componentName, elementRef.current);
      }
    }, 100);

    return () => clearTimeout(timeoutId);
  });

  // Clear warnings function
  const clearWarnings = () => {
    clearHydrationWarnings();
    setWarnings([]);
  };

  // Get current report
  const getReport = () => {
    return getHydrationReport();
  };

  return {
    elementRef,
    isClient,
    warnings,
    clearWarnings,
    getReport,
    isHydrated: isClient
  };
}

/**
 * Hook to detect if component is running on client side
 */
export function useIsClient() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
}

/**
 * Hook to safely access window object
 */
export function useWindow() {
  const [windowObj, setWindowObj] = useState<Window | null>(null);

  useEffect(() => {
    setWindowObj(window);
  }, []);

  return windowObj;
}

/**
 * Hook to safely access document object
 */
export function useDocument() {
  const [documentObj, setDocumentObj] = useState<Document | null>(null);

  useEffect(() => {
    setDocumentObj(document);
  }, []);

  return documentObj;
}
