"use client"

import type { Trade, LogEvent, AnalyticsData, PnLDataPoint, Signal, AccountStatus } from "@/types";

export interface ExportOptions {
  format: 'csv' | 'json' | 'excel' | 'pdf';
  dateRange: {
    start: Date;
    end: Date;
  };
  dataTypes: ('trades' | 'logs' | 'analytics' | 'pnl' | 'signals' | 'account')[];
  includeMetadata: boolean;
  compression: boolean;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  options: ExportOptions;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduledExport {
  id: string;
  name: string;
  template: ExportTemplate;
  schedule: {
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string; // HH:MM format
    dayOfWeek?: number; // 0-6 for weekly
    dayOfMonth?: number; // 1-31 for monthly
  };
  emailDelivery: {
    enabled: boolean;
    recipients: string[];
    subject: string;
  };
  isActive: boolean;
  lastRun?: Date;
  nextRun: Date;
  createdAt: Date;
}

export interface DataValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  summary: {
    totalRecords: number;
    validRecords: number;
    invalidRecords: number;
    missingFields: number;
  };
}

export class DataExportService {
  private static instance: DataExportService;
  private templates: ExportTemplate[] = [];
  private scheduledExports: ScheduledExport[] = [];

  private constructor() {
    this.loadTemplates();
    this.loadScheduledExports();
    this.initializeDefaultTemplates();
  }

  public static getInstance(): DataExportService {
    if (!DataExportService.instance) {
      DataExportService.instance = new DataExportService();
    }
    return DataExportService.instance;
  }

  // Template Management
  private loadTemplates(): void {
    try {
      const stored = localStorage.getItem('export_templates');
      if (stored) {
        this.templates = JSON.parse(stored).map((t: Record<string, unknown>) => ({
          ...t,
          createdAt: new Date(t.createdAt),
          updatedAt: new Date(t.updatedAt)
        }));
      }
    } catch (error) {
      console.error('Failed to load export templates:', error);
    }
  }

  private saveTemplates(): void {
    try {
      localStorage.setItem('export_templates', JSON.stringify(this.templates));
    } catch (error) {
      console.error('Failed to save export templates:', error);
    }
  }

