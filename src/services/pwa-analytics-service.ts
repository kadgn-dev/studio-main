"use client"

interface PWAAnalyticsEvent {
  eventType: 'install' | 'uninstall' | 'update' | 'offline' | 'online' | 'background_sync' | 'push_notification' | 'cache_hit' | 'cache_miss';
  timestamp: string;
  data?: Record<string, unknown>;
}

interface PWAPerformanceMetrics {
  installTime: number;
  loadTime: number;
  cacheHitRate: number;
  offlineUsage: number;
  backgroundSyncSuccess: number;
  pushNotificationDelivery: number;
  userEngagement: number;
}

class PWAAnalyticsService {
  private events: PWAAnalyticsEvent[] = [];
  private metrics: Partial<PWAPerformanceMetrics> = {};
  private eventListeners: { [key: string]: ((data: PWAAnalyticsEvent) => void)[] } = {};

  constructor() {
    this.loadStoredData();
    this.setupEventListeners();
  }

  private loadStoredData() {
    try {
      const storedEvents = localStorage.getItem('pwa_analytics_events');
      if (storedEvents) {
        this.events = JSON.parse(storedEvents);
      }

      const storedMetrics = localStorage.getItem('pwa_analytics_metrics');
      if (storedMetrics) {
        this.metrics = JSON.parse(storedMetrics);
      }
    } catch (error) {
      console.error('Failed to load PWA analytics data:', error);
    }
  }

  private saveData() {
    try {
      localStorage.setItem('pwa_analytics_events', JSON.stringify(this.events));
      localStorage.setItem('pwa_analytics_metrics', JSON.stringify(this.metrics));
    } catch (error) {
      console.error('Failed to save PWA analytics data:', error);
    }
  }

  private setupEventListeners() {
    // Track online/offline events
    window.addEventListener('online', () => {
      this.trackEvent('online');
    });

    window.addEventListener('offline', () => {
      this.trackEvent('offline');
    });

    // Track page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.trackEvent('background_sync', { timestamp: new Date().toISOString() });
      }
    });

    // Track performance metrics
    if ('performance' in window) {
      window.addEventListener('load', () => {
        const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
        this.updateMetrics({ loadTime });
      });
    }
  }

  public trackEvent(eventType: PWAAnalyticsEvent['eventType'], data?: Record<string, unknown>) {
    const event: PWAAnalyticsEvent = {
      eventType,
      timestamp: new Date().toISOString(),
      data
    };

    this.events.push(event);
    
    // Keep only last 1000 events
    if (this.events.length > 1000) {
      this.events = this.events.slice(-1000);
    }

    this.saveData();
    this.emit('event_tracked', event);
  }

  public updateMetrics(updates: Partial<PWAPerformanceMetrics>) {
    this.metrics = { ...this.metrics, ...updates };
    this.saveData();
    this.emit('metrics_updated', this.metrics);
  }

  public getAnalytics() {
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const recentEvents = this.events.filter(event => 
      new Date(event.timestamp) > last24Hours
    );

    const weeklyEvents = this.events.filter(event => 
      new Date(event.timestamp) > last7Days
    );

    const eventCounts = recentEvents.reduce((acc, event) => {
      acc[event.eventType] = (acc[event.eventType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const cacheEvents = recentEvents.filter(e => 
      e.eventType === 'cache_hit' || e.eventType === 'cache_miss'
    );
    const cacheHitRate = cacheEvents.length > 0 
      ? (eventCounts.cache_hit || 0) / cacheEvents.length 
      : 0;

    return {
      events: {
        total: this.events.length,
        last24Hours: recentEvents.length,
        last7Days: weeklyEvents.length,
        byType: eventCounts
      },
      metrics: {
        ...this.metrics,
        cacheHitRate: Math.round(cacheHitRate * 100) / 100
      },
      trends: this.calculateTrends(),
      recommendations: this.generateRecommendations()
    };
  }

  private calculateTrends() {
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const previous24Hours = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    const recentEvents = this.events.filter(event => 
      new Date(event.timestamp) > last24Hours
    );

    const previousEvents = this.events.filter(event => {
      const eventTime = new Date(event.timestamp);
      return eventTime > previous24Hours && eventTime <= last24Hours;
    });

    const recentCount = recentEvents.length;
    const previousCount = previousEvents.length;
    const trend = previousCount > 0 
      ? ((recentCount - previousCount) / previousCount) * 100 
      : 0;

    return {
      eventTrend: Math.round(trend * 100) / 100,
      isIncreasing: trend > 0,
      isDecreasing: trend < 0,
      isStable: Math.abs(trend) < 5
    };
  }

  private generateRecommendations() {
    const analytics = this.getAnalytics();
    const recommendations = [];

    if (analytics.metrics.cacheHitRate < 0.7) {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        message: 'Low cache hit rate detected. Consider optimizing cache strategies.',
        action: 'Review cache configuration and update cache policies'
      });
    }

    if (analytics.events.last24Hours < 10) {
      recommendations.push({
        type: 'engagement',
        priority: 'medium',
        message: 'Low user engagement detected. Consider improving PWA features.',
        action: 'Add more interactive features or improve offline capabilities'
      });
    }

    if (analytics.trends.isDecreasing) {
      recommendations.push({
        type: 'usage',
        priority: 'medium',
        message: 'Decreasing usage trend detected. Monitor for issues.',
        action: 'Check for bugs or performance issues'
      });
    }

    return recommendations;
  }

  public subscribe(eventType: string, listener: (data: PWAAnalyticsEvent) => void) {
    if (!this.eventListeners[eventType]) {
      this.eventListeners[eventType] = [];
    }
    this.eventListeners[eventType].push(listener);

    return () => {
      this.eventListeners[eventType] = this.eventListeners[eventType].filter(
        l => l !== listener
      );
    };
  }

  private emit(eventType: string, data?: PWAAnalyticsEvent) {
    if (this.eventListeners[eventType]) {
      this.eventListeners[eventType].forEach(listener => listener(data));
    }
  }

  public clearData() {
    this.events = [];
    this.metrics = {};
    localStorage.removeItem('pwa_analytics_events');
    localStorage.removeItem('pwa_analytics_metrics');
    this.emit('data_cleared');
  }

  public exportData() {
    return {
      events: this.events,
      metrics: this.metrics,
      analytics: this.getAnalytics(),
      exportedAt: new Date().toISOString()
    };
  }
}

export const pwaAnalyticsService = new PWAAnalyticsService();
