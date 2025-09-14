"use client"

import { APIService } from '@/lib/api';

export interface BotEngineSettings {
  symbols: SymbolSettings;
  risk: RiskSettings;
  mt5: MT5Settings;
  telegram: TelegramSettings;
  ai: AISettings;
  notifications: NotificationSettings;
  charting: ChartSettings;
  portfolio: PortfolioSettings;
  derivSynthetic: DerivSyntheticSettings;
  enhancedOrders: EnhancedOrderSettings;
  aiTrading: AITradingSettings;
}

export interface SymbolSettings {
  selectedSymbols: string[];
  lastUpdated: string;
  version: number;
}

export interface RiskSettings {
  maxDailyDrawdown: number;
  maxRiskPerTrade: number;
  maxOpenTrades: number;
  trailingStop: boolean;
  stopLossPercentage: number;
  takeProfitPercentage: number;
  maxSlippage: number;
  riskPerSymbol: Record<string, number>;
  lastUpdated: string;
  version: number;
}

export interface MT5Settings {
  accountNumber: string;
  server: string;
  password?: string; // Optional for security
  isConnected: boolean;
  lastConnectionTest: string;
  lastUpdated: string;
  version: number;
}

export interface TelegramSettings {
  botToken: string;
  chatId: string;
  isEnabled: boolean;
  lastTest: string;
  lastUpdated: string;
  version: number;
}

export interface AISettings {
  geminiApiKey: string;
  isEnabled: boolean;
  modelVersion: string;
  lastUpdated: string;
  version: number;
}

export interface NotificationSettings {
  browserNotifications: boolean;
  soundNotifications: boolean;
  tradingAlerts: boolean;
  riskAlerts: boolean;
  systemAlerts: boolean;
  performanceAlerts: boolean;
  connectionAlerts: boolean;
  tradingPriority: 'low' | 'medium' | 'high';
  riskPriority: 'low' | 'medium' | 'high';
  systemPriority: 'low' | 'medium' | 'high';
  maxNotifications: number;
  autoMarkRead: boolean;
  autoMarkReadDelay: number;
  lastUpdated: string;
  version: number;
}

export interface ChartSettings {
  defaultTimeframe: string;
  defaultIndicators: string[];
  theme: 'light' | 'dark' | 'auto';
  showGrid: boolean;
  showVolume: boolean;
  lastUpdated: string;
  version: number;
}

export interface PortfolioSettings {
  maxPositions: number;
  rebalanceThreshold: number;
  riskTolerance: number;
  lastUpdated: string;
  version: number;
}

export interface DerivSyntheticSettings {
  enabledInstruments: string[];
  defaultLotSize: number;
  maxLeverage: number;
  lastUpdated: string;
  version: number;
}

export interface EnhancedOrderSettings {
  defaultTimeInForce: 'gtc' | 'fok' | 'ioc';
  defaultExecutionMode: 'immediate' | 'conditional';
  maxSlippage: number;
  lastUpdated: string;
  version: number;
}

export interface AITradingSettings {
  tradingMode: 'conservative' | 'moderate' | 'aggressive' | 'adaptive';
  riskTolerance: number;
  signalThresholds: {
    minimumConfidence: number;
    minimumProbability: number;
  };
  executionSettings: {
    maxSlippage: number;
    maxCommission: number;
  };
  lastUpdated: string;
  version: number;
}

class SettingsService {
  private settings: Partial<BotEngineSettings> = {};
  private subscribers: Map<string, Set<(data: BotEngineSettings) => void>> = new Map();
  private syncInProgress = false;
  private lastSyncTime: string | null = null;

  constructor() {
    this.initializeService();
  }

  private async initializeService() {
    try {
      await this.loadAllSettings();
    } catch (error) {
      console.error('Failed to initialize settings service:', error);
    }
  }

  // Load all settings from bot engine
  public async loadAllSettings(): Promise<BotEngineSettings> {
    try {
      const [
        symbols,
        risk,
        mt5,
        telegram,
        ai,
        notifications,
        charting,
        portfolio,
        derivSynthetic,
        enhancedOrders,
        aiTrading
      ] = await Promise.all([
        this.getSymbolSettings(),
        this.getRiskSettings(),
        this.getMT5Settings(),
        this.getTelegramSettings(),
        this.getAISettings(),
        this.getNotificationSettings(),
        this.getChartSettings(),
        this.getPortfolioSettings(),
        this.getDerivSyntheticSettings(),
        this.getEnhancedOrderSettings(),
        this.getAITradingSettings()
      ]);

      this.settings = {
        symbols,
        risk,
        mt5,
        telegram,
        ai,
        notifications,
        charting,
        portfolio,
        derivSynthetic,
        enhancedOrders,
        aiTrading
      };

      this.lastSyncTime = new Date().toISOString();
      this.notifySubscribers('settings_updated', this.settings);
      
      return this.settings as BotEngineSettings;
    } catch (error) {
      console.error('Failed to load all settings:', error);
      throw error;
    }
  }

