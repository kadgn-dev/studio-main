"use client"

import { advancedAnalyticsService } from './advanced-analytics-service';

export interface MobileAnalyticsConfig {
  enableOfflineMode: boolean;
  cacheDuration: number; // in minutes
  maxCacheSize: number; // in MB
  enablePushNotifications: boolean;
  enableHapticFeedback: boolean;
  enableGestureControls: boolean;
  chartAnimation: boolean;
  dataRefreshInterval: number; // in seconds
  enableBackgroundSync: boolean;
  compressionLevel: 'low' | 'medium' | 'high';
}

export interface MobileAnalyticsWidget {
  id: string;
  type: 'chart' | 'metric' | 'list' | 'gauge' | 'progress';
  title: string;
  data: Record<string, unknown>;
  size: 'small' | 'medium' | 'large';
  priority: 'low' | 'medium' | 'high';
  refreshInterval: number;
  lastUpdated: string;
  isVisible: boolean;
}

export interface MobileAnalyticsLayout {
  widgets: MobileAnalyticsWidget[];
  columns: number;
  rows: number;
  spacing: number;
  padding: number;
  orientation: 'portrait' | 'landscape';
  deviceType: 'mobile' | 'tablet' | 'desktop';
}

export interface MobileAnalyticsCache {
  data: Map<string, { value: Record<string, unknown>; timestamp: number; ttl: number }>;
  size: number;
  maxSize: number;
  lastCleanup: string;
}

export interface MobileAnalyticsGesture {
  type: 'swipe' | 'pinch' | 'tap' | 'longPress' | 'doubleTap';
  direction?: 'left' | 'right' | 'up' | 'down';
  threshold: number;
  action: string;
  enabled: boolean;
}

class MobileAnalyticsService {
  private static instance: MobileAnalyticsService;
  private cache: MobileAnalyticsCache;
  private config: MobileAnalyticsConfig;
  private layout: MobileAnalyticsLayout;
  private gestures: MobileAnalyticsGesture[];
  private subscribers: Map<string, Set<(data: MobileAnalyticsWidget | MobileAnalyticsEvent) => void>> = new Map();
  private refreshIntervals: Map<string, NodeJS.Timeout> = new Map();
  private isOnline: boolean = true;
  private backgroundSyncEnabled: boolean = false;

  private constructor() {
    this.config = {
      enableOfflineMode: true,
      cacheDuration: 5, // 5 minutes
      maxCacheSize: 50, // 50 MB
      enablePushNotifications: true,
      enableHapticFeedback: true,
      enableGestureControls: true,
      chartAnimation: true,
      dataRefreshInterval: 30, // 30 seconds
      enableBackgroundSync: true,
      compressionLevel: 'medium'
    };

    this.cache = {
      data: new Map(),
      size: 0,
      maxSize: this.config.maxCacheSize * 1024 * 1024, // Convert to bytes
      lastCleanup: new Date().toISOString()
    };

    this.layout = {
      widgets: [],
      columns: 1,
      rows: 1,
      spacing: 16,
      padding: 16,
      orientation: 'portrait',
      deviceType: 'mobile'
    };

    this.gestures = [
      {
        type: 'swipe',
        direction: 'left',
        threshold: 50,
        action: 'next_tab',
        enabled: true
      },
      {
        type: 'swipe',
        direction: 'right',
        threshold: 50,
        action: 'previous_tab',
        enabled: true
      },
      {
        type: 'pinch',
        threshold: 0.1,
        action: 'zoom_chart',
        enabled: true
      },
      {
        type: 'longPress',
        threshold: 500,
        action: 'show_details',
        enabled: true
      },
      {
        type: 'doubleTap',
        threshold: 300,
        action: 'refresh_data',
        enabled: true
      }
    ];

    this.initializeService();
  }

  public static getInstance(): MobileAnalyticsService {
    if (!MobileAnalyticsService.instance) {
      MobileAnalyticsService.instance = new MobileAnalyticsService();
    }
    return MobileAnalyticsService.instance;
  }

