"use client"

import React, { useState, useEffect } from 'react';

import { 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Settings, 
  Zap, 
  Target,
  CheckCircle,
  XCircle,
  TrendingUp,
  Activity,
  BarChart3,
  Users
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  automatedTradingService
} from '@/services/automated-trading-service';

import type {
  TradingCriteria,
  AutomationRule,
  AutomationEvent,
  AutomationStatistics
} from '@/services/automated-trading-service';

export default function AutomationDashboard() {
  const [criteria, setCriteria] = useState<TradingCriteria[]>([]);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [events, setEvents] = useState<AutomationEvent[]>([]);
  const [statistics, setStatistics] = useState<AutomationStatistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCreateCriteria, setShowCreateCriteria] = useState(false);
  const [showCreateRule, setShowCreateRule] = useState(false);
  const [selectedRule, setSelectedRule] = useState<AutomationRule | null>(null);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribeCriteria = automatedTradingService.subscribe('criteria_updated', (data: AutomationEvent) => {
      if (Array.isArray(data)) {
        setCriteria(data as TradingCriteria[]);
      }
    });
    const unsubscribeRules = automatedTradingService.subscribe('rules_updated', (data: AutomationEvent) => {
      if (Array.isArray(data)) {
        setRules(data as AutomationRule[]);
      }
    });
    const unsubscribeEvents = automatedTradingService.subscribe('events_updated', (data: AutomationEvent) => {
      if (Array.isArray(data)) {
        setEvents(data as AutomationEvent[]);
      }
    });
    const unsubscribeStatistics = automatedTradingService.subscribe('statistics_updated', (data: AutomationEvent) => {
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        setStatistics(data as unknown as AutomationStatistics);
      }
    });

    return () => {
      unsubscribeCriteria();
      unsubscribeRules();
      unsubscribeEvents();
      unsubscribeStatistics();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [criteriaData, rulesData, eventsData, statisticsData] = await Promise.all([
        automatedTradingService.getCriteria(),
        automatedTradingService.getRules(),
        automatedTradingService.getEvents(),
        automatedTradingService.getStatistics()
      ]);
      
      setCriteria(criteriaData);
      setRules(rulesData);
      setEvents(eventsData);
      setStatistics(statisticsData);
    } catch (error) {
      console.error('Failed to load automation data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleRule = async (ruleId: string, enabled: boolean) => {
    try {
      await automatedTradingService.toggleRule(ruleId, enabled);
    } catch (error) {
      console.error('Failed to toggle rule:', error);
    }
  };

  const executeRule = async (ruleId: string) => {
    try {
      await automatedTradingService.executeRule(ruleId);
    } catch (error) {
      console.error('Failed to execute rule:', error);
    }
  };

  const deleteRule = async (ruleId: string) => {
    try {
      await automatedTradingService.deleteRule(ruleId);
    } catch (error) {
      console.error('Failed to delete rule:', error);
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'SEMI_AUTOMATED': return <Users className="h-4 w-4" />;
      case 'FULLY_AUTOMATED': return <Zap className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'SEMI_AUTOMATED': return 'bg-blue-100 text-blue-800';
      case 'FULLY_AUTOMATED': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'CRITERIA_MET': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'CRITERIA_FAILED': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'EXECUTION_STARTED': return <Play className="h-4 w-4 text-blue-500" />;
      case 'EXECUTION_COMPLETED': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'EXECUTION_FAILED': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'MANUAL_OVERRIDE': return <Users className="h-4 w-4 text-orange-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case 'CRITERIA_MET': return 'bg-green-100 text-green-800';
      case 'CRITERIA_FAILED': return 'bg-red-100 text-red-800';
      case 'EXECUTION_STARTED': return 'bg-blue-100 text-blue-800';
      case 'EXECUTION_COMPLETED': return 'bg-green-100 text-green-800';
      case 'EXECUTION_FAILED': return 'bg-red-100 text-red-800';
      case 'MANUAL_OVERRIDE': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      case 'ERROR': return 'bg-red-100 text-red-800';
      case 'WARNING': return 'bg-yellow-100 text-yellow-800';
      case 'INFO': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const recentEvents = events.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Automation Dashboard</h2>
          <p className="text-muted-foreground">
            Semi-Automated and Fully-Automated trading with criteria validation
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setShowCreateCriteria(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Criteria
          </Button>
          <Button onClick={() => setShowCreateRule(true)} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            New Rule
          </Button>
          <Button onClick={loadData} disabled={loading} variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Statistics */}
      {statistics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Active Rules</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.activeRules}</div>
              <div className="text-xs text-muted-foreground">
                of {statistics.totalRules} total rules
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercentage(statistics.averageSuccessRate)}</div>
              <div className="text-xs text-muted-foreground">
                {statistics.successfulExecutions} of {statistics.totalExecutions} executions
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(statistics.netProfit)}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatCurrency(statistics.totalProfit)} profit, {formatCurrency(statistics.totalLoss)} loss
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Avg Execution Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.averageExecutionTime}ms</div>
              <div className="text-xs text-muted-foreground">
                Max drawdown: {formatPercentage(statistics.maxDrawdown * 100)}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Automation Rules</TabsTrigger>
          <TabsTrigger value="criteria">Trading Criteria</TabsTrigger>
          <TabsTrigger value="events">Recent Events</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* Automation Rules Tab */}
        <TabsContent value="rules" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {rules.map((rule) => (
              <Card key={rule.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getModeIcon(rule.mode)}
                      <CardTitle className="text-lg">{rule.name}</CardTitle>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getModeColor(rule.mode)}>
                        {rule.mode.replace('_', ' ')}
                      </Badge>
                      <Switch
                        checked={rule.enabled}
                        onCheckedChange={(enabled) => toggleRule(rule.id, enabled)}
                      />
                    </div>
                  </div>
                  <CardDescription>{rule.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(rule.performance.successRate)}
                      </div>
                      <div className="text-sm text-muted-foreground">Success Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(rule.performance.netProfit)}
                      </div>
                      <div className="text-sm text-muted-foreground">Net Profit</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Executions</span>
                      <span>{rule.performance.totalExecutions}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Avg Execution Time</span>
                      <span>{rule.performance.averageExecutionTime}ms</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Max Drawdown</span>
                      <span className={rule.performance.maxDrawdown > 0.1 ? 'text-red-600' : 'text-green-600'}>
                        {formatPercentage(rule.performance.maxDrawdown * 100)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Sharpe Ratio</span>
                      <span className={rule.performance.sharpeRatio > 1.5 ? 'text-green-600' : 'text-yellow-600'}>
                        {rule.performance.sharpeRatio.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Execution Settings */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Execution Settings</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Mode</span>
                        <span>{rule.executionSettings.executionMode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Max/Day</span>
                        <span>{rule.executionSettings.maxExecutionsPerDay}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cooldown</span>
                        <span>{rule.executionSettings.cooldownPeriod}m</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Emergency Stop</span>
                        <span>{rule.executionSettings.emergencyStop ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Criteria Count */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Criteria</h4>
                    <div className="flex flex-wrap gap-1">
                      {rule.criteria.map((criterion, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {criterion.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Last execution: {new Date(rule.performance.lastExecution).toLocaleString()}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        onClick={() => executeRule(rule.id)}
                        disabled={!rule.enabled}
                      >
                        <Play className="h-4 w-4 mr-1" />
                        Execute
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedRule(rule)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteRule(rule.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Trading Criteria Tab */}
        <TabsContent value="criteria" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {criteria.map((criterion) => (
              <Card key={criterion.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="h-5 w-5" />
                      <CardTitle className="text-lg">{criterion.name}</CardTitle>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">Priority {criterion.priority}</Badge>
                      <Switch
                        checked={criterion.enabled}
                        onCheckedChange={() => {
                          // Handle criteria toggle
                        }}
                      />
                    </div>
                  </div>
                  <CardDescription>{criterion.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Conditions */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Conditions ({criterion.conditions.length})</h4>
                    <div className="space-y-1">
                      {criterion.conditions.map((condition, index) => (
                        <div key={index} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              {condition.type}
                            </Badge>
                            <span>{condition.field}</span>
                            <span className="text-muted-foreground">{condition.operator}</span>
                            <span className="font-medium">{String(condition.value)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-muted-foreground">
                              Weight: {condition.weight}
                            </span>
                            {condition.required && (
                              <Badge variant="destructive" className="text-xs">
                                Required
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Actions ({criterion.actions.length})</h4>
                    <div className="space-y-1">
                      {criterion.actions.map((action, index) => (
                        <div key={index} className="flex items-center justify-between text-sm p-2 bg-blue-50 rounded">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              {action.type}
                            </Badge>
                            <span>Delay: {action.delay}ms</span>
                            <span>Retries: {action.retryCount}</span>
                          </div>
                          <Switch
                            checked={action.enabled}
                            className="h-4 w-7"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Risk Settings */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Risk Settings</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Max Risk/Trade</span>
                        <span>{formatPercentage(criterion.riskSettings.maxRiskPerTrade * 100)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Max Daily Risk</span>
                        <span>{formatPercentage(criterion.riskSettings.maxDailyRisk * 100)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Max Drawdown</span>
                        <span>{formatPercentage(criterion.riskSettings.maxDrawdown * 100)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Max Positions</span>
                        <span>{criterion.riskSettings.maxOpenPositions}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      Updated: {new Date(criterion.updatedAt).toLocaleString()}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Recent Events Tab */}
        <TabsContent value="events" className="space-y-4">
          <div className="space-y-4">
            {recentEvents.map((event) => (
              <Card key={event.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getEventIcon(event.eventType)}
                      <div>
                        <div className="font-medium">{event.ruleName}</div>
                        <div className="text-sm text-muted-foreground">{event.message}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getEventColor(event.eventType)}>
                        {event.eventType.replace('_', ' ')}
                      </Badge>
                      <Badge className={getSeverityColor(event.severity)}>
                        {event.severity}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    {new Date(event.timestamp).toLocaleString()}
                  </div>
                  {event.details && (
                    <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                      <pre>{JSON.stringify(event.details, null, 2)}</pre>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          {statistics && (
            <div className="grid gap-4">
              {/* Performance Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Performance Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">
                        {formatCurrency(statistics.netProfit)}
                      </div>
                      <div className="text-sm text-muted-foreground">Net Profit</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {formatPercentage(statistics.averageSuccessRate)}
                      </div>
                      <div className="text-sm text-muted-foreground">Success Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600">
                        {statistics.totalExecutions}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Executions</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-600">
                        {statistics.averageExecutionTime}ms
                      </div>
                      <div className="text-sm text-muted-foreground">Avg Execution Time</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Rule Performance Comparison */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Rule Performance Comparison
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {rules.map((rule) => (
                      <div key={rule.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getModeIcon(rule.mode)}
                          <div>
                            <div className="font-medium">{rule.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {rule.performance.totalExecutions} executions
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-600">
                              {formatPercentage(rule.performance.successRate)}
                            </div>
                            <div className="text-xs text-muted-foreground">Success Rate</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-600">
                              {formatCurrency(rule.performance.netProfit)}
                            </div>
                            <div className="text-xs text-muted-foreground">Net Profit</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-600">
                              {rule.performance.sharpeRatio.toFixed(2)}
                            </div>
                            <div className="text-xs text-muted-foreground">Sharpe Ratio</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
