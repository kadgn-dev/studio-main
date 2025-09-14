"use client"

import { APIService } from '@/lib/api';

import { notificationService } from './notification-service';

export interface MarketData {
  symbol: string;
  bid: number;
  ask: number;
  last: number;
  high: number;
  low: number;
  volume: number;
  timestamp: string;
  spread: number;
  change: number;
  changePercent: number;
  open: number;
  previousClose: number;
}

export interface MarketDepth {
  symbol: string;
  timestamp: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  spread: number;
  totalBidVolume: number;
  totalAskVolume: number;
}

export interface OrderBookLevel {
  price: number;
  volume: number;
  orders: number;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  type: 'price_above' | 'price_below' | 'volume_spike' | 'volatility_spike';
  condition: number;
  currentValue: number;
  isActive: boolean;
  createdAt: string;
  triggeredAt?: string;
  message: string;
}

// News and economic events removed - not relevant for Deriv synthetics trading

export interface MarketScanner {
  id: string;
  name: string;
  criteria: ScannerCriteria;
  results: ScannerResult[];
  lastScan: string;
  isActive: boolean;
}

export interface ScannerCriteria {
  symbols?: string[];
  minVolume?: number;
  maxVolume?: number;
  minPrice?: number;
  maxPrice?: number;
  minChange?: number;
  maxChange?: number;
  minVolatility?: number;
  maxVolatility?: number;
  technicalIndicators?: TechnicalIndicator[];
  timeframes?: string[];
}

export interface TechnicalIndicator {
  name: string;
  condition: 'above' | 'below' | 'crosses_above' | 'crosses_below' | 'divergence';
  value: number;
  timeframe: string;
}

export interface ScannerResult {
  symbol: string;
  score: number;
  matches: string[];
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  volatility: number;
  timestamp: string;
}

export interface MarketOverview {
  totalSymbols: number;
  activeAlerts: number;
  marketStatus: 'open' | 'closed' | 'pre_market' | 'after_hours';
  topGainers: MarketData[];
  topLosers: MarketData[];
  mostActive: MarketData[];
  marketIndices: MarketIndex[];
  sectorPerformance: SectorPerformance[];
  lastUpdate: string;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
  timestamp: string;
}

export interface SectorPerformance {
  sector: string;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  timestamp: string;
}

export interface MarketDataConfig {
  symbols: string[];
  timeframes: string[];
  updateInterval: number;
  enableDepth: boolean;
  enableAlerts: boolean;
  enableScanner: boolean;
}

class MarketDataService {
  private marketData: Map<string, MarketData> = new Map();
  private marketDepth: Map<string, MarketDepth> = new Map();
  private priceAlerts: Map<string, PriceAlert> = new Map();
  private marketScanners: Map<string, MarketScanner> = new Map();
  private marketOverview: MarketOverview | null = null;
  private subscribers: Map<string, ((data: Record<string, unknown>) => void)[]> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;
  private config: MarketDataConfig = {
    symbols: ['Volatility 75 Index', 'Volatility 100 Index', 'Volatility 150 Index', 'Boom 500 Index', 'Crash 1000 Index'],
    timeframes: ['1M', '5M', '15M', '1H', '4H', '1D'],
    updateInterval: 1000,
    enableDepth: true,
    enableAlerts: true,
    enableScanner: true
  };

  constructor() {
    this.initializeService();
  }

  private initializeService(): void {
    this.loadStoredData();
    this.startDataUpdates();
    this.loadMarketOverview();
  }

  private loadStoredData(): void {
    try {
      const storedAlerts = localStorage.getItem('price_alerts');
      if (storedAlerts) {
        const alerts = JSON.parse(storedAlerts);
        alerts.forEach((alert: PriceAlert) => {
          this.priceAlerts.set(alert.id, alert);
        });
      }

      const storedScanners = localStorage.getItem('market_scanners');
      if (storedScanners) {
        const scanners = JSON.parse(storedScanners);
        scanners.forEach((scanner: MarketScanner) => {
          this.marketScanners.set(scanner.id, scanner);
        });
      }

      const storedConfig = localStorage.getItem('market_data_config');
      if (storedConfig) {
        this.config = { ...this.config, ...JSON.parse(storedConfig) };
      }
    } catch (error) {
      console.warn('Failed to load stored market data:', error);
    }
  }

