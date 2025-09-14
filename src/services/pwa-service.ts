"use client"

interface PWAInstallPrompt {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PWACapabilities {
  installable: boolean;
  offline: boolean;
  pushNotifications: boolean;
  backgroundSync: boolean;
  periodicSync: boolean;
  shareTarget: boolean;
  fileHandling: boolean;
  protocolHandling: boolean;
}

interface PWAInstallationStatus {
  isInstalled: boolean;
  isStandalone: boolean;
  isInAppBrowser: boolean;
  platform: 'ios' | 'android' | 'desktop' | 'unknown';
  browser: string;
  version: string;
}

interface PWAPerformanceMetrics {
  loadTime: number;
  cacheHitRate: number;
  offlineUsage: number;
  backgroundSyncSuccess: number;
  pushNotificationDelivery: number;
  userEngagement: number;
}

class PWAService {
  private static instance: PWAService;
  private installPrompt: PWAInstallPrompt | null = null;
  private capabilities: PWACapabilities | null = null;
  private installationStatus: PWAInstallationStatus | null = null;
  private performanceMetrics: PWAPerformanceMetrics | null = null;
  private subscribers: Map<string, Set<(data: PWAInstallationStatus | PWACapabilities | PWAPerformanceMetrics) => void>> = new Map();
  private isServiceWorkerRegistered: boolean = false;

  private constructor() {
    this.initializePWA();
  }

  public static getInstance(): PWAService {
    if (!PWAService.instance) {
      PWAService.instance = new PWAService();
    }
    return PWAService.instance;
  }

  private async initializePWA() {
    if (typeof window === "undefined") return;
    
    try {
      await this.registerServiceWorker();
      this.detectCapabilities();
      this.detectInstallationStatus();
      this.setupEventListeners();
      this.initializePerformanceTracking();
    } catch (error) {
      console.error('Failed to initialize PWA:', error);
    }
  }

