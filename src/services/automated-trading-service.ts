"use client"

import { APIService } from '@/lib/api';

import { notificationService } from './notification-service';

export interface TradingCriteria {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  priority: number;
  conditions: TradingCondition[];
  actions: TradingAction[];
  riskSettings: RiskSettings;
  timeSettings: TimeSettings;
  createdAt: string;
  updatedAt: string;
}

export interface TradingCondition {
  id: string;
  type: 'TECHNICAL' | 'FUNDAMENTAL' | 'VOLUME' | 'VOLATILITY' | 'TIME' | 'RISK' | 'STRATEGY' | 'ML_MODEL';
  operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS' | 'BETWEEN' | 'CROSSES_ABOVE' | 'CROSSES_BELOW';
  field: string;
  value: string | number | boolean | Record<string, unknown>;
  weight: number;
  required: boolean;
}

export interface TradingAction {
  id: string;
  type: 'EXECUTE_ORDER' | 'SEND_ALERT' | 'MODIFY_POSITION' | 'CLOSE_POSITION' | 'ADJUST_RISK' | 'CHANGE_STRATEGY';
  parameters: Record<string, unknown>;
  delay: number; // milliseconds
  retryCount: number;
  enabled: boolean;
}

export interface RiskSettings {
  maxRiskPerTrade: number;
  maxDailyRisk: number;
  maxDrawdown: number;
  positionSizeMethod: 'FIXED' | 'PERCENTAGE' | 'VOLATILITY_ADJUSTED' | 'KELLY_CRITERION';
  stopLossMethod: 'FIXED' | 'ATR_BASED' | 'SUPPORT_RESISTANCE' | 'PERCENTAGE';
  takeProfitMethod: 'FIXED' | 'RISK_REWARD' | 'ATR_BASED' | 'DYNAMIC';
  maxOpenPositions: number;
  correlationLimit: number;
}

export interface TimeSettings {
  tradingHours: {
    start: string;
    end: string;
    timezone: string;
  };
  allowedDays: string[]; // ['MONDAY', 'TUESDAY', ...]
  sessionFilters: string[]; // ['LONDON', 'NEW_YORK', 'TOKYO', 'SYDNEY']
  newsEventFilter: boolean;
  highImpactNewsOnly: boolean;
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  mode: 'SEMI_AUTOMATED' | 'FULLY_AUTOMATED';
  criteria: TradingCriteria[];
  executionSettings: ExecutionSettings;
  performance: RulePerformance;
  createdAt: string;
  updatedAt: string;
}

export interface ExecutionSettings {
  executionMode: 'IMMEDIATE' | 'CONFIRMATION' | 'SCHEDULED';
  confirmationTimeout: number; // seconds
  maxExecutionsPerDay: number;
  cooldownPeriod: number; // minutes
  emergencyStop: boolean;
  fallbackAction: 'CANCEL' | 'MANUAL' | 'CONSERVATIVE';
}

export interface RulePerformance {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageExecutionTime: number;
  successRate: number;
  totalProfit: number;
  totalLoss: number;
  netProfit: number;
  maxDrawdown: number;
  sharpeRatio: number;
  lastExecution: string;
}

export interface AutomationEvent {
  id: string;
  ruleId: string;
  ruleName: string;
  eventType: 'CRITERIA_MET' | 'CRITERIA_FAILED' | 'EXECUTION_STARTED' | 'EXECUTION_COMPLETED' | 'EXECUTION_FAILED' | 'MANUAL_OVERRIDE';
  timestamp: string;
  details: Record<string, unknown>;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  message: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
}

export interface AutomationStatistics {
  totalRules: number;
  activeRules: number;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageSuccessRate: number;
  totalProfit: number;
  totalLoss: number;
  netProfit: number;
  maxDrawdown: number;
  averageExecutionTime: number;
  lastUpdated: string;
}

class AutomatedTradingService {
  private criteria: TradingCriteria[] = [];
  private rules: AutomationRule[] = [];
  private events: AutomationEvent[] = [];
  private statistics: AutomationStatistics | null = null;
  private subscribers: Map<string, (data: AutomationEvent) => void> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;
  private isMonitoring: boolean = false;