  private async initializeService() {
    try {
      // Load configuration from localStorage
      this.loadConfiguration();
      
      // Initialize cache
      this.initializeCache();
      
      // Set up online/offline detection
      this.setupConnectivityDetection();
      
      // Initialize background sync
      if (this.config.enableBackgroundSync) {
        this.enableBackgroundSync();
      }
      
      // Set up gesture controls
      if (this.config.enableGestureControls) {
        this.setupGestureControls();
      }
      
      // Initialize push notifications
      if (this.config.enablePushNotifications) {
        this.initializePushNotifications();
      }
    } catch (error) {
      console.error('Failed to initialize mobile analytics service:', error);
    }
  }

  // Configuration Management
  public getConfiguration(): MobileAnalyticsConfig {
    return this.config;
  }

  public updateConfiguration(updates: Partial<MobileAnalyticsConfig>): void {
    this.config = { ...this.config, ...updates };
    this.saveConfiguration();
    this.notifySubscribers('configuration_updated', this.config);
  }

  private loadConfiguration(): void {
    try {
      const stored = localStorage.getItem('mobile-analytics-config');
      if (stored) {
        this.config = { ...this.config, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Failed to load mobile analytics configuration:', error);
    }
  }

  private saveConfiguration(): void {
    try {
      localStorage.setItem('mobile-analytics-config', JSON.stringify(this.config));
    } catch (error) {
      console.error('Failed to save mobile analytics configuration:', error);
    }
  }

  // Layout Management
  public getLayout(): MobileAnalyticsLayout {
    return this.layout;
  }

  public updateLayout(updates: Partial<MobileAnalyticsLayout>): void {
    this.layout = { ...this.layout, ...updates };
    this.notifySubscribers('layout_updated', this.layout);
  }

  public addWidget(widget: MobileAnalyticsWidget): void {
    this.layout.widgets.push(widget);
    this.updateLayout({});
  }

  public removeWidget(widgetId: string): void {
    this.layout.widgets = this.layout.widgets.filter(w => w.id !== widgetId);
    this.updateLayout({});
  }

  public updateWidget(widgetId: string, updates: Partial<MobileAnalyticsWidget>): void {
    const widgetIndex = this.layout.widgets.findIndex(w => w.id === widgetId);
    if (widgetIndex !== -1) {
      this.layout.widgets[widgetIndex] = { ...this.layout.widgets[widgetIndex], ...updates };
      this.updateLayout({});
    }
  }

  // Cache Management
  private initializeCache(): void {
    try {
      const stored = localStorage.getItem('mobile-analytics-cache');
      if (stored) {
        const cacheData = JSON.parse(stored);
        this.cache.data = new Map(cacheData.data);
        this.cache.size = cacheData.size || 0;
        this.cache.lastCleanup = cacheData.lastCleanup || new Date().toISOString();
      }
    } catch (error) {
      console.error('Failed to load mobile analytics cache:', error);
    }
  }

  private saveCache(): void {
    try {
      const cacheData = {
        data: Array.from(this.cache.data.entries()),
        size: this.cache.size,
        lastCleanup: this.cache.lastCleanup
      };
      localStorage.setItem('mobile-analytics-cache', JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to save mobile analytics cache:', error);
    }
  }

  public getCachedData(key: string): Record<string, unknown> | null {
    const cached = this.cache.data.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.value;
    }
    this.cache.data.delete(key);
    return null;
  }

  public setCachedData(key: string, value: Record<string, unknown>, ttl: number = this.config.cacheDuration * 60 * 1000): void {
    const dataSize = JSON.stringify(value).length;
    
    // Check if adding this data would exceed max cache size
    if (this.cache.size + dataSize > this.cache.maxSize) {
      this.cleanupCache();
    }
    
    this.cache.data.set(key, {
      value,
      timestamp: Date.now(),
      ttl
    });
    
    this.cache.size += dataSize;
    this.saveCache();
  }

  private cleanupCache(): void {
    const now = Date.now();
    const entries = Array.from(this.cache.data.entries());
    
    // Remove expired entries
    entries.forEach(([key, data]) => {
      if (now - data.timestamp >= data.ttl) {
        this.cache.data.delete(key);
        this.cache.size -= JSON.stringify(data.value).length;
      }
    });
    
    // If still over limit, remove oldest entries
    if (this.cache.size > this.cache.maxSize) {
      const sortedEntries = entries
        .filter(([key]) => this.cache.data.has(key))
        .sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      for (const [key, data] of sortedEntries) {
        this.cache.data.delete(key);
        this.cache.size -= JSON.stringify(data.value).length;
        
        if (this.cache.size <= this.cache.maxSize * 0.8) {
          break;
        }
      }
    }
    
    this.cache.lastCleanup = new Date().toISOString();
    this.saveCache();
  }

  // Mobile-Optimized Data Fetching
  public async getMobileMLModelPerformance(): Promise<Record<string, unknown>> {
    const cacheKey = 'mobile_ml_models';
    const cached = this.getCachedData(cacheKey);
    if (cached && this.isOnline) {
      return cached;
    }

    try {
      const data = await advancedAnalyticsService.getMLModelPerformance();
      const mobileData = this.optimizeForMobile(data, 'ml_models');
      this.setCachedData(cacheKey, mobileData);
      return mobileData;
    } catch (error) {
      console.error('Failed to get mobile ML model performance:', error);
      return this.getCachedData(cacheKey) || [];
    }
  }

  public async getMobileStrategyAnalytics(): Promise<Record<string, unknown>> {
    const cacheKey = 'mobile_strategies';
    const cached = this.getCachedData(cacheKey);
    if (cached && this.isOnline) {
      return cached;
    }

    try {
      const data = await advancedAnalyticsService.getTradingStrategyAnalytics();
      const mobileData = this.optimizeForMobile(data, 'strategies');
      this.setCachedData(cacheKey, mobileData);
      return mobileData;
    } catch (error) {
      console.error('Failed to get mobile strategy analytics:', error);
      return this.getCachedData(cacheKey) || [];
    }
  }

  public async getMobileMarketRegime(): Promise<Record<string, unknown>> {
    const cacheKey = 'mobile_market_regime';
    const cached = this.getCachedData(cacheKey);
    if (cached && this.isOnline) {
      return cached;
    }

    try {
      const data = await advancedAnalyticsService.getMarketRegimeDetection();
      const mobileData = this.optimizeForMobile(data, 'market_regime');
      this.setCachedData(cacheKey, mobileData);
      return mobileData;
    } catch (error) {
      console.error('Failed to get mobile market regime:', error);
      return this.getCachedData(cacheKey) || null;
    }
  }

  public async getMobilePredictiveAnalytics(): Promise<Record<string, unknown>> {
    const cacheKey = 'mobile_predictive';
    const cached = this.getCachedData(cacheKey);
    if (cached && this.isOnline) {
      return cached;
    }

    try {
      const data = await advancedAnalyticsService.getPredictiveAnalytics();
      const mobileData = this.optimizeForMobile(data, 'predictive');
      this.setCachedData(cacheKey, mobileData);
      return mobileData;
    } catch (error) {
      console.error('Failed to get mobile predictive analytics:', error);
      return this.getCachedData(cacheKey) || null;
    }
  }

  public async getMobileAnomalyDetection(): Promise<Record<string, unknown>> {
    const cacheKey = 'mobile_anomalies';
    const cached = this.getCachedData(cacheKey);
    if (cached && this.isOnline) {
      return cached;
    }

    try {
      const data = await advancedAnalyticsService.getAnomalyDetection();
      const mobileData = this.optimizeForMobile(data, 'anomalies');
      this.setCachedData(cacheKey, mobileData);
      return mobileData;
    } catch (error) {
      console.error('Failed to get mobile anomaly detection:', error);
      return this.getCachedData(cacheKey) || null;
    }
  }

  public async getMobileRecommendations(): Promise<Record<string, unknown>> {
    const cacheKey = 'mobile_recommendations';
    const cached = this.getCachedData(cacheKey);
    if (cached && this.isOnline) {
      return cached;
    }

    try {
      const data = await advancedAnalyticsService.getOptimizationRecommendations();
      const mobileData = this.optimizeForMobile(data, 'recommendations');
      this.setCachedData(cacheKey, mobileData);
      return mobileData;
    } catch (error) {
      console.error('Failed to get mobile recommendations:', error);
      return this.getCachedData(cacheKey) || null;
    }
  }

  // Data Optimization for Mobile
  private optimizeForMobile(data: Record<string, unknown>, type: string): Record<string, unknown> {
    switch (type) {
      case 'ml_models':
        return (data as Array<Record<string, unknown>>).map((model: Record<string, unknown>) => ({
          id: model.modelId,
          name: model.modelName,
          type: model.modelType,
          version: model.version,
          accuracy: Math.round(model.performance.accuracy * 100) / 100,
          sharpeRatio: Math.round(model.performance.sharpeRatio * 100) / 100,
          totalReturn: Math.round(model.performance.totalReturn * 100) / 100,
          maxDrawdown: Math.round(model.performance.maxDrawdown * 100) / 100,
          isActive: model.isActive,
          lastUpdated: model.lastUpdated
        }));

      case 'strategies':
        return (data as Array<Record<string, unknown>>).map((strategy: Record<string, unknown>) => ({
          id: strategy.strategyId,
          name: strategy.strategyName,
          type: strategy.strategyType,
          winRate: Math.round(strategy.performance.winRate * 100) / 100,
          sharpeRatio: Math.round(strategy.performance.sharpeRatio * 100) / 100,
          totalReturn: Math.round(strategy.performance.totalReturn * 100) / 100,
          maxDrawdown: Math.round(strategy.performance.maxDrawdown * 100) / 100,
          totalTrades: strategy.performance.totalTrades,
          lastUpdated: strategy.lastUpdated
        }));

      case 'market_regime':
        return {
          currentRegime: data.currentRegime,
          confidence: Math.round(data.confidence * 100) / 100,
          duration: data.regimeDuration,
          lastTransition: data.lastTransition
        };

      case 'predictive':
        return {
          pricePredictions: data.pricePredictions?.slice(0, 3) || [], // Limit to 3 predictions
          marketSentiment: {
            overall: Math.round(data.marketSentiment.overall * 100) / 100,
            trend: data.marketSentiment.trend
          },
          lastUpdated: data.lastUpdated
        };

      case 'anomalies':
        return {
          anomalies: data.anomalies?.slice(0, 10) || [], // Limit to 10 anomalies
          totalAnomalies: data.anomalies?.length || 0,
          accuracy: Math.round(data.detectionMetrics.accuracy * 100) / 100,
          lastScan: data.lastScan
        };

      case 'recommendations':
        return {
          recommendations: data.recommendations?.slice(0, 5) || [], // Limit to 5 recommendations
          totalRecommendations: data.recommendations?.length || 0,
          estimatedImpact: Math.round(data.estimatedImpact * 100) / 100,
          lastGenerated: data.lastGenerated
        };

      default:
        return data;
    }
  }

  // Gesture Controls
  private setupGestureControls(): void {
    // This would be implemented with touch event listeners
    // For now, we'll just set up the structure
    console.log('Gesture controls initialized');
  }

  public handleGesture(gesture: MobileAnalyticsGesture, event: Record<string, unknown>): void {
    if (!gesture.enabled) return;

    switch (gesture.action) {
      case 'next_tab':
        this.notifySubscribers('gesture_next_tab', {});
        break;
      case 'previous_tab':
        this.notifySubscribers('gesture_previous_tab', {});
        break;
      case 'zoom_chart':
        this.notifySubscribers('gesture_zoom_chart', { scale: event.scale });
        break;
      case 'show_details':
        this.notifySubscribers('gesture_show_details', { target: event.target });
        break;
      case 'refresh_data':
        this.refreshAllData();
        break;
    }
  }

  // Push Notifications
  private async initializePushNotifications(): Promise<void> {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  public async sendPushNotification(title: string, body: string, data?: Record<string, unknown>): Promise<void> {
    if (!this.config.enablePushNotifications) return;

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        data,
        icon: '/favicon.ico',
        badge: '/favicon.ico'
      });
    }
  }

