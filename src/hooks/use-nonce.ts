import { useEffect, useState } from 'react';

/**
 * Hook to get the nonce for CSP compliance
 * This should be used when you need to add nonce to inline scripts or styles
 */
export function useNonce(): string | null {
  const [nonce, setNonce] = useState<string | null>(null);

  useEffect(() => {
    // Try to get nonce from window object (set by layout.tsx)
    if (typeof window !== 'undefined' && (window as any).__NONCE__) {
      setNonce((window as any).__NONCE__);
    }
  }, []);

  return nonce;
}

/**
 * Hook to get nonce for server-side rendering
 * This should be used in server components
 */
export function getServerNonce(): string | null {
  if (typeof window !== 'undefined') {
    return (window as any).__NONCE__ || null;
  }
  return null;
}