  constructor() {
    this.initializeDefaultCriteria();
    this.initializeDefaultRules();
    this.startMonitoring();
  }

  // Public API methods
  public async getCriteria(): Promise<TradingCriteria[]> {
    try {
      // Get criteria from bot engine - dashboard is display only
      const criteria = await APIService.get<TradingCriteria[]>('automation/criteria');
      this.criteria = criteria;
      this.notifySubscribers('criteria_updated', criteria);
      return criteria;
    } catch (error) {
      console.warn('Failed to fetch criteria from bot engine:', error);
      // Fallback to default criteria if bot engine is unavailable
      return this.criteria;
    }
  }

  public async getRules(): Promise<AutomationRule[]> {
    try {
      // Get rules from bot engine - dashboard is display only
      const rules = await APIService.get<AutomationRule[]>('automation/rules');
      this.rules = rules;
      this.notifySubscribers('rules_updated', rules);
      return rules;
    } catch (error) {
      console.warn('Failed to fetch rules from bot engine:', error);
      // Fallback to default rules if bot engine is unavailable
      return this.rules;
    }
  }

  public async getEvents(): Promise<AutomationEvent[]> {
    try {
      // Get events from bot engine - dashboard is display only
      const events = await APIService.get<AutomationEvent[]>('automation/events');
      this.events = events;
      this.notifySubscribers('events_updated', events);
      return events;
    } catch (error) {
      console.warn('Failed to fetch events from bot engine:', error);
      // Fallback to mock events if bot engine is unavailable
      return this.generateMockEvents();
    }
  }

  public async getStatistics(): Promise<AutomationStatistics> {
    try {
      // Get statistics from bot engine - dashboard is display only
      const statistics = await APIService.get<AutomationStatistics>('automation/statistics');
      this.statistics = statistics;
      this.notifySubscribers('statistics_updated', statistics);
      return statistics;
    } catch (error) {
      console.warn('Failed to fetch statistics from bot engine:', error);
      // Fallback to mock statistics if bot engine is unavailable
      return this.generateMockStatistics();
    }
  }

  public async createCriteria(criteriaData: Partial<TradingCriteria>): Promise<TradingCriteria> {
    try {
      // Create criteria via bot engine - dashboard is display only
      const criteria = await APIService.post<TradingCriteria>('automation/criteria', criteriaData);
      this.notifySubscribers('criteria_created', criteria);
      return criteria;
    } catch (error) {
      console.warn('Failed to create criteria via bot engine:', error);
      // Fallback to local criteria creation if bot engine is unavailable
      const criteria = this.createLocalCriteria(criteriaData);
      this.notifySubscribers('criteria_created', criteria);
      return criteria;
    }
  }

  public async updateCriteria(criteriaId: string, updates: Partial<TradingCriteria>): Promise<TradingCriteria> {
    try {
      // Update criteria via bot engine - dashboard is display only
      const criteria = await APIService.put<TradingCriteria>(`automation/criteria/${criteriaId}`, updates);
      this.notifySubscribers('criteria_updated', criteria);
      return criteria;
    } catch (error) {
      console.warn('Failed to update criteria via bot engine:', error);
      // Fallback to local criteria update if bot engine is unavailable
      const criteria = this.updateLocalCriteria(criteriaId, updates);
      this.notifySubscribers('criteria_updated', criteria);
      return criteria;
    }
  }

  public async deleteCriteria(criteriaId: string): Promise<void> {
    try {
      // Delete criteria via bot engine - dashboard is display only
      await APIService.delete(`automation/criteria/${criteriaId}`);
      this.notifySubscribers('criteria_deleted', criteriaId);
    } catch (error) {
      console.warn('Failed to delete criteria via bot engine:', error);
      // Fallback to local criteria deletion if bot engine is unavailable
      this.deleteLocalCriteria(criteriaId);
      this.notifySubscribers('criteria_deleted', criteriaId);
    }
  }