  private initializeDefaultTemplates(): void {
    if (this.templates.length === 0) {
      const defaultTemplates: ExportTemplate[] = [
        {
          id: 'trading-report',
          name: 'Trading Report',
          description: 'Complete trading performance report',
          options: {
            format: 'pdf',
            dateRange: {
              start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
              end: new Date()
            },
            dataTypes: ['trades', 'analytics', 'pnl'],
            includeMetadata: true,
            compression: false
          },
          isDefault: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'trades-csv',
          name: 'Trades CSV',
          description: 'Export trades to CSV format',
          options: {
            format: 'csv',
            dateRange: {
              start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
              end: new Date()
            },
            dataTypes: ['trades'],
            includeMetadata: false,
            compression: false
          },
          isDefault: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'system-logs',
          name: 'System Logs',
          description: 'Export system logs for debugging',
          options: {
            format: 'json',
            dateRange: {
              start: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
              end: new Date()
            },
            dataTypes: ['logs'],
            includeMetadata: true,
            compression: true
          },
          isDefault: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      this.templates = defaultTemplates;
      this.saveTemplates();
    }
  }

  public getTemplates(): ExportTemplate[] {
    return [...this.templates];
  }

  public createTemplate(template: Omit<ExportTemplate, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newTemplate: ExportTemplate = {
      ...template,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.templates.push(newTemplate);
    this.saveTemplates();
    return id;
  }

  public updateTemplate(id: string, updates: Partial<ExportTemplate>): boolean {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return false;

    this.templates[index] = {
      ...this.templates[index],
      ...updates,
      updatedAt: new Date()
    };
    this.saveTemplates();
    return true;
  }

  public deleteTemplate(id: string): boolean {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return false;

    this.templates.splice(index, 1);
    this.saveTemplates();
    return true;
  }

  // Data Export
  public async exportData(
    data: {
      trades?: Trade[];
      logs?: LogEvent[];
      analytics?: AnalyticsData;
      pnl?: PnLDataPoint[];
      signals?: Signal[];
      account?: AccountStatus;
    },
    options: ExportOptions
  ): Promise<Blob> {
    const filteredData = this.filterDataByDateRange(data, options.dateRange);
    const validatedData = this.validateData(filteredData);

    if (!validatedData.isValid) {
      throw new Error(`Data validation failed: ${validatedData.errors.join(', ')}`);
    }

    switch (options.format) {
      case 'csv':
        return this.exportToCSV(filteredData, options);
      case 'json':
        return this.exportToJSON(filteredData, options);
      case 'excel':
        return this.exportToExcel(filteredData, options);
      case 'pdf':
        return this.exportToPDF(filteredData, options);
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  private filterDataByDateRange(data: Record<string, unknown>, dateRange: { start: Date; end: Date }) {
    const filtered: Record<string, unknown> = {};

    if (data.trades) {
      filtered.trades = data.trades.filter((trade: Trade) => {
        const tradeDate = new Date(trade.timestamp || Date.now());
        return tradeDate >= dateRange.start && tradeDate <= dateRange.end;
      });
    }

    if (data.logs) {
      filtered.logs = data.logs.filter((log: LogEvent) => {
        const logDate = new Date(log.timestamp);
        return logDate >= dateRange.start && logDate <= dateRange.end;
      });
    }

    if (data.signals) {
      filtered.signals = data.signals.filter((signal: Signal) => {
        const signalDate = new Date(signal.timestamp);
        return signalDate >= dateRange.start && signalDate <= dateRange.end;
      });
    }

    if (data.pnl) {
      filtered.pnl = data.pnl.filter((point: PnLDataPoint) => {
        const pointDate = new Date(point.timestamp || Date.now());
        return pointDate >= dateRange.start && pointDate <= dateRange.end;
      });
    }

    // Analytics and account data don't need date filtering
    if (data.analytics) filtered.analytics = data.analytics;
    if (data.account) filtered.account = data.account;

    return filtered;
  }

  private validateData(data: Record<string, unknown>): DataValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    let totalRecords = 0;
    let validRecords = 0;
    let invalidRecords = 0;
    const missingFields = 0;

    // Validate trades
    if (data.trades) {
      data.trades.forEach((trade: Trade, index: number) => {
        totalRecords++;
        let isValid = true;

        if (!trade.id) {
          errors.push(`Trade ${index}: Missing ID`);
          isValid = false;
        }
        if (!trade.symbol) {
          errors.push(`Trade ${index}: Missing symbol`);
          isValid = false;
        }
        if (!trade.direction) {
          errors.push(`Trade ${index}: Missing direction`);
          isValid = false;
        }
        if (trade.lotSize <= 0) {
          warnings.push(`Trade ${index}: Invalid lot size`);
        }

        if (isValid) {
          validRecords++;
        } else {
          invalidRecords++;
        }
      });
    }

    // Validate logs
    if (data.logs) {
      data.logs.forEach((log: LogEvent, index: number) => {
        totalRecords++;
        let isValid = true;

        if (!log.id) {
          errors.push(`Log ${index}: Missing ID`);
          isValid = false;
        }
        if (!log.message) {
          errors.push(`Log ${index}: Missing message`);
          isValid = false;
        }
        if (!log.timestamp) {
          errors.push(`Log ${index}: Missing timestamp`);
          isValid = false;
        }

        if (isValid) {
          validRecords++;
        } else {
          invalidRecords++;
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      summary: {
        totalRecords,
        validRecords,
        invalidRecords,
        missingFields
      }
    };
  }

  private async exportToCSV(data: Record<string, unknown>, options: ExportOptions): Promise<Blob> {
    const csvContent = this.generateCSV(data, options);
    return new Blob([csvContent], { type: 'text/csv' });
  }

  private generateCSV(data: Record<string, unknown>, options: ExportOptions): string {
    let csvContent = '';

    if (options.includeMetadata) {
      csvContent += `# Export Metadata\n`;
      csvContent += `# Generated: ${new Date().toISOString()}\n`;
      csvContent += `# Date Range: ${options.dateRange.start.toISOString()} to ${options.dateRange.end.toISOString()}\n`;
      csvContent += `# Data Types: ${options.dataTypes.join(', ')}\n\n`;
    }

    // Export trades
    if (data.trades && data.trades.length > 0) {
      csvContent += 'Trades\n';
      csvContent += 'ID,Symbol,Direction,Lot Size,Entry Price,Stop Loss,Take Profit,P&L,Status,Timestamp\n';
      data.trades.forEach((trade: Trade) => {
        csvContent += `${trade.id},${trade.symbol},${trade.direction},${trade.lotSize},${trade.entryPrice},${trade.stopLoss},${trade.takeProfit},${trade.pnl},${trade.status},${trade.timestamp}\n`;
      });
      csvContent += '\n';
    }

    // Export logs
    if (data.logs && data.logs.length > 0) {
      csvContent += 'Logs\n';
      csvContent += 'ID,Type,Message,Timestamp\n';
      data.logs.forEach((log: LogEvent) => {
        csvContent += `${log.id},${log.type},"${log.message.replace(/"/g, '""')}",${log.timestamp}\n`;
      });
      csvContent += '\n';
    }

    return csvContent;
  }

  private async exportToJSON(data: Record<string, unknown>, options: ExportOptions): Promise<Blob> {
    const exportData: Record<string, unknown> = {
      metadata: options.includeMetadata ? {
        generated: new Date().toISOString(),
        dateRange: options.dateRange,
        dataTypes: options.dataTypes,
        version: '1.0'
      } : undefined,
      data
    };

    const jsonContent = JSON.stringify(exportData, null, 2);
    return new Blob([jsonContent], { type: 'application/json' });
  }

  private async exportToExcel(data: Record<string, unknown>, options: ExportOptions): Promise<Blob> {
    // For now, return a simple CSV format
    // In a real implementation, you would use a library like xlsx
    const csvContent = this.generateCSV(data, options);
    return new Blob([csvContent], { type: 'application/vnd.ms-excel' });
  }

  private async exportToPDF(data: Record<string, unknown>, options: ExportOptions): Promise<Blob> {
    // For now, return a simple text format
    // In a real implementation, you would use a library like jsPDF
    let pdfContent = '';

    if (options.includeMetadata) {
      pdfContent += `Trading Report\n`;
      pdfContent += `Generated: ${new Date().toISOString()}\n`;
      pdfContent += `Date Range: ${options.dateRange.start.toISOString()} to ${options.dateRange.end.toISOString()}\n\n`;
    }

    if (data.trades && data.trades.length > 0) {
      pdfContent += `Trades (${data.trades.length})\n`;
      data.trades.forEach((trade: Trade) => {
        pdfContent += `${trade.symbol} ${trade.direction} ${trade.lotSize} lots - P&L: ${trade.pnl}\n`;
      });
      pdfContent += '\n';
    }

    return new Blob([pdfContent], { type: 'application/pdf' });
  }

  // Scheduled Exports
  private loadScheduledExports(): void {
    try {
      const stored = localStorage.getItem('scheduled_exports');
      if (stored) {
        this.scheduledExports = JSON.parse(stored).map((s: Record<string, unknown>) => ({
          ...s,
          createdAt: new Date(s.createdAt),
          lastRun: s.lastRun ? new Date(s.lastRun) : undefined,
          nextRun: new Date(s.nextRun)
        }));
      }
    } catch (error) {
      console.error('Failed to load scheduled exports:', error);
    }
  }

  private saveScheduledExports(): void {
    try {
      localStorage.setItem('scheduled_exports', JSON.stringify(this.scheduledExports));
    } catch (error) {
      console.error('Failed to save scheduled exports:', error);
    }
  }

  public getScheduledExports(): ScheduledExport[] {
    return [...this.scheduledExports];
  }

  public createScheduledExport(exportConfig: Omit<ScheduledExport, 'id' | 'createdAt' | 'nextRun'>): string {
    const id = `scheduled_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const nextRun = this.calculateNextRun(exportConfig.schedule);
    
    const newScheduledExport: ScheduledExport = {
      ...exportConfig,
      id,
      createdAt: new Date(),
      nextRun
    };

    this.scheduledExports.push(newScheduledExport);
    this.saveScheduledExports();
    return id;
  }

  private calculateNextRun(schedule: ScheduledExport['schedule']): Date {
    const now = new Date();
    const [hours, minutes] = schedule.time.split(':').map(Number);
    
    const nextRun = new Date(now);
    nextRun.setHours(hours, minutes, 0, 0);

    switch (schedule.frequency) {
      case 'daily':
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 1);
        }
        break;
      case 'weekly':
        const targetDay = schedule.dayOfWeek || 0;
        const currentDay = nextRun.getDay();
        const daysUntilTarget = (targetDay - currentDay + 7) % 7;
        nextRun.setDate(nextRun.getDate() + (daysUntilTarget === 0 && nextRun <= now ? 7 : daysUntilTarget));
        break;
      case 'monthly':
        const targetDate = schedule.dayOfMonth || 1;
        nextRun.setDate(targetDate);
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
        }
        break;
    }

    return nextRun;
  }

  // Backup and Restore
  public async createBackup(): Promise<Blob> {
    const backupData = {
      timestamp: new Date().toISOString(),
      version: '1.0',
      data: {
        templates: this.templates,
        scheduledExports: this.scheduledExports
      }
    };

    const jsonContent = JSON.stringify(backupData, null, 2);
    return new Blob([jsonContent], { type: 'application/json' });
  }

  public async restoreBackup(backupBlob: Blob): Promise<boolean> {
    try {
      const text = await backupBlob.text();
      const backupData = JSON.parse(text);

      if (backupData.data.templates) {
        this.templates = backupData.data.templates.map((t: Record<string, unknown>) => ({
          ...t,
          createdAt: new Date(t.createdAt),
          updatedAt: new Date(t.updatedAt)
        }));
        this.saveTemplates();
      }

      if (backupData.data.scheduledExports) {
        this.scheduledExports = backupData.data.scheduledExports.map((s: Record<string, unknown>) => ({
          ...s,
          createdAt: new Date(s.createdAt),
          lastRun: s.lastRun ? new Date(s.lastRun) : undefined,
          nextRun: new Date(s.nextRun)
        }));
        this.saveScheduledExports();
      }

      return true;
    } catch (error) {
      console.error('Failed to restore backup:', error);
      return false;
    }
  }
}

// Export singleton instance
export const dataExportService = DataExportService.getInstance();
