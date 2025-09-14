/**
 * Production Analytics Integration
 * Provides comprehensive analytics and monitoring for production deployment
 */

interface AnalyticsEvent {
  event: string;
  properties?: Record<string, unknown>;
  timestamp?: string;
  userId?: string;
  sessionId?: string;
}

interface PerformanceMetrics {
  pageLoad: number;
  apiResponseTime: number;
  errorRate: number;
  userEngagement: number;
}

class AnalyticsService {
  private static instance: AnalyticsService;
  private events: AnalyticsEvent[] = [];
  private sessionId: string;
  private userId?: string;
  private isEnabled: boolean;

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.isEnabled = process.env.NODE_ENV === 'production' && !!process.env.NEXT_PUBLIC_ANALYTICS_ID;
    
    if (this.isEnabled) {
      this.initializeAnalytics();
    }
  }

  public static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeAnalytics(): void {
    // Initialize Google Analytics or other analytics service
    if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_ANALYTICS_ID) {
      // Google Analytics 4 initialization
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_ANALYTICS_ID}`;
      document.head.appendChild(script);

      // Initialize gtag
      (window as any).dataLayer = (window as any).dataLayer || [];
      function gtag(...args: any[]) {
        (window as any).dataLayer.push(args);
      }
      (window as any).gtag = gtag;
      
      gtag('js', new Date());
      gtag('config', process.env.NEXT_PUBLIC_ANALYTICS_ID, {
        page_title: 'NeuraTradic Dashboard',
        page_location: window.location.href,
        custom_map: {
          'custom_parameter_1': 'bot_status',
          'custom_parameter_2': 'trading_mode'
        }
      });
    }
  }

  public track(event: string, properties?: Record<string, unknown>): void {
    const analyticsEvent: AnalyticsEvent = {
      event,
      properties: {
        ...properties,
        sessionId: this.sessionId,
        timestamp: new Date().toISOString(),
        url: typeof window !== 'undefined' ? window.location.href : undefined,
        userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined
      },
      userId: this.userId,
      sessionId: this.sessionId
    };

    this.events.push(analyticsEvent);

    // Send to analytics service
    if (this.isEnabled && typeof window !== 'undefined') {
      this.sendToAnalytics(analyticsEvent);
    }

    // Log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Analytics Event:', analyticsEvent);
    }
  }

  private sendToAnalytics(event: AnalyticsEvent): void {
    try {
      // Google Analytics 4
      if ((window as any).gtag) {
        (window as any).gtag('event', event.event, {
          event_category: event.properties?.category || 'general',
          event_label: event.properties?.label || '',
          value: event.properties?.value || 0,
          custom_parameter_1: event.properties?.bot_status || '',
          custom_parameter_2: event.properties?.trading_mode || '',
          ...event.properties
        });
      }

      // Send to custom analytics endpoint
      this.sendToCustomEndpoint(event);
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }

  private async sendToCustomEndpoint(event: AnalyticsEvent): Promise<void> {
    try {
      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event)
      });
    } catch (error) {
      console.error('Failed to send analytics to custom endpoint:', error);
    }
  }

  public setUserId(userId: string): void {
    this.userId = userId;
    
    if (this.isEnabled && typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('config', process.env.NEXT_PUBLIC_ANALYTICS_ID, {
        user_id: userId
      });
    }
  }

  public trackPageView(pageName: string, pageUrl?: string): void {
    this.track('page_view', {
      page_name: pageName,
      page_url: pageUrl || (typeof window !== 'undefined' ? window.location.href : ''),
      page_title: typeof window !== 'undefined' ? document.title : ''
    });

    if (this.isEnabled && typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('config', process.env.NEXT_PUBLIC_ANALYTICS_ID, {
        page_title: pageName,
        page_location: pageUrl || window.location.href
      });
    }
  }

  public trackBotEvent(eventType: string, botStatus: string, details?: Record<string, unknown>): void {
    this.track('bot_event', {
      event_type: eventType,
      bot_status: botStatus,
      ...details
    });
  }

  public trackTradingEvent(eventType: string, symbol?: string, details?: Record<string, unknown>): void {
    this.track('trading_event', {
      event_type: eventType,
      symbol: symbol,
      ...details
    });
  }

  public trackPerformance(metrics: PerformanceMetrics): void {
    this.track('performance_metrics', {
      page_load_time: metrics.pageLoad,
      api_response_time: metrics.apiResponseTime,
      error_rate: metrics.errorRate,
      user_engagement: metrics.userEngagement
    });
  }

  public trackError(error: Error, context?: Record<string, unknown>): void {
    this.track('error', {
      error_message: error.message,
      error_stack: error.stack,
      error_name: error.name,
      ...context
    });

    // Send to error tracking service (Sentry, etc.)
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      this.sendToSentry(error, context);
    }
  }

  private sendToSentry(error: Error, context?: Record<string, unknown>): void {
    try {
      // Sentry integration would go here
      console.error('Sentry Error:', error, context);
    } catch (sentryError) {
      console.error('Failed to send error to Sentry:', sentryError);
    }
  }

  public getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  public clearEvents(): void {
    this.events = [];
  }

  public exportEvents(): string {
    return JSON.stringify(this.events, null, 2);
  }
}

// Analytics API endpoint
export async function trackAnalyticsEvent(event: AnalyticsEvent): Promise<void> {
  try {
    // Store in database or send to external service
    console.log('Analytics event received:', event);
    
    // Here you would typically store the event in a database
    // or send it to an external analytics service
    
  } catch (error) {
    console.error('Failed to track analytics event:', error);
  }
}

// Export singleton instance
export const analytics = AnalyticsService.getInstance();
export default analytics;
