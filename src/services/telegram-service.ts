"use client"

export interface TelegramMessage {
  text: string;
  parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
  disable_web_page_preview?: boolean;
  disable_notification?: boolean;
  reply_to_message_id?: number;
}

export interface TelegramSettings {
  botToken: string;
  chatId: string;
  enabled: boolean;
  notifications: {
    trades: boolean;
    risk: boolean;
    system: boolean;
    performance: boolean;
    errors: boolean;
  };
  messageFormat: 'text' | 'html' | 'markdown';
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string;   // HH:MM format
    timezone: string;
  };
}

export interface TelegramSendResult {
  success: boolean;
  messageId?: number;
  error?: string;
}

export class TelegramService {
  private static instance: TelegramService;
  private settings: TelegramSettings | null = null;
  private isEnabled: boolean = false;
  private messageQueue: TelegramMessage[] = [];
  private isProcessingQueue: boolean = false;

  private constructor() {
    // Only load settings if we're in a browser environment
    if (typeof window !== 'undefined') {
        void this.loadSettings();
    }
  }

  public static getInstance(): TelegramService {
    if (!TelegramService.instance) {
      TelegramService.instance = new TelegramService();
    }
    return TelegramService.instance;
  }

  private async loadSettings(): Promise<void> {
    try {
      // Check if we're in a browser environment
      if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
        return;
      }
      
      // Load settings from localStorage or API
      const stored = localStorage.getItem('telegram_settings');
      if (stored) {
        this.settings = JSON.parse(stored);
        this.isEnabled = this.settings?.enabled || false;
      }
    } catch (error) {
      console.error('Failed to load Telegram settings:', error);
    }
  }

  public async updateSettings(settings: Partial<TelegramSettings>): Promise<void> {
    this.settings = { ...this.settings, ...settings } as TelegramSettings;
    this.isEnabled = this.settings?.enabled || false;
    
    try {
      // Check if we're in a browser environment
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        localStorage.setItem('telegram_settings', JSON.stringify(this.settings));
      }
    } catch (error) {
      console.error('Failed to save Telegram settings:', error);
    }
  }

  public getSettings(): TelegramSettings | null {
    return this.settings;
  }

  public isTelegramEnabled(): boolean {
    return this.isEnabled && !!this.settings?.botToken && !!this.settings?.chatId;
  }

  private isInQuietHours(): boolean {
    if (!this.settings?.quietHours.enabled) return false;

    const now = new Date();
    const timezone = this.settings.quietHours.timezone || 'UTC';
    
    // Simple timezone handling - in production, use a proper timezone library
    const currentTime = now.toLocaleTimeString('en-US', { 
      timeZone: timezone, 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    });

    const startTime = this.settings.quietHours.start;
    const endTime = this.settings.quietHours.end;

    return currentTime >= startTime && currentTime <= endTime;
  }

  private shouldSendNotification(type: keyof TelegramSettings['notifications']): boolean {
    if (!this.isTelegramEnabled()) return false;
    if (this.isInQuietHours()) return false;
    return this.settings?.notifications[type] || false;
  }

  private formatMessage(notification: {
    type: string;
    title: string;
    message: string;
    priority?: string;
    category?: string;
    timestamp?: string;
  }): string {
    const timestamp = notification.timestamp ? new Date(notification.timestamp).toLocaleString() : new Date().toLocaleString();
    const priority = notification.priority ? `[${notification.priority.toUpperCase()}]` : '';
    const category = notification.category ? `[${notification.category.toUpperCase()}]` : '';
    
    const emoji = this.getNotificationEmoji(notification.type, notification.priority);
    
    let formattedMessage = '';
    
    if (this.settings?.messageFormat === 'html') {
      formattedMessage = `
${emoji} <b>${notification.title}</b> ${priority} ${category}
${notification.message}
<code>${timestamp}</code>
      `.trim();
    } else if (this.settings?.messageFormat === 'markdown') {
      formattedMessage = `
${emoji} *${notification.title}* ${priority} ${category}
${notification.message}
\`${timestamp}\`
      `.trim();
    } else {
      formattedMessage = `
${emoji} ${notification.title} ${priority} ${category}
${notification.message}
${timestamp}
      `.trim();
    }

    return formattedMessage;
  }

  private getNotificationEmoji(type: string, priority?: string): string {
    if (priority === 'critical') return '🚨';
    if (priority === 'high') return '⚠️';
    
    switch (type) {
      case 'trade': return '💰';
      case 'risk': return '⚠️';
      case 'system': return '🔧';
      case 'performance': return '📊';
      case 'error': return '❌';
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '📢';
    }
  }

  public async sendMessage(message: TelegramMessage): Promise<TelegramSendResult> {
    if (!this.isTelegramEnabled()) {
      return { success: false, error: 'Telegram is not configured or enabled' };
    }

    try {
      const response = await fetch(`https://api.telegram.org/bot${this.settings!.botToken}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: this.settings!.chatId,
          ...message
        })
      });

      const data = await response.json();

      if (data.ok) {
        return { success: true, messageId: data.result.message_id };
      } else {
        return { success: false, error: data.description || 'Failed to send message' };
      }
    } catch (error) {
      console.error('Telegram API error:', error);
      return { success: false, error: 'Network error or invalid configuration' };
    }
  }

  public async sendNotification(notification: {
    type: string;
    title: string;
    message: string;
    priority?: string;
    category?: string;
    timestamp?: string;
  }): Promise<TelegramSendResult> {
    // Check if this type of notification should be sent
    const notificationType = this.mapNotificationType(notification.type, notification.category);
    if (!this.shouldSendNotification(notificationType)) {
      return { success: true, messageId: 0 }; // Silently skip
    }

    const formattedMessage = this.formatMessage(notification);
    
    const telegramMessage: TelegramMessage = {
      text: formattedMessage,
      parse_mode: this.settings?.messageFormat === 'html' ? 'HTML' : 
                 this.settings?.messageFormat === 'markdown' ? 'Markdown' : undefined,
      disable_web_page_preview: true,
      disable_notification: notification.priority === 'low'
    };

    return await this.sendMessage(telegramMessage);
  }

  private mapNotificationType(type: string, category?: string): keyof TelegramSettings['notifications'] {
    if (type === 'trade') return 'trades';
    if (type === 'risk' || category === 'risk') return 'risk';
    if (type === 'system' || category === 'system') return 'system';
    if (type === 'performance' || category === 'performance') return 'performance';
    if (type === 'error') return 'errors';
    return 'system'; // Default fallback
  }

  public async sendTradeNotification(trade: {
    action: 'open' | 'close' | 'modify';
    symbol: string;
    volume: number;
    price: number;
    profit?: number;
    stopLoss?: number;
    takeProfit?: number;
  }): Promise<TelegramSendResult> {
    if (!this.shouldSendNotification('trades')) {
      return { success: true, messageId: 0 };
    }

    const emoji = trade.action === 'open' ? '🟢' : trade.action === 'close' ? '🔴' : '🟡';
    const actionText = trade.action === 'open' ? 'OPENED' : trade.action === 'close' ? 'CLOSED' : 'MODIFIED';
    
    let message = `${emoji} Trade ${actionText}\n`;
    message += `Symbol: ${trade.symbol}\n`;
    message += `Volume: ${trade.volume}\n`;
    message += `Price: ${trade.price}`;
    
    if (trade.profit !== undefined) {
      const profitEmoji = trade.profit >= 0 ? '💰' : '💸';
      message += `\nP&L: ${profitEmoji} ${trade.profit > 0 ? '+' : ''}${trade.profit.toFixed(2)}`;
    }
    
    if (trade.stopLoss) message += `\nSL: ${trade.stopLoss}`;
    if (trade.takeProfit) message += `\nTP: ${trade.takeProfit}`;

    return await this.sendNotification({
      type: 'trade',
      title: `Trade ${actionText}`,
      message,
      category: 'trading',
      priority: 'medium'
    });
  }

  public async sendRiskAlert(alert: {
    type: 'drawdown' | 'exposure' | 'margin' | 'position_size';
    current: number;
    limit: number;
    symbol?: string;
  }): Promise<TelegramSendResult> {
    if (!this.shouldSendNotification('risk')) {
      return { success: true, messageId: 0 };
    }

    const emoji = alert.current >= alert.limit * 0.9 ? '🚨' : '⚠️';
    const percentage = ((alert.current / alert.limit) * 100).toFixed(1);
    
    let message = `${emoji} Risk Alert\n`;
    message += `Type: ${alert.type.replace('_', ' ').toUpperCase()}\n`;
    message += `Current: ${alert.current}\n`;
    message += `Limit: ${alert.limit}\n`;
    message += `Usage: ${percentage}%`;
    
    if (alert.symbol) message += `\nSymbol: ${alert.symbol}`;

    return await this.sendNotification({
      type: 'risk',
      title: 'Risk Alert',
      message,
      category: 'risk',
      priority: alert.current >= alert.limit * 0.9 ? 'critical' : 'high'
    });
  }

  public async sendSystemAlert(alert: {
    type: 'connection' | 'error' | 'maintenance' | 'update';
    message: string;
    details?: string;
  }): Promise<TelegramSendResult> {
    if (!this.shouldSendNotification('system')) {
      return { success: true, messageId: 0 };
    }

    const emoji = this.getSystemEmoji(alert.type);
    let fullMessage = `${emoji} ${alert.message}`;
    if (alert.details) fullMessage += `\n\nDetails: ${alert.details}`;

    return await this.sendNotification({
      type: 'system',
      title: 'System Alert',
      message: fullMessage,
      category: 'system',
      priority: alert.type === 'error' ? 'high' : 'medium'
    });
  }

  private getSystemEmoji(type: string): string {
    switch (type) {
      case 'connection': return '🔌';
      case 'error': return '❌';
      case 'maintenance': return '🔧';
      case 'update': return '🔄';
      default: return '📢';
    }
  }

  public async testConnection(): Promise<TelegramSendResult> {
    if (!this.isTelegramEnabled()) {
      return { success: false, error: 'Telegram is not configured' };
    }

    return await this.sendMessage({
      text: '✅ NeuraTradic Telegram integration is working correctly!\n\nThis is a test message to verify your bot configuration.',
      parse_mode: 'HTML'
    });
  }

  // Queue management for rate limiting
  public async queueMessage(message: TelegramMessage): Promise<void> {
    this.messageQueue.push(message);
    if (!this.isProcessingQueue) {
      await this.processQueue();
    }
  }

  private async processQueue(): Promise<void> {
    this.isProcessingQueue = true;
    
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        await this.sendMessage(message);
        // Rate limiting: wait 1 second between messages
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    this.isProcessingQueue = false;
  }
}

// Export singleton instance (lazy initialization)
export const telegramService = TelegramService.getInstance();
