"use client"

import { APIService } from '@/lib/api';

import { notificationService } from './notification-service';

export interface SecurityEvent {
  id: string;
  type: 'authentication' | 'authorization' | 'data_access' | 'system_change' | 'suspicious_activity' | 'compliance_violation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  userId?: string;
  username?: string;
  ipAddress?: string;
  userAgent?: string;
  action: string;
  resource?: string;
  details: Record<string, unknown>;
  status: 'detected' | 'investigating' | 'resolved' | 'false_positive';
  riskScore: number; // 0-100
  tags: string[];
  metadata: {
    sessionId?: string;
    requestId?: string;
    location?: string;
    device?: string;
    browser?: string;
  };
}

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  category: 'data_protection' | 'access_control' | 'audit_trail' | 'risk_management' | 'regulatory';
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  conditions: {
    field: string;
    operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'in' | 'not_in';
    value: string | number | boolean | Record<string, unknown>;
  }[];
  actions: {
    type: 'alert' | 'block' | 'log' | 'notify' | 'escalate';
    config: Record<string, unknown>;
  }[];
  lastTriggered?: string;
  triggerCount: number;
}

export interface SecurityThreat {
  id: string;
  type: 'brute_force' | 'privilege_escalation' | 'data_exfiltration' | 'malware' | 'phishing' | 'insider_threat' | 'ddos' | 'suspicious_activity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'investigating' | 'mitigated' | 'resolved';
  detectedAt: string;
  lastActivity: string;
  source: {
    ipAddress?: string;
    userId?: string;
    userAgent?: string;
    location?: string;
  };
  indicators: {
    type: string;
    value: string;
    confidence: number;
  }[];
  impact: {
    affectedUsers: number;
    affectedSystems: string[];
    dataAtRisk: string[];
    estimatedDamage: number;
  };
  response: {
    actions: string[];
    assignedTo?: string;
    notes: string[];
    timeline: {
      timestamp: string;
      action: string;
      user: string;
    }[];
  };
}

export interface AccessControlPolicy {
  id: string;
  name: string;
  description: string;
  type: 'role_based' | 'attribute_based' | 'rule_based' | 'time_based' | 'location_based';
  enabled: boolean;
  rules: {
    subject: {
      users?: string[];
      roles?: string[];
      attributes?: Record<string, unknown>;
    };
    resource: {
      paths?: string[];
      actions?: string[];
      conditions?: Record<string, unknown>;
    };
    effect: 'allow' | 'deny';
    priority: number;
  }[];
  conditions: {
    timeRange?: {
      start: string;
      end: string;
      timezone: string;
    };
    location?: {
      allowed: string[];
      blocked: string[];
    };
    device?: {
      allowed: string[];
      blocked: string[];
    };
  };
  lastModified: string;
  modifiedBy: string;
}

export interface SecurityMetrics {
  totalEvents: number;
  eventsByType: Record<string, number>;
  eventsBySeverity: Record<string, number>;
  activeThreats: number;
  resolvedThreats: number;
  complianceViolations: number;
  riskScore: number;
  lastUpdated: string;
  trends: {
    period: string;
    events: number;
    threats: number;
    violations: number;
  }[];
}