  // Service Worker Registration
  private async registerServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        });
        
        this.isServiceWorkerRegistered = true;
        console.log('Service Worker registered successfully:', registration);
        
        // Handle updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                this.notifySubscribers('update_available', { registration });
              }
            });
          }
        });
        
        // Handle controller change
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          this.notifySubscribers('service_worker_updated', {});
          window.location.reload();
        });
        
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  // Capability Detection
  private detectCapabilities(): void {
    this.capabilities = {
      installable: 'BeforeInstallPromptEvent' in window,
      offline: 'serviceWorker' in navigator,
      pushNotifications: 'PushManager' in window && 'Notification' in window,
      backgroundSync: 'serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype,
      periodicSync: 'serviceWorker' in navigator && 'periodicSync' in window.ServiceWorkerRegistration.prototype,
      shareTarget: 'navigator' in window && 'share' in navigator,
      fileHandling: 'showOpenFilePicker' in window,
      protocolHandling: 'navigator' in window && 'registerProtocolHandler' in navigator
    };
    
    console.log('PWA Capabilities detected:', this.capabilities);
  }

  // Installation Status Detection
  private detectInstallationStatus(): void {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                        (window.navigator as { standalone?: boolean }).standalone ||
                        document.referrer.includes('android-app://');
    
    const isInAppBrowser = /FBAN|FBAV|Instagram|Line|Twitter|Pinterest|Snapchat|WhatsApp|Telegram/i.test(navigator.userAgent);
    
    const platform = this.detectPlatform();
    const browser = this.detectBrowser();
    
    this.installationStatus = {
      isInstalled: isStandalone,
      isStandalone,
      isInAppBrowser,
      platform,
      browser,
      version: '1.0.0'
    };
    
    console.log('PWA Installation Status:', this.installationStatus);
  }

  private detectPlatform(): 'ios' | 'android' | 'desktop' | 'unknown' {
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (/iphone|ipad|ipod/.test(userAgent)) return 'ios';
    if (/android/.test(userAgent)) return 'android';
    if (/windows|macintosh|linux/.test(userAgent)) return 'desktop';
    return 'unknown';
  }

  private detectBrowser(): string {
    const userAgent = navigator.userAgent;
    
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
  }

  // Event Listeners
  private setupEventListeners(): void {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    
    // Install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.installPrompt = e as PWAInstallPrompt;
      this.notifySubscribers('install_prompt_available', {});
    });

    // App installed
    window.addEventListener('appinstalled', () => {
      this.installationStatus!.isInstalled = true;
      this.notifySubscribers('app_installed', {});
    });

    // Online/Offline
    window.addEventListener('online', () => {
      this.notifySubscribers('connection_restored', {});
    });

    window.addEventListener('offline', () => {
      this.notifySubscribers('connection_lost', {});
    });

    // Visibility change
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.notifySubscribers('app_backgrounded', {});
      } else {
        this.notifySubscribers('app_foregrounded', {});
      }
    });

    // Page visibility API
    if ('visibilityState' in document) {
      document.addEventListener('visibilitychange', () => {
        this.notifySubscribers('visibility_changed', {
          hidden: document.hidden,
          visibilityState: document.visibilityState
        });
      });
    }
  }

  // Performance Tracking
  private initializePerformanceTracking(): void {
    this.performanceMetrics = {
      loadTime: 0,
      cacheHitRate: 0,
      offlineUsage: 0,
      backgroundSyncSuccess: 0,
      pushNotificationDelivery: 0,
      userEngagement: 0
    };

    // Track load time
    window.addEventListener('load', () => {
      if (performance.timing) {
        this.performanceMetrics!.loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
      }
    });

    // Track user engagement
    this.trackUserEngagement();
  }

  private trackUserEngagement(): void {
    let engagementStart = Date.now();
    let totalEngagement = 0;

    const trackEngagement = () => {
      if (!document.hidden) {
        totalEngagement += Date.now() - engagementStart;
        this.performanceMetrics!.userEngagement = totalEngagement;
      }
      engagementStart = Date.now();
    };

    document.addEventListener('visibilitychange', trackEngagement);
    window.addEventListener('beforeunload', trackEngagement);
  }

  // Public Methods
  public async showInstallPrompt(): Promise<boolean> {
    if (!this.installPrompt) {
      throw new Error('Install prompt not available');
    }

    try {
      await this.installPrompt.prompt();
      const choiceResult = await this.installPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        this.notifySubscribers('install_prompt_accepted', {});
        return true;
      } else {
        this.notifySubscribers('install_prompt_dismissed', {});
        return false;
      }
    } catch (error) {
      console.error('Failed to show install prompt:', error);
      return false;
    }
  }

  public async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!this.capabilities?.pushNotifications) {
      throw new Error('Push notifications not supported');
    }

    const permission = await Notification.requestPermission();
    this.notifySubscribers('notification_permission_changed', { permission });
    return permission;
  }

  public async subscribeToPushNotifications(subscription: PushSubscription): Promise<void> {
    if (!this.capabilities?.pushNotifications) {
      throw new Error('Push notifications not supported');
    }

    try {
      // Send subscription to server
      const response = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      });

      if (response.ok) {
        this.notifySubscribers('push_subscription_success', {});
      } else {
        throw new Error('Failed to subscribe to push notifications');
      }
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      throw error;
    }
  }

  public async triggerBackgroundSync(tag: string, data?: Record<string, unknown>): Promise<void> {
    if (!this.capabilities?.backgroundSync) {
      throw new Error('Background sync not supported');
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.sync.register(tag);
      
      if (data) {
        // Store data for background sync
        await this.storeSyncData(tag, data);
      }
      
      this.notifySubscribers('background_sync_triggered', { tag, data });
    } catch (error) {
      console.error('Failed to trigger background sync:', error);
      throw error;
    }
  }

  public async clearCache(cacheName?: string): Promise<void> {
    if (!this.isServiceWorkerRegistered) {
      throw new Error('Service worker not registered');
    }

    try {
      if (cacheName) {
        await caches.delete(cacheName);
      } else {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
      
      this.notifySubscribers('cache_cleared', { cacheName });
    } catch (error) {
      console.error('Failed to clear cache:', error);
      throw error;
    }
  }

  public async getCacheStatus(): Promise<Record<string, unknown>> {
    if (!this.isServiceWorkerRegistered) {
      return {};
    }

    try {
      const cacheNames = await caches.keys();
      const status: Record<string, unknown> = {};

      for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const keys = await cache.keys();
        status[cacheName] = {
          size: keys.length,
          urls: keys.map(request => request.url)
        };
      }

      return status;
    } catch (error) {
      console.error('Failed to get cache status:', error);
      return {};
    }
  }

  public async updateApp(): Promise<void> {
    if (!this.isServiceWorkerRegistered) {
      throw new Error('Service worker not registered');
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      if (registration.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      } else {
        await registration.update();
      }
    } catch (error) {
      console.error('Failed to update app:', error);
      throw error;
    }
  }

  public async checkForUpdates(): Promise<void> {
    if (!this.isServiceWorkerRegistered) {
      return; // Silently return if service worker not registered
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.update();
    } catch (error) {
      console.warn('Failed to check for updates:', error);
      // Don't throw error, just log it
    }
  }

  // Utility Methods
  public getCapabilities(): PWACapabilities | null {
    return this.capabilities;
  }

  public getInstallationStatus(): PWAInstallationStatus | null {
    return this.installationStatus;
  }

  public getPerformanceMetrics(): PWAPerformanceMetrics | null {
    return this.performanceMetrics;
  }

  public isInstallable(): boolean {
    return this.installPrompt !== null;
  }

  public isOffline(): boolean {
    return !navigator.onLine;
  }

  public isStandalone(): boolean {
    return this.installationStatus?.isStandalone || false;
  }

  // Subscription System
  public subscribe(event: string, callback: (data: PWAInstallationStatus | PWACapabilities | PWAPerformanceMetrics) => void): () => void {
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

  private notifySubscribers(event: string, data: PWAInstallationStatus | PWACapabilities | PWAPerformanceMetrics): void {
    const subscribers = this.subscribers.get(event);
    if (subscribers) {
      subscribers.forEach(callback => callback(data));
    }
  }

  // Private Helper Methods
  private async storeSyncData(tag: string, data: Record<string, unknown>): Promise<void> {
    try {
      const cache = await caches.open('sync-data');
      const response = new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' }
      });
      await cache.put(`sync-${tag}`, response);
    } catch (error) {
      console.error('Failed to store sync data:', error);
    }
  }

  // PWA-specific Features
  public async shareData(data: ShareData): Promise<void> {
    if (navigator.share) {
      try {
        await navigator.share(data);
        this.notifySubscribers('data_shared', { data });
      } catch (error) {
        console.error('Failed to share data:', error);
        throw error;
      }
    } else {
      throw new Error('Web Share API not supported');
    }
  }

  public async openFile(): Promise<FileSystemFileHandle[]> {
    if ('showOpenFilePicker' in window) {
      try {
        const fileHandles = await (window as { showOpenFilePicker?: (options: Record<string, unknown>) => Promise<FileSystemFileHandle[]> }).showOpenFilePicker?.({
          types: [
            {
              description: 'Trading Data Files',
              accept: {
                'text/csv': ['.csv'],
                'application/json': ['.json'],
                'application/vnd.ms-excel': ['.xls'],
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
              }
            }
          ]
        });
        return fileHandles;
      } catch (error) {
        console.error('Failed to open file:', error);
        throw error;
      }
    } else {
      throw new Error('File System Access API not supported');
    }
  }

  public async saveFile(data: string, filename: string, type: string = 'text/plain'): Promise<void> {
    try {
      const blob = new Blob([data], { type });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to save file:', error);
      throw error;
    }
  }

  // Analytics and Monitoring
  public trackEvent(eventName: string, properties?: Record<string, unknown>): void {
    // Track PWA-specific events
    console.log(`[PWA Analytics] Event: ${eventName}`, properties);
    
    // Send to analytics service if available
    if (typeof gtag !== 'undefined') {
      gtag('event', eventName, properties);
    }
  }

  public getAppInfo(): Record<string, unknown> {
    return {
      capabilities: this.capabilities,
      installationStatus: this.installationStatus,
      performanceMetrics: this.performanceMetrics,
      isServiceWorkerRegistered: this.isServiceWorkerRegistered,
      isOnline: navigator.onLine,
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine
    };
  }
}