  private startDataUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    this.updateInterval = setInterval(() => {
      this.updateMarketData();
      this.updatePriceAlerts();
      this.updateMarketScanners();
    }, this.config.updateInterval);
  }

  private async updateMarketData(): Promise<void> {
    try {
      // Get market data from bot engine - dashboard is display only
      const symbols = this.config.symbols.join(',');
      const data = await APIService.get<MarketData[]>(`market-data/live?symbols=${symbols}`);

      data.forEach(marketData => {
        this.marketData.set(marketData.symbol, marketData);
        this.notifySubscribers('market_data_update', marketData);
      });

      if (this.config.enableDepth) {
        await this.updateMarketDepth();
      }
    } catch (error) {
      console.error('Failed to fetch market data from bot engine:', error);
      // NO FALLBACK TO MOCK DATA - MT5 is the single source of truth
      // Log error and wait for next update cycle
      console.error('MT5 data source unavailable. Waiting for next update cycle.');
    }
  }

  private async updateMarketDepth(): Promise<void> {
    try {
      // Get market depth from bot engine - dashboard is display only
      const symbols = this.config.symbols.join(',');
      const depthData = await APIService.get<MarketDepth[]>(`market-data/depth?symbols=${symbols}`);

      depthData.forEach(depth => {
        this.marketDepth.set(depth.symbol, depth);
        this.notifySubscribers('market_depth_update', depth);
      });
    } catch (error) {
      console.warn('Failed to fetch market depth from bot engine:', error);
      // NO FALLBACK TO MOCK DATA - MT5 is the single source of truth
      console.error('MT5 data source unavailable. Waiting for next update cycle.');
    }
  }

  private async updatePriceAlerts(): Promise<void> {
    const activeAlerts = Array.from(this.priceAlerts.values()).filter(alert => alert.isActive);
    
    for (const alert of activeAlerts) {
      const marketData = this.marketData.get(alert.symbol);
      if (!marketData) continue;

      let shouldTrigger = false;
      let currentValue = 0;

      switch (alert.type) {
        case 'price_above':
          currentValue = marketData.last;
          shouldTrigger = currentValue > alert.condition;
          break;
        case 'price_below':
          currentValue = marketData.last;
          shouldTrigger = currentValue < alert.condition;
          break;
        case 'volume_spike':
          currentValue = marketData.volume;
          shouldTrigger = currentValue > alert.condition;
          break;
        case 'volatility_spike':
          currentValue = Math.abs(marketData.changePercent);
          shouldTrigger = currentValue > alert.condition;
          break;
      }

      if (shouldTrigger && !alert.triggeredAt) {
        alert.triggeredAt = new Date().toISOString();
        alert.isActive = false;
        alert.currentValue = currentValue;
        
        this.notifySubscribers('price_alert_triggered', alert);
        notificationService.addNotification({
          id: `alert_${alert.id}`,
          type: 'info',
          title: 'Price Alert Triggered',
          message: alert.message,
          timestamp: new Date().toISOString(),
          read: false,
          priority: 'high',
          category: 'trading'
        });
      }
    }

    this.savePriceAlerts();
  }

  private async updateMarketScanners(): Promise<void> {
    const activeScanners = Array.from(this.marketScanners.values()).filter(scanner => scanner.isActive);
    
    for (const scanner of activeScanners) {
      try {
        // Run scanner via bot engine - dashboard is display only
        const results = await APIService.post<ScannerResult[]>(`market-data/scanner/${scanner.id}/run`, {
          criteria: scanner.criteria
        });

        scanner.results = results;
        scanner.lastScan = new Date().toISOString();
        
        this.notifySubscribers('scanner_update', scanner);
      } catch (error) {
        console.warn(`Failed to run scanner ${scanner.id}:`, error);
        // NO FALLBACK TO MOCK DATA - MT5 is the single source of truth
        console.error('MT5 data source unavailable. Waiting for next update cycle.');
        scanner.results = [];
        scanner.lastScan = new Date().toISOString();
      }
    }

    this.saveMarketScanners();
  }

  private async loadMarketOverview(): Promise<void> {
    try {
      // Get market overview from bot engine - dashboard is display only
      const overview = await APIService.get<MarketOverview>('market-data/overview');
      this.marketOverview = overview;
      this.notifySubscribers('market_overview_update', overview);
    } catch (error) {
      console.warn('Failed to fetch market overview from bot engine:', error);
      // NO FALLBACK TO MOCK DATA - MT5 is the single source of truth
      console.error('MT5 data source unavailable. Waiting for next update cycle.');
      this.marketOverview = null;
    }
  }

  // Public API methods
  public async getMarketData(symbols?: string[]): Promise<MarketData[]> {
    try {
      const symbolsToFetch = symbols || this.config.symbols;
      // Get market data from bot engine - dashboard is display only
      const data = await APIService.get<MarketData[]>(`market-data/live`, {
        params: { symbols: symbolsToFetch.join(',') }
      });

      data.forEach(marketData => {
        this.marketData.set(marketData.symbol, marketData);
      });

      return data;
    } catch (error) {
      console.warn('Failed to fetch market data from bot engine:', error);
      // Fallback to stored data
      return Array.from(this.marketData.values());
    }
  }

  public async getMarketDepth(symbol: string): Promise<MarketDepth | null> {
    try {
      // Get market depth from bot engine - dashboard is display only
      const depth = await APIService.get<MarketDepth>(`market-data/depth/${symbol}`);
      this.marketDepth.set(symbol, depth);
      return depth;
    } catch (error) {
      console.warn('Failed to fetch market depth from bot engine:', error);
      // Fallback to stored data
      return this.marketDepth.get(symbol) || null;
    }
  }

  // News and economic events methods removed - not relevant for Deriv synthetics

  public async createPriceAlert(alert: Omit<PriceAlert, 'id' | 'createdAt'>): Promise<PriceAlert> {
    try {
      // Create price alert via bot engine - dashboard is display only
      const newAlert = await APIService.post<PriceAlert>('market-data/alerts', alert);
      
      this.priceAlerts.set(newAlert.id, newAlert);
      this.notifySubscribers('price_alert_created', newAlert);
      this.savePriceAlerts();
      
      return newAlert;
    } catch (error) {
      console.warn('Failed to create price alert via bot engine:', error);
      // Fallback to local creation
      const localAlert: PriceAlert = {
        ...alert,
        id: `alert_${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      
      this.priceAlerts.set(localAlert.id, localAlert);
      this.savePriceAlerts();
      return localAlert;
    }
  }

  public async updatePriceAlert(id: string, updates: Partial<PriceAlert>): Promise<boolean> {
    try {
      // Update price alert via bot engine - dashboard is display only
      await APIService.put(`market-data/alerts/${id}`, updates);
      
      const alert = this.priceAlerts.get(id);
      if (alert) {
        Object.assign(alert, updates);
        this.notifySubscribers('price_alert_updated', alert);
        this.savePriceAlerts();
      }
      
      return true;
    } catch (error) {
      console.warn('Failed to update price alert via bot engine:', error);
      // Fallback to local update
      const alert = this.priceAlerts.get(id);
      if (alert) {
        Object.assign(alert, updates);
        this.savePriceAlerts();
        return true;
      }
      return false;
    }
  }

  public async deletePriceAlert(id: string): Promise<boolean> {
    try {
      // Delete price alert via bot engine - dashboard is display only
      await APIService.delete(`market-data/alerts/${id}`);
      
      this.priceAlerts.delete(id);
      this.notifySubscribers('price_alert_deleted', { id });
      this.savePriceAlerts();
      
      return true;
    } catch (error) {
      console.warn('Failed to delete price alert via bot engine:', error);
      // Fallback to local deletion
      this.priceAlerts.delete(id);
      this.savePriceAlerts();
      return true;
    }
  }

  public async createMarketScanner(scanner: Omit<MarketScanner, 'id' | 'lastScan' | 'results'>): Promise<MarketScanner> {
    try {
      // Create market scanner via bot engine - dashboard is display only
      const newScanner = await APIService.post<MarketScanner>('market-data/scanners', scanner);
      
      this.marketScanners.set(newScanner.id, newScanner);
      this.notifySubscribers('scanner_created', newScanner);
      this.saveMarketScanners();
      
      return newScanner;
    } catch (error) {
      console.warn('Failed to create market scanner via bot engine:', error);
      // Fallback to local creation
      const localScanner: MarketScanner = {
        ...scanner,
        id: `scanner_${Date.now()}`,
        lastScan: new Date().toISOString(),
        results: []
      };
      
      this.marketScanners.set(localScanner.id, localScanner);
      this.saveMarketScanners();
      return localScanner;
    }
  }

  public async runMarketScanner(id: string): Promise<ScannerResult[]> {
    try {
      // Run market scanner via bot engine - dashboard is display only
      const results = await APIService.post<ScannerResult[]>(`market-data/scanners/${id}/run`, {});
      
      const scanner = this.marketScanners.get(id);
      if (scanner) {
        scanner.results = results;
        scanner.lastScan = new Date().toISOString();
        this.notifySubscribers('scanner_results', { id, results });
        this.saveMarketScanners();
      }
      
      return results;
    } catch (error) {
      console.warn('Failed to run market scanner via bot engine:', error);
      // Fallback to stored results
      const scanner = this.marketScanners.get(id);
      return scanner ? scanner.results : [];
    }
  }

  public async getMarketOverview(): Promise<MarketOverview | null> {
    try {
      // Get market overview from bot engine - dashboard is display only
      const overview = await APIService.get<MarketOverview>('market-data/overview');
      this.marketOverview = overview;
      return overview;
    } catch (error) {
      console.warn('Failed to fetch market overview from bot engine:', error);
      return this.marketOverview;
    }
  }

  public updateConfig(config: Partial<MarketDataConfig>): void {
    this.config = { ...this.config, ...config };
    localStorage.setItem('market_data_config', JSON.stringify(this.config));
    
    if (config.updateInterval) {
      this.startDataUpdates();
    }
    
    this.notifySubscribers('config_updated', this.config);
  }

  public getConfig(): MarketDataConfig {
    return { ...this.config };
  }

  public getPriceAlerts(): PriceAlert[] {
    return Array.from(this.priceAlerts.values());
  }

  public getMarketScanners(): MarketScanner[] {
    return Array.from(this.marketScanners.values());
  }

  public getMarketDataForSymbol(symbol: string): MarketData | null {
    return this.marketData.get(symbol) || null;
  }

  public getMarketDepthForSymbol(symbol: string): MarketDepth | null {
    return this.marketDepth.get(symbol) || null;
  }

  // Event subscription
  public subscribe(event: string, callback: (data: Record<string, unknown>) => void): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, []);
    }
    this.subscribers.get(event)!.push(callback);

    return () => {
      const subscribers = this.subscribers.get(event) || [];
      const index = subscribers.indexOf(callback);
      if (index > -1) {
        subscribers.splice(index, 1);
      }
    };
  }

  private notifySubscribers(event: string, data: Record<string, unknown>): void {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => callback(data));
  }

  private savePriceAlerts(): void {
    try {
      localStorage.setItem('price_alerts', JSON.stringify(Array.from(this.priceAlerts.values())));
    } catch (error) {
      console.warn('Failed to save price alerts:', error);
    }
  }

  private saveMarketScanners(): void {
    try {
      localStorage.setItem('market_scanners', JSON.stringify(Array.from(this.marketScanners.values())));
    } catch (error) {
      console.warn('Failed to save market scanners:', error);
    }
  }

  // REMOVED: Mock data generators - MT5 is the single source of truth
  // All market data must come from MT5 through the bot engine

  // REMOVED: Mock market depth generator - MT5 is the single source of truth
  // All market depth data must come from MT5 through the bot engine

  // REMOVED: Mock scanner results generator - MT5 is the single source of truth
  // All scanner results must come from MT5 through the bot engine

  // REMOVED: Mock market overview generator - MT5 is the single source of truth
  // All market overview data must come from MT5 through the bot engine
}

export const marketDataService = new MarketDataService();