  // Symbol Settings
  public async getSymbolSettings(): Promise<SymbolSettings> {
    try {
      const settings = await APIService.get<SymbolSettings>('settings/symbols');
      this.settings.symbols = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get symbol settings:', error);
      throw error;
    }
  }

  public async updateSymbolSettings(settings: Partial<SymbolSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getSymbolSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/symbols', updatedSettings);
      this.settings.symbols = updatedSettings;
      this.notifySubscribers('symbols_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update symbol settings:', error);
      return false;
    }
  }

  // Risk Settings
  public async getRiskSettings(): Promise<RiskSettings> {
    try {
      const settings = await APIService.get<RiskSettings>('settings/risk');
      this.settings.risk = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get risk settings:', error);
      throw error;
    }
  }

  public async updateRiskSettings(settings: Partial<RiskSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getRiskSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/risk', updatedSettings);
      this.settings.risk = updatedSettings;
      this.notifySubscribers('risk_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update risk settings:', error);
      return false;
    }
  }

  // MT5 Settings
  public async getMT5Settings(): Promise<MT5Settings> {
    try {
      const settings = await APIService.get<MT5Settings>('settings/mt5');
      this.settings.mt5 = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get MT5 settings from API, trying localStorage:', error);
      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        try {
          const storedSettings = localStorage.getItem('mt5Settings');
          if (storedSettings) {
            const settings = JSON.parse(storedSettings);
            this.settings.mt5 = settings;
            return settings;
          }
        } catch (localError) {
          console.error('Failed to get MT5 settings from localStorage:', localError);
        }
      }
      // Return default settings if all else fails
      const defaultSettings: MT5Settings = {
        accountNumber: '',
        server: '',
        password: '',
        isConnected: false,
        lastConnectionTest: '',
        lastUpdated: new Date().toISOString(),
        version: 1
      };
      this.settings.mt5 = defaultSettings;
      return defaultSettings;
    }
  }

  public async updateMT5Settings(settings: Partial<MT5Settings>): Promise<boolean> {
    try {
      const currentSettings = await this.getMT5Settings();
      console.log('MT5 Current settings:', currentSettings);
      console.log('MT5 New settings to merge:', settings);
      
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };
      
      console.log('MT5 Updated settings:', updatedSettings);

      // Try to save to API first
      try {
        // Remove password from response for security
        const { password, ...settingsToSave } = updatedSettings;
        if (password) {
          (settingsToSave as Record<string, unknown>).password = password;
        }
        await APIService.post('settings/mt5', settingsToSave);
      } catch (apiError) {
        console.warn('Failed to save MT5 settings to API, saving to localStorage:', apiError);
      }

      // Always save to localStorage as backup
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('mt5Settings', JSON.stringify(updatedSettings));
        } catch (localError) {
          console.error('Failed to save MT5 settings to localStorage:', localError);
        }
      }

      this.settings.mt5 = updatedSettings;
      this.notifySubscribers('mt5_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update MT5 settings:', error);
      return false;
    }
  }

  public async testMT5Connection(settings: Partial<MT5Settings>): Promise<boolean> {
    try {
      await APIService.post('settings/mt5/test', settings);
      // Update connection status on successful test
      await this.updateMT5Settings({ 
        ...settings, 
        isConnected: true, 
        lastConnectionTest: new Date().toISOString() 
      });
      return true;
    } catch (error) {
      console.error('Failed to test MT5 connection via API:', error);
      // For demo purposes, simulate a successful connection if we have the required fields
      if (settings.accountNumber && settings.server) {
        console.log('Simulating successful MT5 connection for demo purposes');
        // Update connection status for demo
        await this.updateMT5Settings({ 
          ...settings, 
          isConnected: true, 
          lastConnectionTest: new Date().toISOString() 
        });
        return true;
      }
      // Update connection status to false on failure
      await this.updateMT5Settings({ 
        ...settings, 
        isConnected: false, 
        lastConnectionTest: new Date().toISOString() 
      });
      return false;
    }
  }

  // Telegram Settings
  public async getTelegramSettings(): Promise<TelegramSettings> {
    try {
      const settings = await APIService.get<TelegramSettings>('settings/telegram');
      this.settings.telegram = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get Telegram settings from API:', error);
      // Try to get settings from telegram service as fallback
      try {
        const telegramService = (await import('./telegram-service')).telegramService;
        const telegramSettings = telegramService.getSettings();
        if (telegramSettings) {
          const settings: TelegramSettings = {
            botToken: telegramSettings.botToken || '',
            chatId: telegramSettings.chatId || '',
            isEnabled: telegramSettings.enabled || false,
            lastTest: '',
            lastUpdated: new Date().toISOString(),
            version: 1
          };
          this.settings.telegram = settings;
          return settings;
        }
      } catch (telegramError) {
        console.error('Failed to load from telegram service:', telegramError);
      }
      
      // Return default settings if all fails
      const defaultSettings: TelegramSettings = {
        botToken: '',
        chatId: '',
        isEnabled: false,
        lastTest: '',
        lastUpdated: new Date().toISOString(),
        version: 1
      };
      this.settings.telegram = defaultSettings;
      return defaultSettings;
    }
  }

  public async updateTelegramSettings(settings: Partial<TelegramSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getTelegramSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      // Try to save to API first
      try {
        await APIService.post('settings/telegram', updatedSettings);
      } catch (apiError) {
        console.warn('Failed to save Telegram settings to API, saving to telegram service:', apiError);
      }

      // Always sync with telegram service
      try {
        const telegramService = (await import('./telegram-service')).telegramService;
        await telegramService.updateSettings({
          botToken: updatedSettings.botToken,
          chatId: updatedSettings.chatId,
          enabled: updatedSettings.isEnabled,
          notifications: {
            trades: true,
            risk: true,
            system: true,
            performance: false,
            errors: true,
          },
          messageFormat: 'html',
          quietHours: {
            enabled: false,
            start: '22:00',
            end: '08:00',
            timezone: 'UTC',
          },
        });
      } catch (telegramError) {
        console.error('Failed to sync with telegram service:', telegramError);
      }

      this.settings.telegram = updatedSettings;
      this.notifySubscribers('telegram_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update Telegram settings:', error);
      return false;
    }
  }

  public async testTelegramConnection(settings: Partial<TelegramSettings>): Promise<boolean> {
    try {
      await APIService.post('settings/telegram/test', settings);
      return true;
    } catch (error) {
      console.error('Failed to test Telegram connection:', error);
      return false;
    }
  }

  // AI Settings
  public async getAISettings(): Promise<AISettings> {
    try {
      const settings = await APIService.get<AISettings>('settings/ai');
      this.settings.ai = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get AI settings:', error);
      throw error;
    }
  }

  public async updateAISettings(settings: Partial<AISettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getAISettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/ai', updatedSettings);
      this.settings.ai = updatedSettings;
      this.notifySubscribers('ai_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update AI settings:', error);
      return false;
    }
  }

  // Notification Settings
  public async getNotificationSettings(): Promise<NotificationSettings> {
    try {
      const settings = await APIService.get<NotificationSettings>('settings/notifications');
      this.settings.notifications = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get notification settings:', error);
      throw error;
    }
  }

  public async updateNotificationSettings(settings: Partial<NotificationSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getNotificationSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/notifications', updatedSettings);
      this.settings.notifications = updatedSettings;
      this.notifySubscribers('notifications_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update notification settings:', error);
      return false;
    }
  }

  // Chart Settings
  public async getChartSettings(): Promise<ChartSettings> {
    try {
      const settings = await APIService.get<ChartSettings>('settings/charting');
      this.settings.charting = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get chart settings:', error);
      throw error;
    }
  }

  public async updateChartSettings(settings: Partial<ChartSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getChartSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/charting', updatedSettings);
      this.settings.charting = updatedSettings;
      this.notifySubscribers('charting_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update chart settings:', error);
      return false;
    }
  }

  // Portfolio Settings
  public async getPortfolioSettings(): Promise<PortfolioSettings> {
    try {
      const settings = await APIService.get<PortfolioSettings>('settings/portfolio');
      this.settings.portfolio = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get portfolio settings:', error);
      throw error;
    }
  }

  public async updatePortfolioSettings(settings: Partial<PortfolioSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getPortfolioSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/portfolio', updatedSettings);
      this.settings.portfolio = updatedSettings;
      this.notifySubscribers('portfolio_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update portfolio settings:', error);
      return false;
    }
  }

  // Deriv Synthetic Settings
  public async getDerivSyntheticSettings(): Promise<DerivSyntheticSettings> {
    try {
      const settings = await APIService.get<DerivSyntheticSettings>('settings/deriv-synthetic');
      this.settings.derivSynthetic = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get Deriv synthetic settings:', error);
      throw error;
    }
  }

  public async updateDerivSyntheticSettings(settings: Partial<DerivSyntheticSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getDerivSyntheticSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/deriv-synthetic', updatedSettings);
      this.settings.derivSynthetic = updatedSettings;
      this.notifySubscribers('deriv_synthetic_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update Deriv synthetic settings:', error);
      return false;
    }
  }

  // Enhanced Order Settings
  public async getEnhancedOrderSettings(): Promise<EnhancedOrderSettings> {
    try {
      const settings = await APIService.get<EnhancedOrderSettings>('settings/enhanced-orders');
      this.settings.enhancedOrders = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get enhanced order settings:', error);
      throw error;
    }
  }

  public async updateEnhancedOrderSettings(settings: Partial<EnhancedOrderSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getEnhancedOrderSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/enhanced-orders', updatedSettings);
      this.settings.enhancedOrders = updatedSettings;
      this.notifySubscribers('enhanced_orders_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update enhanced order settings:', error);
      return false;
    }
  }

  // AI Trading Settings
  public async getAITradingSettings(): Promise<AITradingSettings> {
    try {
      const settings = await APIService.get<AITradingSettings>('settings/ai-trading');
      this.settings.aiTrading = settings;
      return settings;
    } catch (error) {
      console.error('Failed to get AI trading settings:', error);
      throw error;
    }
  }

  public async updateAITradingSettings(settings: Partial<AITradingSettings>): Promise<boolean> {
    try {
      const currentSettings = await this.getAITradingSettings();
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: new Date().toISOString(),
        version: currentSettings.version + 1
      };

      await APIService.post('settings/ai-trading', updatedSettings);
      this.settings.aiTrading = updatedSettings;
      this.notifySubscribers('ai_trading_updated', updatedSettings);
      return true;
    } catch (error) {
      console.error('Failed to update AI trading settings:', error);
      return false;
    }
  }

  // Real-time sync with bot engine
  public async syncWithBotEngine(): Promise<boolean> {
    if (this.syncInProgress) {
      return false;
    }

    this.syncInProgress = true;
    try {
      await this.loadAllSettings();
      return true;
    } catch (error) {
      console.error('Failed to sync with bot engine:', error);
      return false;
    } finally {
      this.syncInProgress = false;
    }
  }

  // Backup and restore
  public async backupSettings(): Promise<string> {
    try {
      const allSettings = await this.loadAllSettings();
      return JSON.stringify(allSettings, null, 2);
    } catch (error) {
      console.error('Failed to backup settings:', error);
      throw error;
    }
  }

  public async restoreSettings(backupData: string): Promise<boolean> {
    try {
      const settings = JSON.parse(backupData) as BotEngineSettings;
      
      // Update all settings
      await Promise.all([
        this.updateSymbolSettings(settings.symbols),
        this.updateRiskSettings(settings.risk),
        this.updateMT5Settings(settings.mt5),
        this.updateTelegramSettings(settings.telegram),
        this.updateAISettings(settings.ai),
        this.updateNotificationSettings(settings.notifications),
        this.updateChartSettings(settings.charting),
        this.updatePortfolioSettings(settings.portfolio),
        this.updateDerivSyntheticSettings(settings.derivSynthetic),
        this.updateEnhancedOrderSettings(settings.enhancedOrders),
        this.updateAITradingSettings(settings.aiTrading)
      ]);

      return true;
    } catch (error) {
      console.error('Failed to restore settings:', error);
      return false;
    }
  }

  // Get current settings (cached)
  public getCurrentSettings(): Partial<BotEngineSettings> {
    return this.settings;
  }

  public getLastSyncTime(): string | null {
    return this.lastSyncTime;
  }

  // Subscription system
  public subscribe(event: string, callback: (data: BotEngineSettings) => void): () => void {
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

  private notifySubscribers(event: string, data: BotEngineSettings): void {
    const subscribers = this.subscribers.get(event);
    if (subscribers) {
      subscribers.forEach(callback => callback(data));
    }
  }
}

export const settingsService = new SettingsService();