// Lazy-loaded service to avoid SSR issues
// Export the actual instance directly
export const pwaService =
  typeof window === "undefined"
    ? {
        registerServiceWorker: () => Promise.resolve(),
        checkForUpdates: () => Promise.resolve(),
        updateApp: () => Promise.resolve(),
        getInstallationStatus: () => ({ isInstalled: false, isStandalone: false, isInAppBrowser: false, platform: 'unknown' as const, browser: 'Unknown', version: '1.0.0' }),
        getCapabilities: () => ({ installable: false, offline: false, pushNotifications: false, backgroundSync: false, periodicSync: false, shareTarget: false, fileHandling: false, protocolHandling: false }),
        getPerformanceMetrics: () => ({ loadTime: 0, cacheHitRate: 0, offlineUsage: 0, backgroundSyncSuccess: 0, pushNotificationDelivery: 0, userEngagement: 0 }),
        subscribe: () => () => {},
        showInstallPrompt: () => Promise.resolve(false),
        requestNotificationPermission: () => Promise.resolve('denied' as NotificationPermission),
        clearCache: () => Promise.resolve(),
        getCacheStatus: () => Promise.resolve({}),
        isInstallable: () => false,
        isOffline: () => false,
        isStandalone: () => false,
        trackEvent: () => {},
        getAppInfo: () => ({}),
        // Add other methods as needed
      } as PWAService
    : PWAService.getInstance();
export type { PWAInstallPrompt, PWACapabilities, PWAInstallationStatus, PWAPerformanceMetrics };
