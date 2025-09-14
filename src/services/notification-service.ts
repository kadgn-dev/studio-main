"use client"

import { telegramService } from './telegram-service';

import type { Notification, NotificationAction } from '@/types/notifications';

// Re-export types for convenience
export type { Notification, NotificationAction };

export class NotificationService implements INotificationService {
  private static instance: NotificationService;
  private notifications: Notification[] = [];
  private listeners: ((notifications: Notification[]) => void)[] = [];
  private permission: NotificationPermission = 'default';

  private constructor() {
    this.loadStoredNotifications();
    // Don't request permission immediately - wait for user interaction
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  public async requestPermission(): Promise<NotificationPermission> {
    if (typeof window !== "undefined" && 'Notification' in window) {
      // Only request permission if it hasn't been requested yet
      if (this.permission === 'default') {
        this.permission = await Notification.requestPermission();
      }
    }
    return this.permission;
  }

  private loadStoredNotifications(): void {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem('notifications');
        if (stored) {
          this.notifications = JSON.parse(stored);
          this.notifyListeners();
        }
      } catch (error) {
        console.error('Failed to load stored notifications:', error);
      }
    }
  }

  private saveNotifications(): void {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem('notifications', JSON.stringify(this.notifications));
      } catch (error) {
        console.error('Failed to save notifications:', error);
      }
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }

  public getNotifications(): Notification[] {
    return [...this.notifications];
  }

  public getPermissionStatus(): NotificationPermission {
    return this.permission;
  }

  public subscribe(listener: (notifications: Notification[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.notifications]); // Initial call
    
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  public addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): string {
    const id = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newNotification: Notification = {
      ...notification,
      id,
      timestamp: new Date().toISOString(),
      read: false
    };

    this.notifications.unshift(newNotification);
    
    // Keep only last 100 notifications
    if (this.notifications.length > 100) {
      this.notifications = this.notifications.slice(0, 100);
    }

    this.saveNotifications();
    this.notifyListeners();
    this.showBrowserNotification(newNotification);
    
    // Send to Telegram if enabled
    this.sendToTelegram(newNotification);

    return id;
  }

  // Alias for addNotification for backward compatibility
  public add(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): string {
    return this.addNotification(notification);
  }

  public markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification && !notification.read) {
      notification.read = true;
      this.saveNotifications();
      this.notifyListeners();
    }
  }

  public markAllAsRead(): void {
    let hasChanges = false;
    this.notifications.forEach(notification => {
      if (!notification.read) {
        notification.read = true;
        hasChanges = true;
      }
    });

    if (hasChanges) {
      this.saveNotifications();
      this.notifyListeners();
    }
  }

  public deleteNotification(id: string): void {
    const index = this.notifications.findIndex(n => n.id === id);
    if (index > -1) {
      this.notifications.splice(index, 1);
      this.saveNotifications();
      this.notifyListeners();
    }
  }

  public clearAll(): void {
    this.notifications = [];
    this.saveNotifications();
    this.notifyListeners();
  }

  public getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  private showBrowserNotification(notification: Notification): void {
    if (this.permission === 'granted' && notification.priority === 'critical') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: notification.id,
        requireInteraction: notification.priority === 'critical'
      });

      browserNotification.onclick = () => {
        window.focus();
        browserNotification.close();
      };

      // Auto-close after 5 seconds for non-critical notifications
      if (notification.priority !== 'critical') {
        setTimeout(() => browserNotification.close(), 5000);
      }
    }
  }

  // Trading-specific notification methods
  public notifyTradeExecuted(symbol: string, direction: string, lotSize: number): string {
    return this.addNotification({
      type: 'trade',
      title: 'Trade Executed',
      message: `${direction} ${lotSize} lots of ${symbol} executed successfully`,
      priority: 'medium',
      category: 'trading',
      actions: [
        {
          label: 'View Position',
          action: () => {
            // Navigate to positions view
            window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'positions' } }));
          },
          variant: 'outline'
        }
      ]
    });
  }

  public notifyTradeClosed(symbol: string, pnl: number): string {
    const isProfit = pnl > 0;
    return this.addNotification({
      type: isProfit ? 'success' : 'error',
      title: 'Trade Closed',
      message: `${symbol} position closed with ${isProfit ? 'profit' : 'loss'} of $${Math.abs(pnl).toFixed(2)}`,
      priority: 'medium',
      category: 'trading'
    });
  }

  public notifyRiskWarning(message: string, priority: 'medium' | 'high' | 'critical' = 'high'): string {
    return this.addNotification({
      type: 'risk',
      title: 'Risk Warning',
      message,
      priority,
      category: 'risk',
      actions: [
        {
          label: 'View Risk Dashboard',
          action: () => console.log('View risk dashboard'),
          variant: 'default'
        }
      ]
    });
  }

  public notifyConnectionStatus(connected: boolean): string {
    return this.addNotification({
      type: connected ? 'success' : 'error',
      title: connected ? 'Connection Restored' : 'Connection Lost',
      message: connected 
        ? 'Connection to trading server has been restored'
        : 'Connection to trading server has been lost. Attempting to reconnect...',
      priority: connected ? 'medium' : 'critical',
      category: 'system'
    });
  }

  public notifySystemError(error: string): string {
    return this.addNotification({
      type: 'error',
      title: 'System Error',
      message: error,
      priority: 'critical',
      category: 'system',
      actions: [
        {
          label: 'Report Issue',
          action: () => console.log('Report issue'),
          variant: 'outline'
        }
      ]
    });
  }

  public notifyPerformanceAlert(metric: string, value: string, threshold: string): string {
    return this.addNotification({
      type: 'warning',
      title: 'Performance Alert',
      message: `${metric} is ${value} (threshold: ${threshold})`,
      priority: 'medium',
      category: 'performance'
    });
  }

  public notifySignalReceived(symbol: string, type: string, confidence: number): string {
    return this.addNotification({
      type: 'info',
      title: 'New Trading Signal',
      message: `${type} signal for ${symbol} with ${confidence}% confidence`,
      priority: 'medium',
      category: 'trading',
      actions: [
        {
          label: 'Review Signal',
          action: () => console.log('Review signal'),
          variant: 'default'
        }
      ]
    });
  }

  public notifyDrawdownAlert(drawdown: number, limit: number): string {
    return this.addNotification({
      type: 'risk',
      title: 'Drawdown Alert',
      message: `Current drawdown is ${drawdown.toFixed(2)}% (limit: ${limit}%)`,
      priority: drawdown > limit * 0.8 ? 'critical' : 'high',
      category: 'risk',
      actions: [
        {
          label: 'View Risk Dashboard',
          action: () => console.log('View risk dashboard'),
          variant: 'default'
        },
        {
          label: 'Close Positions',
          action: () => console.log('Close positions'),
          variant: 'destructive'
        }
      ]
    });
  }

  private async sendToTelegram(notification: Notification): Promise<void> {
    try {
      await telegramService.sendNotification({
        type: notification.type,
        title: notification.title,
        message: notification.message,
        priority: notification.priority,
        category: notification.category,
        timestamp: notification.timestamp
      });
    } catch (error) {
      console.error('Failed to send notification to Telegram:', error);
    }
  }
}