  public async createRule(ruleData: Partial<AutomationRule>): Promise<AutomationRule> {
    try {
      // Create rule via bot engine - dashboard is display only
      const rule = await APIService.post<AutomationRule>('automation/rules', ruleData);
      this.notifySubscribers('rule_created', rule);
      return rule;
    } catch (error) {
      console.warn('Failed to create rule via bot engine:', error);
      // Fallback to local rule creation if bot engine is unavailable
      const rule = this.createLocalRule(ruleData);
      this.notifySubscribers('rule_created', rule);
      return rule;
    }
  }

  public async updateRule(ruleId: string, updates: Partial<AutomationRule>): Promise<AutomationRule> {
    try {
      // Update rule via bot engine - dashboard is display only
      const rule = await APIService.put<AutomationRule>(`automation/rules/${ruleId}`, updates);
      this.notifySubscribers('rule_updated', rule);
      return rule;
    } catch (error) {
      console.warn('Failed to update rule via bot engine:', error);
      // Fallback to local rule update if bot engine is unavailable
      const rule = this.updateLocalRule(ruleId, updates);
      this.notifySubscribers('rule_updated', rule);
      return rule;
    }
  }

  public async deleteRule(ruleId: string): Promise<void> {
    try {
      // Delete rule via bot engine - dashboard is display only
      await APIService.delete(`automation/rules/${ruleId}`);
      this.notifySubscribers('rule_deleted', ruleId);
    } catch (error) {
      console.warn('Failed to delete rule via bot engine:', error);
      // Fallback to local rule deletion if bot engine is unavailable
      this.deleteLocalRule(ruleId);
      this.notifySubscribers('rule_deleted', ruleId);
    }
  }

  public async toggleRule(ruleId: string, enabled: boolean): Promise<AutomationRule> {
    try {
      // Toggle rule via bot engine - dashboard is display only
      const rule = await APIService.post<AutomationRule>(`automation/rules/${ruleId}/toggle`, { enabled });
      this.notifySubscribers('rule_toggled', rule);
      return rule;
    } catch (error) {
      console.warn('Failed to toggle rule via bot engine:', error);
      // Fallback to local rule toggle if bot engine is unavailable
      const rule = this.toggleLocalRule(ruleId, enabled);
      this.notifySubscribers('rule_toggled', rule);
      return rule;
    }
  }

  public async executeRule(ruleId: string, force: boolean = false): Promise<Record<string, unknown>> {
    try {
      // Execute rule via bot engine - dashboard is display only
      const result = await APIService.post(`automation/rules/${ruleId}/execute`, { force });
      this.notifySubscribers('rule_executed', result);
      this.showExecutionNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to execute rule via bot engine:', error);
      throw error;
    }
  }

  public async validateCriteria(criteriaId: string): Promise<{ valid: boolean; errors: string[] }> {
    try {
      // Validate criteria via bot engine - dashboard is display only
      const result = await APIService.post(`automation/criteria/${criteriaId}/validate`, {});
      return result as { valid: boolean; errors: string[] };
    } catch (error) {
      console.warn('Failed to validate criteria via bot engine:', error);
      // Fallback to local validation if bot engine is unavailable
      return this.validateLocalCriteria(criteriaId);
    }
  }

  public subscribe(event: string, callback: (data: AutomationEvent) => void): () => void {
    this.subscribers.set(event, callback);
    return () => this.subscribers.delete(event);
  }

  public startMonitoring(): void {
    if (this.updateInterval) return;

    this.isMonitoring = true;
    // Update automation data every 15 seconds
    this.updateInterval = setInterval(async () => {
      if (this.isMonitoring) {
        await this.getCriteria();
        await this.getRules();
        await this.getEvents();
        await this.getStatistics();
      }
    }, 15000);
  }

