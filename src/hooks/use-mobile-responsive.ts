"use client"

import { useState, useEffect, useCallback } from 'react';

interface MobileBreakpoints {
  xs: number;    // 0px
  sm: number;    // 640px
  md: number;    // 768px
  lg: number;    // 1024px
  xl: number;    // 1280px
  '2xl': number; // 1536px
}

interface MobileState {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  screenSize: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  orientation: 'portrait' | 'landscape';
  touchDevice: boolean;
  viewport: {
    width: number;
    height: number;
  };
}

const breakpoints: MobileBreakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

export const useMobileResponsive = () => {
  const [mobileState, setMobileState] = useState<MobileState>({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    screenSize: 'lg',
    orientation: 'landscape',
    touchDevice: false,
    viewport: {
      width: 1024,
      height: 768
    }
  });

  const updateMobileState = useCallback(() => {
    if (typeof window === 'undefined') return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // Determine screen size
    let screenSize: MobileState['screenSize'] = 'xs';
    if (width >= breakpoints['2xl']) screenSize = '2xl';
    else if (width >= breakpoints.xl) screenSize = 'xl';
    else if (width >= breakpoints.lg) screenSize = 'lg';
    else if (width >= breakpoints.md) screenSize = 'md';
    else if (width >= breakpoints.sm) screenSize = 'sm';
    else screenSize = 'xs';

    // Determine device type
    const isMobile = width < breakpoints.md;
    const isTablet = width >= breakpoints.md && width < breakpoints.lg;
    const isDesktop = width >= breakpoints.lg;

    // Determine orientation
    const orientation: MobileState['orientation'] = width > height ? 'landscape' : 'portrait';

    // Detect touch device
    const touchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    setMobileState({
      isMobile,
      isTablet,
      isDesktop,
      screenSize,
      orientation,
      touchDevice,
      viewport: { width, height }
    });
  }, []);

  useEffect(() => {
    // Initial state
    updateMobileState();

    // Listen for resize events
    const handleResize = () => {
      updateMobileState();
    };

    // Listen for orientation changes
    const handleOrientationChange = () => {
      // Small delay to ensure accurate dimensions after orientation change
      setTimeout(updateMobileState, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, [updateMobileState]);

  // Utility functions
  const isBreakpoint = useCallback((breakpoint: keyof MobileBreakpoints): boolean => {
    return mobileState.viewport.width >= breakpoints[breakpoint];
  }, [mobileState.viewport.width]);

  const isBreakpointDown = useCallback((breakpoint: keyof MobileBreakpoints): boolean => {
    return mobileState.viewport.width < breakpoints[breakpoint];
  }, [mobileState.viewport.width]);

  const isBreakpointBetween = useCallback((
    min: keyof MobileBreakpoints, 
    max: keyof MobileBreakpoints
  ): boolean => {
    const width = mobileState.viewport.width;
    return width >= breakpoints[min] && width < breakpoints[max];
  }, [mobileState.viewport.width]);

  // Mobile-specific utilities
  const getMobileColumns = useCallback((): number => {
    if (mobileState.isMobile) {
      return mobileState.orientation === 'portrait' ? 1 : 2;
    }
    if (mobileState.isTablet) {
      return mobileState.orientation === 'portrait' ? 2 : 3;
    }
    return 4; // Desktop
  }, [mobileState.isMobile, mobileState.isTablet, mobileState.orientation]);

  const getMobileSpacing = useCallback((): string => {
    if (mobileState.isMobile) return 'space-y-3';
    if (mobileState.isTablet) return 'space-y-4';
    return 'space-y-6';
  }, [mobileState.isMobile, mobileState.isTablet]);

  const getMobilePadding = useCallback((): string => {
    if (mobileState.isMobile) return 'p-3';
    if (mobileState.isTablet) return 'p-4';
    return 'p-6';
  }, [mobileState.isMobile, mobileState.isTablet]);

  const getMobileTextSize = useCallback((baseSize: string): string => {
    if (mobileState.isMobile) {
      switch (baseSize) {
        case 'text-xs': return 'text-xs';
        case 'text-sm': return 'text-xs';
        case 'text-base': return 'text-sm';
        case 'text-lg': return 'text-base';
        case 'text-xl': return 'text-lg';
        case 'text-2xl': return 'text-xl';
        default: return baseSize;
      }
    }
    return baseSize;
  }, [mobileState.isMobile]);

  const shouldShowMobileMenu = useCallback((): boolean => {
    return mobileState.isMobile || (mobileState.isTablet && mobileState.orientation === 'portrait');
  }, [mobileState.isMobile, mobileState.isTablet, mobileState.orientation]);

  const getMobileCardLayout = useCallback((): string => {
    if (mobileState.isMobile) {
      return mobileState.orientation === 'portrait' 
        ? 'grid-cols-1' 
        : 'grid-cols-2';
    }
    if (mobileState.isTablet) {
      return mobileState.orientation === 'portrait' 
        ? 'grid-cols-2' 
        : 'grid-cols-3';
    }
    return 'grid-cols-4';
  }, [mobileState.isMobile, mobileState.isTablet, mobileState.orientation]);

  return {
    ...mobileState,
    isBreakpoint,
    isBreakpointDown,
    isBreakpointBetween,
    getMobileColumns,
    getMobileSpacing,
    getMobilePadding,
    getMobileTextSize,
    shouldShowMobileMenu,
    getMobileCardLayout,
    breakpoints
  };
};