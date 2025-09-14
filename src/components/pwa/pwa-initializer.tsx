"use client"

import type React from 'react';
import { useEffect } from 'react';

import { pwaService } from '@/services/pwa-service';

export const PWAInitializer: React.FC = () => {
  useEffect(() => {
    // PWA service is already initialized in constructor
    if (typeof window !== 'undefined') {
      // Check for updates periodically
      const updateInterval = setInterval(() => {
        try {
          pwaService.checkForUpdates();
        } catch (error) {
          console.warn('PWA update check failed:', error);
        }
      }, 60000); // Check every minute

      return () => {
        clearInterval(updateInterval);
      };
    }
  }, []);

  return null; // This component doesn't render anything
};