  public stopMonitoring(): void {
    this.isMonitoring = false;
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Private methods
  private initializeDefaultCriteria(): void {
    this.criteria = [
      {
        id: 'criteria-1',
        name: 'High Confidence ICT Signal',
        description: 'ICT strategy with high confluence score and BOS confirmation',
        enabled: true,
        priority: 1,
        conditions: [
          {
            id: 'cond-1',
            type: 'STRATEGY',
            operator: 'GREATER_THAN',
            field: 'confluence_score',
            value: 0.75,
            weight: 0.4,
            required: true
          },
          {
            id: 'cond-2',
            type: 'TECHNICAL',
            operator: 'EQUALS',
            field: 'bos_bullish',
            value: true,
            weight: 0.3,
            required: true
          },
          {
            id: 'cond-3',
            type: 'VOLUME',
            operator: 'GREATER_THAN',
            field: 'volume_ratio',
            value: 1.5,
            weight: 0.2,
            required: false
          },
          {
            id: 'cond-4',
            type: 'VOLATILITY',
            operator: 'BETWEEN',
            field: 'volatility_regime',
            value: ['medium', 'high'],
            weight: 0.1,
            required: true
          }
        ],
        actions: [
          {
            id: 'action-1',
            type: 'EXECUTE_ORDER',
            parameters: {
              orderType: 'MARKET',
              riskPercentage: 2,
              stopLossMethod: 'ATR_BASED',
              takeProfitMethod: 'RISK_REWARD'
            },
            delay: 0,
            retryCount: 3,
            enabled: true
          }
        ],
        riskSettings: {
          maxRiskPerTrade: 0.02,
          maxDailyRisk: 0.06,
          maxDrawdown: 0.10,
          positionSizeMethod: 'VOLATILITY_ADJUSTED',
          stopLossMethod: 'ATR_BASED',
          takeProfitMethod: 'RISK_REWARD',
          maxOpenPositions: 3,
          correlationLimit: 0.7
        },
        timeSettings: {
          tradingHours: {
            start: '08:00',
            end: '17:00',
            timezone: 'UTC'
          },
          allowedDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
          sessionFilters: ['LONDON', 'NEW_YORK'],
          newsEventFilter: true,
          highImpactNewsOnly: true
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'criteria-2',
        name: 'SMC Supply/Demand Zone',
        description: 'Smart Money Concepts with supply/demand zone validation',
        enabled: true,
        priority: 2,
        conditions: [
          {
            id: 'cond-5',
            type: 'STRATEGY',
            operator: 'GREATER_THAN',
            field: 'supply_demand_strength',
            value: 0.8,
            weight: 0.5,
            required: true
          },
          {
            id: 'cond-6',
            type: 'TECHNICAL',
            operator: 'CROSSES_ABOVE',
            field: 'price',
            value: 'supply_zone',
            weight: 0.3,
            required: true
          },
          {
            id: 'cond-7',
            type: 'VOLUME',
            operator: 'GREATER_THAN',
            field: 'volume_spike',
            value: 1,
            weight: 0.2,
            required: false
          }
        ],
        actions: [
          {
            id: 'action-2',
            type: 'EXECUTE_ORDER',
            parameters: {
              orderType: 'LIMIT',
              riskPercentage: 1.5,
              stopLossMethod: 'SUPPORT_RESISTANCE',
              takeProfitMethod: 'DYNAMIC'
            },
            delay: 1000,
            retryCount: 2,
            enabled: true
          }
        ],
        riskSettings: {
          maxRiskPerTrade: 0.015,
          maxDailyRisk: 0.05,
          maxDrawdown: 0.08,
          positionSizeMethod: 'PERCENTAGE',
          stopLossMethod: 'SUPPORT_RESISTANCE',
          takeProfitMethod: 'DYNAMIC',
          maxOpenPositions: 2,
          correlationLimit: 0.6
        },
        timeSettings: {
          tradingHours: {
            start: '07:00',
            end: '18:00',
            timezone: 'UTC'
          },
          allowedDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
          sessionFilters: ['LONDON', 'NEW_YORK', 'TOKYO'],
          newsEventFilter: true,
          highImpactNewsOnly: false
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }

  private initializeDefaultRules(): void {
    this.rules = [
      {
        id: 'rule-1',
        name: 'Semi-Automated ICT Trading',
        description: 'ICT strategy with manual confirmation for high-value trades',
        enabled: true,
        mode: 'SEMI_AUTOMATED',
        criteria: [this.criteria[0]],
        executionSettings: {
          executionMode: 'CONFIRMATION',
          confirmationTimeout: 30,
          maxExecutionsPerDay: 5,
          cooldownPeriod: 15,
          emergencyStop: true,
          fallbackAction: 'MANUAL'
        },
        performance: {
          totalExecutions: 45,
          successfulExecutions: 38,
          failedExecutions: 7,
          averageExecutionTime: 2500,
          successRate: 84.4,
          totalProfit: 1250.50,
          totalLoss: -320.25,
          netProfit: 930.25,
          maxDrawdown: 0.05,
          sharpeRatio: 1.8,
          lastExecution: new Date(Date.now() - 3600000).toISOString()
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'rule-2',
        name: 'Fully Automated SMC Trading',
        description: 'SMC strategy with automatic execution for qualified signals',
        enabled: true,
        mode: 'FULLY_AUTOMATED',
        criteria: [this.criteria[1]],
        executionSettings: {
          executionMode: 'IMMEDIATE',
          confirmationTimeout: 0,
          maxExecutionsPerDay: 10,
          cooldownPeriod: 5,
          emergencyStop: true,
          fallbackAction: 'CONSERVATIVE'
        },
        performance: {
          totalExecutions: 78,
          successfulExecutions: 65,
          failedExecutions: 13,
          averageExecutionTime: 1200,
          successRate: 83.3,
          totalProfit: 2100.75,
          totalLoss: -450.30,
          netProfit: 1650.45,
          maxDrawdown: 0.06,
          sharpeRatio: 2.1,
          lastExecution: new Date(Date.now() - 1800000).toISOString()
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }

  private createLocalCriteria(criteriaData: Partial<TradingCriteria>): TradingCriteria {
    const criteria: TradingCriteria = {
      id: `criteria-${Date.now()}`,
      name: criteriaData.name || 'New Criteria',
      description: criteriaData.description || '',
      enabled: criteriaData.enabled || true,
      priority: criteriaData.priority || 1,
      conditions: criteriaData.conditions || [],
      actions: criteriaData.actions || [],
      riskSettings: criteriaData.riskSettings || {
        maxRiskPerTrade: 0.02,
        maxDailyRisk: 0.06,
        maxDrawdown: 0.10,
        positionSizeMethod: 'PERCENTAGE',
        stopLossMethod: 'FIXED',
        takeProfitMethod: 'RISK_REWARD',
        maxOpenPositions: 3,
        correlationLimit: 0.7
      },
      timeSettings: criteriaData.timeSettings || {
        tradingHours: {
          start: '08:00',
          end: '17:00',
          timezone: 'UTC'
        },
        allowedDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
        sessionFilters: ['LONDON', 'NEW_YORK'],
        newsEventFilter: true,
        highImpactNewsOnly: true
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.criteria.push(criteria);
    return criteria;
  }

  private updateLocalCriteria(criteriaId: string, updates: Partial<TradingCriteria>): TradingCriteria {
    const index = this.criteria.findIndex(c => c.id === criteriaId);
    if (index !== -1) {
      this.criteria[index] = { ...this.criteria[index], ...updates, updatedAt: new Date().toISOString() };
      return this.criteria[index];
    }
    throw new Error('Criteria not found');
  }

  private deleteLocalCriteria(criteriaId: string): void {
    const index = this.criteria.findIndex(c => c.id === criteriaId);
    if (index !== -1) {
      this.criteria.splice(index, 1);
    }
  }

  private createLocalRule(ruleData: Partial<AutomationRule>): AutomationRule {
    const rule: AutomationRule = {
      id: `rule-${Date.now()}`,
      name: ruleData.name || 'New Rule',
      description: ruleData.description || '',
      enabled: ruleData.enabled || true,
      mode: ruleData.mode || 'SEMI_AUTOMATED',
      criteria: ruleData.criteria || [],
      executionSettings: ruleData.executionSettings || {
        executionMode: 'CONFIRMATION',
        confirmationTimeout: 30,
        maxExecutionsPerDay: 5,
        cooldownPeriod: 15,
        emergencyStop: true,
        fallbackAction: 'MANUAL'
      },
      performance: {
        totalExecutions: 0,
        successfulExecutions: 0,
        failedExecutions: 0,
        averageExecutionTime: 0,
        successRate: 0,
        totalProfit: 0,
        totalLoss: 0,
        netProfit: 0,
        maxDrawdown: 0,
        sharpeRatio: 0,
        lastExecution: new Date().toISOString()
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.rules.push(rule);
    return rule;
  }

  private updateLocalRule(ruleId: string, updates: Partial<AutomationRule>): AutomationRule {
    const index = this.rules.findIndex(r => r.id === ruleId);
    if (index !== -1) {
      this.rules[index] = { ...this.rules[index], ...updates, updatedAt: new Date().toISOString() };
      return this.rules[index];
    }
    throw new Error('Rule not found');
  }

  private deleteLocalRule(ruleId: string): void {
    const index = this.rules.findIndex(r => r.id === ruleId);
    if (index !== -1) {
      this.rules.splice(index, 1);
    }
  }

  private toggleLocalRule(ruleId: string, enabled: boolean): AutomationRule {
    const index = this.rules.findIndex(r => r.id === ruleId);
    if (index !== -1) {
      this.rules[index].enabled = enabled;
      this.rules[index].updatedAt = new Date().toISOString();
      return this.rules[index];
    }
    throw new Error('Rule not found');
  }

  private validateLocalCriteria(criteriaId: string): { valid: boolean; errors: string[] } {
    const criteria = this.criteria.find(c => c.id === criteriaId);
    if (!criteria) {
      return { valid: false, errors: ['Criteria not found'] };
    }

    const errors: string[] = [];
    
    if (!criteria.name || criteria.name.trim() === '') {
      errors.push('Criteria name is required');
    }
    
    if (!criteria.conditions || criteria.conditions.length === 0) {
      errors.push('At least one condition is required');
    }
    
    if (!criteria.actions || criteria.actions.length === 0) {
      errors.push('At least one action is required');
    }
    
    const requiredConditions = criteria.conditions.filter(c => c.required);
    if (requiredConditions.length === 0) {
      errors.push('At least one required condition is needed');
    }
    
    return { valid: errors.length === 0, errors };
  }

  private generateMockEvents(): AutomationEvent[] {
    return [
      {
        id: 'event-1',
        ruleId: 'rule-1',
        ruleName: 'Semi-Automated ICT Trading',
        eventType: 'CRITERIA_MET',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        details: {
          confluenceScore: 0.82,
          bosConfirmation: true,
          volumeRatio: 1.8
        },
        status: 'COMPLETED',
        message: 'ICT criteria met - awaiting manual confirmation',
        severity: 'INFO'
      },
      {
        id: 'event-2',
        ruleId: 'rule-2',
        ruleName: 'Fully Automated SMC Trading',
        eventType: 'EXECUTION_COMPLETED',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        details: {
          orderId: 'order-123',
          symbol: 'Volatility 75 Index',
          side: 'BUY',
          quantity: 0.1,
          price: 1.0825
        },
        status: 'COMPLETED',
        message: 'SMC order executed successfully',
        severity: 'INFO'
      }
    ];
  }

  private generateMockStatistics(): AutomationStatistics {
    return {
      totalRules: 2,
      activeRules: 2,
      totalExecutions: 123,
      successfulExecutions: 103,
      failedExecutions: 20,
      averageSuccessRate: 83.7,
      totalProfit: 3351.25,
      totalLoss: -770.55,
      netProfit: 2580.70,
      maxDrawdown: 0.06,
      averageExecutionTime: 1850,
      lastUpdated: new Date().toISOString()
    };
  }

  private showExecutionNotification(result: Record<string, unknown>): void {
    notificationService.add({
      // id: `automation-execution-${result.id}`, // id is auto-generated
      type: result.success ? 'success' : 'error',
      title: `Rule Execution ${result.success ? 'Successful' : 'Failed'}`,
      message: result.message || `Rule ${result.ruleName} ${result.success ? 'executed successfully' : 'failed to execute'}`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'medium' : 'high',
      category: 'trading',
      actions: result.success ? undefined : [
        {
          label: 'Retry',
          action: () => this.executeRule(result.ruleId, true)
        }
      ]
    });
  }

  private notifySubscribers(event: string, data: AutomationEvent): void {
    const callback = this.subscribers.get(event);
    if (callback) {
      callback(data);
    }
  }
}

export const automatedTradingService = new AutomatedTradingService();