// Define the interface for the notification service
interface INotificationService {
  addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): string;
  add(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): string;
  markAsRead(id: string): void;
  markAllAsRead(): void;
  deleteNotification(id: string): void;
  clearAll(): void;
  subscribe(listener: (notifications: Notification[]) => void): () => void;
  getNotifications(): Notification[];
  getUnreadCount(): number;
  getPermissionStatus(): NotificationPermission;
  requestPermission(): Promise<NotificationPermission>;
  notifyPerformanceAlert(metric: string, value: string, threshold: string): string;
  notifyTradeExecuted(symbol: string, direction: string, lotSize: number): string;
  notifyTradeClosed(symbol: string, pnl: number): string;
  notifyRiskWarning(message: string, priority?: 'medium' | 'high' | 'critical'): string;
  notifyConnectionStatus(connected: boolean): string;
  notifySystemError(error: string): string;
  notifySignalReceived(symbol: string, type: string, confidence: number): string;
  notifyDrawdownAlert(drawdown: number, limit: number): string;
}

// Lazy-loaded service to avoid SSR issues
// Export the actual instance directly
export const notificationService: INotificationService =
  typeof window === "undefined"
    ? {
        addNotification: () => "",
        add: () => "",
        markAsRead: () => {},
        markAllAsRead: () => {},
        deleteNotification: () => {},
        clearAll: () => {},
        subscribe: () => () => {},
        getNotifications: () => [],
        getUnreadCount: () => 0,
        getPermissionStatus: () => 'default' as NotificationPermission,
        requestPermission: async () => 'default' as NotificationPermission,
        notifyPerformanceAlert: () => "",
        notifyTradeExecuted: () => "",
        notifyTradeClosed: () => "",
        notifyRiskWarning: () => "",
        notifyConnectionStatus: () => "",
        notifySystemError: () => "",
        notifySignalReceived: () => "",
        notifyDrawdownAlert: () => "",
      }
    : NotificationService.getInstance();