  // Background Sync
  private enableBackgroundSync(): void {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => {
        this.backgroundSyncEnabled = true;
        console.log('Background sync enabled');
      });
    }
  }

  // Connectivity Detection
  private setupConnectivityDetection(): void {
    this.isOnline = navigator.onLine;
    
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notifySubscribers('connectivity_changed', { online: true });
      this.refreshAllData();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notifySubscribers('connectivity_changed', { online: false });
    });
  }

  // Data Refresh
  public async refreshAllData(): Promise<void> {
    try {
      await Promise.all([
        this.getMobileMLModelPerformance(),
        this.getMobileStrategyAnalytics(),
        this.getMobileMarketRegime(),
        this.getMobilePredictiveAnalytics(),
        this.getMobileAnomalyDetection(),
        this.getMobileRecommendations()
      ]);
      
      this.notifySubscribers('data_refreshed', {});
    } catch (error) {
      console.error('Failed to refresh mobile analytics data:', error);
    }
  }

  // Haptic Feedback
  public triggerHapticFeedback(type: 'light' | 'medium' | 'heavy' = 'light'): void {
    if (!this.config.enableHapticFeedback) return;

    if ('vibrate' in navigator) {
      switch (type) {
        case 'light':
          navigator.vibrate(10);
          break;
        case 'medium':
          navigator.vibrate(50);
          break;
        case 'heavy':
          navigator.vibrate(100);
          break;
      }
    }
  }

  // Subscription System
  public subscribe(event: string, callback: (data: MobileAnalyticsWidget | MobileAnalyticsEvent) => void): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set());
    }
    this.subscribers.get(event)!.add(callback);

    return () => {
      const subscribers = this.subscribers.get(event);
      if (subscribers) {
        subscribers.delete(callback);
      }
    };
  }

  private notifySubscribers(event: string, data: MobileAnalyticsWidget | MobileAnalyticsEvent): void {
    const subscribers = this.subscribers.get(event);
    if (subscribers) {
      subscribers.forEach(callback => callback(data));
    }
  }

  // Utility Methods
  public getCacheStatus(): { size: number; maxSize: number; entries: number; lastCleanup: string } {
    return {
      size: this.cache.size,
      maxSize: this.cache.maxSize,
      entries: this.cache.data.size,
      lastCleanup: this.cache.lastCleanup
    };
  }

  public clearCache(): void {
    this.cache.data.clear();
    this.cache.size = 0;
    this.saveCache();
  }

  public isOfflineMode(): boolean {
    return !this.isOnline && this.config.enableOfflineMode;
  }

  public getOptimizedLayout(deviceType: 'mobile' | 'tablet' | 'desktop', orientation: 'portrait' | 'landscape'): MobileAnalyticsLayout {
    const baseLayout = { ...this.layout };
    
    switch (deviceType) {
      case 'mobile':
        baseLayout.columns = orientation === 'portrait' ? 1 : 2;
        baseLayout.rows = orientation === 'portrait' ? 6 : 3;
        baseLayout.spacing = 8;
        baseLayout.padding = 12;
        break;
      case 'tablet':
        baseLayout.columns = orientation === 'portrait' ? 2 : 3;
        baseLayout.rows = orientation === 'portrait' ? 4 : 3;
        baseLayout.spacing = 12;
        baseLayout.padding = 16;
        break;
      case 'desktop':
        baseLayout.columns = 4;
        baseLayout.rows = 3;
        baseLayout.spacing = 16;
        baseLayout.padding = 20;
        break;
    }
    
    baseLayout.orientation = orientation;
    baseLayout.deviceType = deviceType;
    
    return baseLayout;
  }
}

export const mobileAnalyticsService = MobileAnalyticsService.getInstance();
