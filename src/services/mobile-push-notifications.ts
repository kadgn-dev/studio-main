"use client"

import { aiTradingAutomationService, AISignalConfidence } from './ai-trading-automation-service';

import type { AITradingSignal} from './ai-trading-automation-service';

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: Record<string, unknown>;
  timestamp: string;
  read: boolean;
  priority: 'low' | 'normal' | 'high';
  category: 'signal' | 'optimization' | 'risk' | 'performance' | 'system';
}

export interface NotificationPermission {
  granted: boolean;
  denied: boolean;
  default: boolean;
}

class MobilePushNotificationService {
  private notifications: PushNotification[] = [];
  private subscribers: Map<string, Set<(data: PushNotification) => void>> = new Map();
  private permission: NotificationPermission = {
    granted: false,
    denied: false,
    default: true
  };

  constructor() {
    this.initializeService();
    this.subscribeToAISignals();
  }

  private async initializeService() {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      this.permission = {
        granted: Notification.permission === 'granted',
        denied: Notification.permission === 'denied',
        default: Notification.permission === 'default'
      };
    }
  }

  public async requestPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      this.permission = {
        granted: permission === 'granted',
        denied: permission === 'denied',
        default: permission === 'default'
      };
      return permission === 'granted';
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      return false;
    }
  }

  public async sendNotification(notification: Omit<PushNotification, 'id' | 'timestamp' | 'read'>): Promise<void> {
    if (!this.permission.granted) {
      console.warn('Notification permission not granted');
      return;
    }

    const fullNotification: PushNotification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      read: false
    };

    this.notifications.unshift(fullNotification);
    this.notifySubscribers('notifications_updated', this.notifications);

    // Send browser notification
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const browserNotification = new Notification(fullNotification.title, {
          body: fullNotification.body,
          icon: fullNotification.icon || '/icons/ai-trading-192.png',
          badge: fullNotification.badge || '/icons/badge-72.png',
          tag: fullNotification.tag,
          data: fullNotification.data,
          requireInteraction: fullNotification.priority === 'high'
        });

        browserNotification.onclick = () => {
          window.focus();
          this.markAsRead(fullNotification.id);
          browserNotification.close();
        };

        // Auto-close after 5 seconds for normal priority
        if (fullNotification.priority === 'normal') {
          setTimeout(() => {
            browserNotification.close();
          }, 5000);
        }
      } catch (error) {
        console.error('Failed to send browser notification:', error);
      }
    }
  }

  public async sendAISignalNotification(signal: AITradingSignal): Promise<void> {
    const priority = this.getSignalPriority(signal.confidence);
    const emoji = signal.side === 'buy' ? '📈' : '📉';
    
    await this.sendNotification({
      title: `${emoji} AI Signal: ${signal.symbol}`,
      body: `${signal.side.toUpperCase()} signal with ${signal.confidence} confidence. Expected return: ${(signal.expectedReturn * 100).toFixed(2)}%`,
      icon: '/icons/ai-signal.png',
      tag: `signal_${signal.symbol}`,
      data: { signalId: signal.id, type: 'signal' },
      priority,
      category: 'signal'
    });
  }

  public async sendOrderOptimizationNotification(optimization: Record<string, unknown>): Promise<void> {
    await this.sendNotification({
      title: '⚡ Order Optimized',
      body: `AI optimized ${optimization.symbol} order. Expected slippage: ${(optimization.optimizationMetrics.expectedSlippage * 100).toFixed(2)}%`,
      icon: '/icons/order-optimization.png',
      tag: `optimization_${optimization.orderId}`,
      data: { optimizationId: optimization.orderId, type: 'optimization' },
      priority: 'normal',
      category: 'optimization'
    });
  }

  public async sendRiskAlertNotification(alert: Record<string, unknown>): Promise<void> {
    await this.sendNotification({
      title: '⚠️ Risk Alert',
      body: alert.message,
      icon: '/icons/risk-alert.png',
      tag: `risk_${alert.id}`,
      data: { alertId: alert.id, type: 'risk' },
      priority: 'high',
      category: 'risk'
    });
  }

  public async sendPerformanceNotification(performance: Record<string, unknown>): Promise<void> {
    await this.sendNotification({
      title: '📊 Performance Update',
      body: `AI models achieved ${(performance.accuracy * 100).toFixed(1)}% accuracy with ${(performance.totalReturn * 100).toFixed(2)}% return`,
      icon: '/icons/performance.png',
      tag: 'performance_update',
      data: { type: 'performance' },
      priority: 'low',
      category: 'performance'
    });
  }

  private getSignalPriority(confidence: AISignalConfidence): 'low' | 'normal' | 'high' {
    switch (confidence) {
      case AISignalConfidence.VERY_HIGH:
        return 'high';
      case AISignalConfidence.HIGH:
        return 'normal';
      case AISignalConfidence.MEDIUM:
        return 'normal';
      case AISignalConfidence.LOW:
        return 'low';
      default:
        return 'normal';
    }
  }

  private subscribeToAISignals() {
    aiTradingAutomationService.subscribe('signals_updated', (signals: AITradingSignal[]) => {
      // Send notification for new high-confidence signals
      signals.forEach(signal => {
        if (signal.confidence === AISignalConfidence.HIGH || signal.confidence === AISignalConfidence.VERY_HIGH) {
          this.sendAISignalNotification(signal);
        }
      });
    });

    aiTradingAutomationService.subscribe('optimizations_updated', (optimizations: Array<Record<string, unknown>>) => {
      // Send notification for new optimizations
      optimizations.forEach(optimization => {
        this.sendOrderOptimizationNotification(optimization);
      });
    });
  }

  public getNotifications(): PushNotification[] {
    return this.notifications;
  }

  public getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  public markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.notifySubscribers('notifications_updated', this.notifications);
    }
  }

  public markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.notifySubscribers('notifications_updated', this.notifications);
  }

  public clearNotifications(): void {
    this.notifications = [];
    this.notifySubscribers('notifications_updated', this.notifications);
  }

  public subscribe(event: string, callback: (data: PushNotification) => void): () => void {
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

  private notifySubscribers(event: string, data: PushNotification): void {
    const subscribers = this.subscribers.get(event);
    if (subscribers) {
      subscribers.forEach(callback => callback(data));
    }
  }

  public getPermissionStatus(): NotificationPermission {
    return this.permission;
  }
}

export const mobilePushNotificationService = new MobilePushNotificationService();
