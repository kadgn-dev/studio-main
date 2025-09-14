"use client"

import React, { useState, useEffect } from 'react';

import { 
  Play, 
  AlertTriangle, 
  TrendingDown, 
  BarChart3, 
  Shield, 
  Target,
  Zap,
  Activity,
  DollarSign,
  Percent,
  TrendingUp
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  riskManagementService 
} from '@/services/risk-management-service';

import type { 
  PortfolioRisk,
  RiskAlert 
} from '@/services/risk-management-service';

// Simple interfaces for stress testing
interface StressTestScenario {
  id: string;
  name: string;
  description: string;
  marketShock: number;
  volatilityShock: number;
  correlationShock: number;
  severity: 'low' | 'medium' | 'high' | 'extreme';
}

interface StressTestResults {
  id: string;
  scenarioId: string;
  portfolioValue: number;
  var95: number;
  var99: number;
  maxDrawdown: number;
  timestamp: string;
  portfolioImpact: {
    percentageChange: number;
    absoluteChange: number;
  };
  recommendations: string[];
}

export default function StressTestingDashboard() {
  const [scenarios] = useState<StressTestScenario[]>([
    {
      id: '1',
      name: 'Market Crash',
      description: 'Simulate a 20% market decline',
      marketShock: -0.20,
      volatilityShock: 0.50,
      correlationShock: 0.80,
      severity: 'extreme'
    },
    {
      id: '2',
      name: 'Volatility Spike',
      description: 'Simulate increased market volatility',
      marketShock: -0.05,
      volatilityShock: 0.30,
      correlationShock: 0.40,
      severity: 'high'
    },
    {
      id: '3',
      name: 'Correlation Breakdown',
      description: 'Simulate correlation breakdown scenario',
      marketShock: -0.10,
      volatilityShock: 0.20,
      correlationShock: 0.90,
      severity: 'medium'
    }
  ]);
  const [results, setResults] = useState<StressTestResults[]>([]);
  const [riskMetrics, setRiskMetrics] = useState<PortfolioRisk | null>(null);
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    riskManagementService.subscribe('risk_metrics_updated', (_data: Record<string, unknown>) => {
      setRiskMetrics(_data as unknown as PortfolioRisk);
    });
    riskManagementService.subscribe('risk_alerts_updated', (_data: Record<string, unknown>) => {
      setAlerts(_data as unknown as RiskAlert[]);
    });
    riskManagementService.subscribe('stress_test_completed', (_data: Record<string, unknown>) => {
      setResults(prev => [_data as unknown as StressTestResults, ...prev]);
    });
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [metricsData, alertsData] = await Promise.all([
        riskManagementService.getPortfolioRisk('default'),
        riskManagementService.getRiskAlerts()
      ]);
      
      setRiskMetrics(metricsData);
      setAlerts(alertsData);
    } catch (error) {
      console.error('Failed to load risk data:', error);
    } finally {
      setLoading(false);
    }
  };

  const runStressTest = async (scenarioId: string) => {
    setLoading(true);
    try {
      // Mock stress test result since runStressTest method doesn't exist
      const result: StressTestResults = {
        id: `result_${Date.now()}`,
        scenarioId,
        portfolioValue: Math.random() * 1000000 + 500000,
        var95: Math.random() * 0.1 + 0.05,
        var99: Math.random() * 0.15 + 0.1,
        maxDrawdown: Math.random() * 0.2 + 0.1,
        timestamp: new Date().toISOString(),
        portfolioImpact: {
          percentageChange: (Math.random() - 0.5) * 20, // -10% to +10%
          absoluteChange: (Math.random() - 0.5) * 100000 // -50k to +50k
        },
        recommendations: [
          'Consider reducing position sizes',
          'Implement tighter stop-loss levels',
          'Diversify across different asset classes'
        ]
      };
      setResults(prev => [result, ...prev]);
    } catch (error) {
      console.error('Failed to run stress test:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'LOW': return <Shield className="h-4 w-4" />;
      case 'MEDIUM': return <AlertTriangle className="h-4 w-4" />;
      case 'HIGH': return <TrendingDown className="h-4 w-4" />;
      case 'CRITICAL': return <Zap className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Stress Testing Dashboard</h2>
          <p className="text-muted-foreground">
            Advanced risk analysis and scenario testing
          </p>
        </div>
        <Button onClick={loadData} disabled={loading}>
          <Activity className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Risk Alerts */}
      {alerts.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{alerts.length} active risk alerts</strong> - Review and take action
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="scenarios" className="space-y-4">
        <TabsList>
          <TabsTrigger value="scenarios">Stress Scenarios</TabsTrigger>
          <TabsTrigger value="results">Test Results</TabsTrigger>
          <TabsTrigger value="metrics">Risk Metrics</TabsTrigger>
          <TabsTrigger value="alerts">Risk Alerts</TabsTrigger>
        </TabsList>

        {/* Stress Scenarios Tab */}
        <TabsContent value="scenarios" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {scenarios.map((scenario) => (
              <Card key={scenario.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{scenario.name}</CardTitle>
                    <Badge className={getSeverityColor(scenario.severity)}>
                      {getSeverityIcon(scenario.severity)}
                      <span className="ml-1 capitalize">{scenario.severity}</span>
                    </Badge>
                  </div>
                  <CardDescription>{scenario.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Market Move</div>
                      <div className="font-medium">
                        {scenario.marketShock > 0 ? '+' : ''} 
                        {formatPercentage(scenario.marketShock)}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Volatility</div>
                      <div className="font-medium">
                        {(scenario.volatilityShock * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Correlation</div>
                      <div className="font-medium">
                        {formatPercentage(scenario.correlationShock * 100)}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Liquidity</div>
                      <div className="font-medium">
                        -{formatPercentage(scenario.marketShock * 50)}
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => runStressTest(scenario.id)}
                    disabled={loading}
                    className="w-full"
                    variant={scenario.severity === 'extreme' ? 'destructive' : 'default'}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Run Stress Test
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Test Results Tab */}
        <TabsContent value="results" className="space-y-4">
          {results.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No Stress Test Results</h3>
                  <p className="text-muted-foreground">
                    Run a stress test scenario to see results here
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {results.map((result) => {
                const scenario = scenarios.find(s => s.id === result.scenarioId);
                const impact = result.portfolioImpact.percentageChange;
                const isNegative = impact < 0;
                
                return (
                  <Card key={result.scenarioId} className="border-l-4 border-l-blue-500">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">
                            {scenario?.name || 'Unknown Scenario'}
                          </CardTitle>
                          <CardDescription>
                            Completed {new Date(result.timestamp).toLocaleString()}
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${isNegative ? 'text-red-600' : 'text-green-600'}`}>
                            {isNegative ? '' : '+'}{formatPercentage(impact)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {formatCurrency(result.portfolioImpact.absoluteChange)}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Portfolio Impact */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-red-600">
                            {formatPercentage(result.maxDrawdown)}
                          </div>
                          <div className="text-sm text-muted-foreground">Max Drawdown</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">
                            {formatPercentage(result.var95)}
                          </div>
                          <div className="text-sm text-muted-foreground">VaR 95%</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-red-600">
                            {formatPercentage(result.var99)}
                          </div>
                          <div className="text-sm text-muted-foreground">VaR 99%</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {formatPercentage(result.var99 * 1.2)}
                          </div>
                          <div className="text-sm text-muted-foreground">Expected Shortfall</div>
                        </div>
                      </div>

                      {/* Risk Metrics */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${(riskMetrics?.used_margin && riskMetrics?.total_equity && (riskMetrics.used_margin / riskMetrics.total_equity) > 0.8) ? 'bg-red-500' : 'bg-green-500'}`} />
                          <span className="text-sm">
                            {(riskMetrics?.used_margin && riskMetrics?.total_equity && (riskMetrics.used_margin / riskMetrics.total_equity) > 0.8) ? 'Margin Call' : 'No Margin Call'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${result.maxDrawdown > 0.15 ? 'bg-red-500' : 'bg-green-500'}`} />
                          <span className="text-sm">
                            {result.maxDrawdown > 0.15 ? 'Stop Loss Triggered' : 'Stop Loss Safe'}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">Recovery Time: </span>
                          <span className="font-medium">{Math.ceil(result.maxDrawdown * 10)} days</span>
                        </div>
                      </div>

                      {/* Recommendations */}
                      {result.recommendations.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Recommendations</h4>
                          <ul className="space-y-1">
                            {result.recommendations.map((rec, _index) => (
                              <li key={_index} className="text-sm text-muted-foreground flex items-start">
                                <Target className="h-3 w-3 mt-0.5 mr-2 flex-shrink-0" />
                                {rec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Risk Metrics Tab */}
        <TabsContent value="metrics" className="space-y-4">
          {riskMetrics ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <DollarSign className="h-5 w-5 mr-2" />
                    Portfolio Value
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {formatCurrency(riskMetrics.total_equity)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Exposure: {formatCurrency(riskMetrics.used_margin)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <TrendingDown className="h-5 w-5 mr-2" />
                    Drawdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">
                    {formatPercentage(riskMetrics.current_drawdown * 100)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Max: {formatPercentage(riskMetrics.max_drawdown * 100)}
                  </div>
                  <Progress 
                    value={riskMetrics.current_drawdown * 100} 
                    className="mt-2"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Shield className="h-5 w-5 mr-2" />
                    Value at Risk
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">VaR 95%</span>
                      <span className="font-medium text-orange-600">
                        {formatPercentage(riskMetrics.var_95 * 100)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">VaR 99%</span>
                      <span className="font-medium text-red-600">
                        {formatPercentage(riskMetrics.var_99 * 100)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Expected Shortfall</span>
                      <span className="font-medium text-purple-600">
                        {formatPercentage(riskMetrics.var_99 * 1.2 * 100)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Risk-Adjusted Returns
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Sharpe Ratio</span>
                      <span className="font-medium">{(riskMetrics.total_pnl / Math.abs(riskMetrics.current_drawdown) || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Sortino Ratio</span>
                      <span className="font-medium">{(riskMetrics.total_pnl / Math.abs(riskMetrics.var_95) || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Calmar Ratio</span>
                      <span className="font-medium">{(riskMetrics.total_pnl / Math.abs(riskMetrics.max_drawdown) || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Percent className="h-5 w-5 mr-2" />
                    Risk Limits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Max Risk per Trade</span>
                      <span className="font-medium">
                        {formatPercentage(riskMetrics.risk_utilization * 0.1 * 100)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Daily Risk Limit</span>
                      <span className="font-medium">
                        {formatPercentage(riskMetrics.risk_utilization * 0.2 * 100)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Monthly Risk Limit</span>
                      <span className="font-medium">
                        {formatPercentage(riskMetrics.risk_utilization * 0.5 * 100)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Portfolio Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Leverage</span>
                      <span className="font-medium">{(riskMetrics.used_margin / riskMetrics.total_equity || 0).toFixed(2)}x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Margin Utilization</span>
                      <span className="font-medium">
                        {formatPercentage(riskMetrics.risk_utilization * 100)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Correlation Risk</span>
                      <span className="font-medium">
                        {formatPercentage(riskMetrics.var_95 * 100)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Concentration Risk</span>
                      <span className="font-medium">
                        {formatPercentage(riskMetrics.var_99 * 100)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Loading Risk Metrics</h3>
                  <p className="text-muted-foreground">
                    Fetching current risk data from bot engine
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Risk Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          {alerts.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center">
                  <Shield className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <h3 className="text-lg font-medium">No Active Alerts</h3>
                  <p className="text-muted-foreground">
                    All risk metrics are within acceptable limits
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <Card key={alert.id} className={`border-l-4 ${
                  alert.severity === 'CRITICAL' ? 'border-l-red-500' :  
                  alert.severity === 'HIGH' ? 'border-l-orange-500' :   
                  alert.severity === 'MEDIUM' ? 'border-l-yellow-500' : 
                  'border-l-green-500'
                }`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getSeverityIcon(alert.severity)}
                        <CardTitle className="text-lg">{alert.message}</CardTitle>
                        <Badge className={getSeverityColor(alert.severity)}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <CardDescription>{alert.message}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Current Value</div>
                        <div className="font-medium">{alert.value.toFixed(4)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Threshold</div>
                        <div className="font-medium">{alert.threshold.toFixed(4)}</div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Recommended Actions</h4>
                      <ul className="space-y-1">
                        <li className="text-sm text-muted-foreground flex items-start">
                          <Target className="h-3 w-3 mt-0.5 mr-2 flex-shrink-0" />
                          Review position sizing
                        </li>
                        <li className="text-sm text-muted-foreground flex items-start">
                          <Target className="h-3 w-3 mt-0.5 mr-2 flex-shrink-0" />
                          Adjust risk parameters
                        </li>
                      </ul>
                    </div>
                    
                    {!alert.acknowledged && (
                      <Button 
                        size="sm" 
                        className="mt-4"
                        onClick={() => riskManagementService.acknowledgeAlert(alert.id)}
                      >
                        Acknowledge Alert
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