class SecurityService {
  private static instance: SecurityService;
  private events: SecurityEvent[] = [];
  private threats: SecurityThreat[] = [];
  private complianceRules: ComplianceRule[] = [];
  private accessPolicies: AccessControlPolicy[] = [];
  private metrics: SecurityMetrics;
  private subscribers: Map<string, ((data: SecurityThreat | ComplianceRule | AccessControlPolicy) => void)[]> = new Map();
  private threatDetectionInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.metrics = this.initializeMetrics();
    this.initializeDefaultRules();
    this.startThreatDetection();
  }

  public static getInstance(): SecurityService {
    if (!SecurityService.instance) {
      SecurityService.instance = new SecurityService();
    }
    return SecurityService.instance;
  }

  private initializeMetrics(): SecurityMetrics {
    return {
      totalEvents: 0,
      eventsByType: {},
      eventsBySeverity: {},
      activeThreats: 0,
      resolvedThreats: 0,
      complianceViolations: 0,
      riskScore: 0,
      lastUpdated: new Date().toISOString(),
      trends: []
    };
  }

  private initializeDefaultRules(): void {
    // Default compliance rules
    this.complianceRules = [
      {
        id: 'rule-001',
        name: 'Failed Login Attempts',
        description: 'Detect multiple failed login attempts',
        category: 'access_control',
        severity: 'high',
        enabled: true,
        conditions: [
          { field: 'action', operator: 'equals', value: 'login_failed' },
          { field: 'count', operator: 'greater_than', value: 5 }
        ],
        actions: [
          { type: 'alert', config: { channels: ['email', 'dashboard'] } },
          { type: 'block', config: { duration: 300 } }
        ],
        triggerCount: 0
      },
      {
        id: 'rule-002',
        name: 'Unusual Trading Activity',
        description: 'Detect unusual trading patterns',
        category: 'risk_management',
        severity: 'medium',
        enabled: true,
        conditions: [
          { field: 'trade_volume', operator: 'greater_than', value: 100000 },
          { field: 'time_window', operator: 'less_than', value: 60 }
        ],
        actions: [
          { type: 'alert', config: { channels: ['dashboard'] } },
          { type: 'log', config: { level: 'warning' } }
        ],
        triggerCount: 0
      },
      {
        id: 'rule-003',
        name: 'Data Export Monitoring',
        description: 'Monitor large data exports',
        category: 'data_protection',
        severity: 'medium',
        enabled: true,
        conditions: [
          { field: 'action', operator: 'equals', value: 'data_export' },
          { field: 'data_size', operator: 'greater_than', value: 1000000 }
        ],
        actions: [
          { type: 'log', config: { level: 'info' } },
          { type: 'notify', config: { users: ['admin'] } }
        ],
        triggerCount: 0
      }
    ];

    // Default access control policies
    this.accessPolicies = [
      {
        id: 'policy-001',
        name: 'Admin Access Control',
        description: 'Control admin-level access',
        type: 'role_based',
        enabled: true,
        rules: [
          {
            subject: { roles: ['admin'] },
            resource: { paths: ['/admin/*'], actions: ['*'] },
            effect: 'allow',
            priority: 1
          }
        ],
        conditions: {},
        lastModified: new Date().toISOString(),
        modifiedBy: 'system'
      },
      {
        id: 'policy-002',
        name: 'Trading Hours Restriction',
        description: 'Restrict trading during off-hours',
        type: 'time_based',
        enabled: true,
        rules: [
          {
            subject: { roles: ['trader'] },
            resource: { paths: ['/trading/*'], actions: ['execute'] },
            effect: 'deny',
            priority: 1
          }
        ],
        conditions: {
          timeRange: {
            start: '22:00',
            end: '06:00',
            timezone: 'UTC'
          }
        },
        lastModified: new Date().toISOString(),
        modifiedBy: 'system'
      }
    ];
  }

  private startThreatDetection(): void {
    this.threatDetectionInterval = setInterval(() => {
      this.detectThreats();
      this.updateMetrics();
    }, 30000); // Check every 30 seconds
  }

  private stopThreatDetection(): void {
    if (this.threatDetectionInterval) {
      clearInterval(this.threatDetectionInterval);
      this.threatDetectionInterval = null;
    }
  }

  private detectThreats(): void {
    // Analyze recent events for threat patterns
    const recentEvents = this.events.filter(
      event => Date.now() - new Date(event.timestamp).getTime() < 300000 // Last 5 minutes
    );

    // Detect brute force attacks
    this.detectBruteForce(recentEvents);
    
    // Detect privilege escalation attempts
    this.detectPrivilegeEscalation(recentEvents);
    
    // Detect unusual data access patterns
    this.detectDataExfiltration(recentEvents);
  }

  private detectBruteForce(events: SecurityEvent[]): void {
    const failedLogins = events.filter(
      event => event.action === 'login_failed'
    );

    const loginAttemptsByIP = new Map<string, number>();
    const loginAttemptsByUser = new Map<string, number>();

    failedLogins.forEach(event => {
      if (event.ipAddress) {
        loginAttemptsByIP.set(event.ipAddress, (loginAttemptsByIP.get(event.ipAddress) || 0) + 1);
      }
      if (event.userId) {
        loginAttemptsByUser.set(event.userId, (loginAttemptsByUser.get(event.userId) || 0) + 1);
      }
    });

    // Check for brute force patterns
    loginAttemptsByIP.forEach((count, ip) => {
      if (count >= 10) {
        this.createThreat({
          type: 'brute_force',
          severity: 'high',
          source: { ipAddress: ip },
          indicators: [
            { type: 'failed_logins', value: count.toString(), confidence: 0.9 }
          ],
          impact: {
            affectedUsers: 0,
            affectedSystems: ['authentication'],
            dataAtRisk: ['user_credentials'],
            estimatedDamage: 0
          }
        });
      }
    });
  }

  private detectPrivilegeEscalation(events: SecurityEvent[]): void {
    const privilegeEvents = events.filter(
      event => event.action.includes('role_change') || event.action.includes('permission_change')
    );

    if (privilegeEvents.length > 0) {
      this.createThreat({
        type: 'privilege_escalation',
        severity: 'critical',
        source: { userId: privilegeEvents[0].userId },
        indicators: [
          { type: 'privilege_changes', value: privilegeEvents.length.toString(), confidence: 0.8 }
        ],
        impact: {
          affectedUsers: 1,
          affectedSystems: ['authorization'],
          dataAtRisk: ['user_permissions', 'system_access'],
          estimatedDamage: 0
        }
      });
    }
  }

  private detectDataExfiltration(events: SecurityEvent[]): void {
    const dataAccessEvents = events.filter(
      event => event.action.includes('data_export') || event.action.includes('bulk_download')
    );

    const totalDataSize = dataAccessEvents.reduce((sum, event) => {
      return sum + (event.details.dataSize || 0);
    }, 0);

    if (totalDataSize > 10000000) { // 10MB threshold
      this.createThreat({
        type: 'data_exfiltration',
        severity: 'high',
        source: { userId: dataAccessEvents[0].userId },
        indicators: [
          { type: 'data_volume', value: totalDataSize.toString(), confidence: 0.7 }
        ],
        impact: {
          affectedUsers: 1,
          affectedSystems: ['data_storage'],
          dataAtRisk: ['trading_data', 'user_data'],
          estimatedDamage: 0
        }
      });
    }
  }

  private createThreat(threatData: Partial<SecurityThreat>): void {
    const threat: SecurityThreat = {
      id: `threat-${Date.now()}`,
      type: threatData.type!,
      severity: threatData.severity!,
      status: 'active',
      detectedAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      source: threatData.source!,
      indicators: threatData.indicators!,
      impact: threatData.impact!,
      response: {
        actions: [],
        notes: [],
        timeline: []
      },
      ...threatData
    };

    this.threats.push(threat);
    this.notifySubscribers('threat_detected', threat);
    this.showSecurityAlert(threat);
  }

  private updateMetrics(): void {
    const now = new Date();

    this.metrics = {
      totalEvents: this.events.length,
      eventsByType: this.groupEventsByType(),
      eventsBySeverity: this.groupEventsBySeverity(),
      activeThreats: this.threats.filter(t => t.status === 'active').length,
      resolvedThreats: this.threats.filter(t => t.status === 'resolved').length,
      complianceViolations: this.events.filter(e => e.type === 'compliance_violation').length,
      riskScore: this.calculateRiskScore(),
      lastUpdated: now.toISOString(),
      trends: this.calculateTrends()
    };

    this.notifySubscribers('metrics_updated', this.metrics);
  }

  private groupEventsByType(): Record<string, number> {
    return this.events.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private groupEventsBySeverity(): Record<string, number> {
    return this.events.reduce((acc, event) => {
      acc[event.severity] = (acc[event.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private calculateRiskScore(): number {
    const recentThreats = this.threats.filter(
      t => Date.now() - new Date(t.detectedAt).getTime() < 24 * 60 * 60 * 1000
    );

    const severityWeights = { low: 1, medium: 3, high: 7, critical: 10 };
    const totalWeight = recentThreats.reduce((sum, threat) => {
      return sum + severityWeights[threat.severity];
    }, 0);

    return Math.min(100, totalWeight * 2); // Scale to 0-100
  }

  private calculateTrends(): Array<{ period: string; events: number; threats: number; violations: number; riskScore: number }> {
    const periods = ['1h', '6h', '12h', '24h'];
    return periods.map(period => {
      const hours = parseInt(period.replace('h', ''));
      const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
      
      const events = this.events.filter(e => new Date(e.timestamp) >= cutoff).length;
      const threats = this.threats.filter(t => new Date(t.detectedAt) >= cutoff).length;
      const violations = this.events.filter(e => 
        e.type === 'compliance_violation' && new Date(e.timestamp) >= cutoff
      ).length;

      return { period, events, threats, violations };
    });
  }

  private notifySubscribers(event: string, data: SecurityThreat | ComplianceRule | AccessControlPolicy): void {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in security subscriber:', error);
      }
    });
  }

  private showSecurityAlert(threat: SecurityThreat): void {
    notificationService.addNotification({
      id: `security-${threat.id}`,
      type: threat.severity === 'critical' ? 'error' : 'warning',
      title: `Security Threat Detected: ${threat.type}`,
      message: `Severity: ${threat.severity}. ${threat.indicators.length} indicators detected.`,
      timestamp: new Date().toISOString(),
      read: false,
      priority: threat.severity === 'critical' ? 'critical' : 'high',
      category: 'system'
    });
  }

  // Public API methods
  public async logEvent(event: Omit<SecurityEvent, 'id' | 'timestamp' | 'riskScore'>): Promise<SecurityEvent> {
    // Send event to bot engine - dashboard is display only
    try {
      const securityEvent = await APIService.post<SecurityEvent>('security/events', event);
      this.events.push(securityEvent);
      this.checkComplianceRules(securityEvent);
      this.notifySubscribers('event_logged', securityEvent);
      return securityEvent;
    } catch (error) {
      console.warn('Failed to log security event to bot engine:', error);
      // Fallback to local logging if bot engine is unavailable
      const securityEvent: SecurityEvent = {
        ...event,
        id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        riskScore: this.calculateEventRiskScore(event)
      };

      this.events.push(securityEvent);
      this.checkComplianceRules(securityEvent);
      this.notifySubscribers('event_logged', securityEvent);

      // Keep only last 10000 events
      if (this.events.length > 10000) {
        this.events = this.events.slice(-10000);
      }

      return securityEvent;
    }
  }

  private calculateEventRiskScore(event: Omit<SecurityEvent, 'id' | 'timestamp' | 'riskScore'>): number {
    let score = 0;
    
    // Base score by severity
    const severityScores = { low: 10, medium: 30, high: 60, critical: 90 };
    score += severityScores[event.severity];

    // Additional risk factors
    if (event.type === 'suspicious_activity') score += 20;
    if (event.type === 'compliance_violation') score += 15;
    if (event.action.includes('admin')) score += 10;
    if (event.action.includes('delete')) score += 15;

    return Math.min(100, score);
  }

  private checkComplianceRules(event: SecurityEvent): void {
    this.complianceRules.forEach(rule => {
      if (!rule.enabled) return;

      const matches = rule.conditions.every(condition => {
        const value = this.getEventFieldValue(event, condition.field);
        return this.evaluateCondition(value, condition.operator, condition.value);
      });

      if (matches) {
        rule.triggerCount++;
        rule.lastTriggered = new Date().toISOString();
        
        // Execute rule actions
        rule.actions.forEach(action => {
          this.executeRuleAction(action, event, rule);
        });
      }
    });
  }

  private getEventFieldValue(event: SecurityEvent, field: string): string | number | boolean | Record<string, unknown> | undefined {
    const fieldMap: Record<string, string | number | boolean | Record<string, unknown> | undefined> = {
      type: event.type,
      severity: event.severity,
      action: event.action,
      userId: event.userId,
      ipAddress: event.ipAddress,
      count: 1, // This would need to be calculated based on context
      trade_volume: event.details.tradeVolume || 0,
      time_window: event.details.timeWindow || 0,
      data_size: event.details.dataSize || 0
    };

    return fieldMap[field];
  }

  private evaluateCondition(value: string | number | boolean | Record<string, unknown>, operator: string, expected: string | number | boolean | Record<string, unknown>): boolean {
    switch (operator) {
      case 'equals': return value === expected;
      case 'not_equals': return value !== expected;
      case 'contains': return String(value).includes(String(expected));
      case 'greater_than': return Number(value) > Number(expected);
      case 'less_than': return Number(value) < Number(expected);
      case 'in': return Array.isArray(expected) && expected.includes(value);
      case 'not_in': return Array.isArray(expected) && !expected.includes(value);
      default: return false;
    }
  }

  private executeRuleAction(action: { type: 'alert' | 'block' | 'log' | 'notify' | 'escalate'; config: Record<string, unknown> }, event: SecurityEvent, rule: ComplianceRule): void {
    switch (action.type) {
      case 'alert':
        this.showSecurityAlert({
          id: `rule-${rule.id}`,
          type: 'suspicious_activity',
          severity: rule.severity,
          status: 'active',
          detectedAt: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
          source: { userId: event.userId },
          indicators: [{ type: 'rule_triggered', value: rule.name, confidence: 1.0 }],
          impact: { affectedUsers: 1, affectedSystems: [], dataAtRisk: [], estimatedDamage: 0 },
          response: { actions: [], notes: [], timeline: [] }
        });
        break;
      case 'log':
        console.log(`Compliance rule triggered: ${rule.name}`, event);
        break;
      case 'notify':
        // Send notifications to specified users
        break;
      case 'escalate':
        // Escalate to security team
        break;
    }
  }

  public getEvents(filters?: {
    type?: string;
    severity?: string;
    userId?: string;
    timeRange?: { start: string; end: string };
    limit?: number;
  }): SecurityEvent[] {
    let filteredEvents = [...this.events];

    if (filters) {
      if (filters.type) {
        filteredEvents = filteredEvents.filter(e => e.type === filters.type);
      }
      if (filters.severity) {
        filteredEvents = filteredEvents.filter(e => e.severity === filters.severity);
      }
      if (filters.userId) {
        filteredEvents = filteredEvents.filter(e => e.userId === filters.userId);
      }
      if (filters.timeRange) {
        const start = new Date(filters.timeRange.start);
        const end = new Date(filters.timeRange.end);
        filteredEvents = filteredEvents.filter(e => {
          const eventTime = new Date(e.timestamp);
          return eventTime >= start && eventTime <= end;
        });
      }
      if (filters.limit) {
        filteredEvents = filteredEvents.slice(0, filters.limit);
      }
    }

    return filteredEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public getThreats(status?: string): SecurityThreat[] {
    let filteredThreats = [...this.threats];

    if (status) {
      filteredThreats = filteredThreats.filter(t => t.status === status);
    }

    return filteredThreats.sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime());
  }

  public getMetrics(): SecurityMetrics {
    return { ...this.metrics };
  }

  public getComplianceRules(): ComplianceRule[] {
    return [...this.complianceRules];
  }

  public getAccessPolicies(): AccessControlPolicy[] {
    return [...this.accessPolicies];
  }

  public updateThreatStatus(threatId: string, status: string, notes?: string): void {
    const threat = this.threats.find(t => t.id === threatId);
    if (threat) {
      threat.status = status as 'detected' | 'investigating' | 'resolved' | 'false_positive';
      threat.response.notes.push(notes || '');
      threat.response.timeline.push({
        timestamp: new Date().toISOString(),
        action: `Status changed to ${status}`,
        user: 'current_user' // This should be the actual current user
      });
    }
  }

  public subscribe(event: string, callback: (data: SecurityThreat | ComplianceRule | AccessControlPolicy) => void): () => void {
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

  public destroy(): void {
    this.stopThreatDetection();
    this.subscribers.clear();
  }
}

export const securityService = SecurityService.getInstance();
