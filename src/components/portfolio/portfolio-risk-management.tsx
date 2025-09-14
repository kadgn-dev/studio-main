"use client"

import React, { useState, useMemo } from 'react';

import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Activity,
  Zap,
  Target,
  BarChart3,
  Gauge,
  Thermometer,
  AlertCircle,
  TrendingDown
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';


import type { PortfolioRiskMetrics, PortfolioSummary } from '@/services/portfolio-service';

interface PortfolioRiskManagementProps {
  riskMetrics: PortfolioRiskMetrics | null;
  summary: PortfolioSummary | null;
  isLoading: boolean;
}

export function PortfolioRiskManagement({ 
  riskMetrics, 
  summary, 
  isLoading 
}: PortfolioRiskManagementProps) {
  const [selectedRiskView, setSelectedRiskView] = useState<'overview' | 'stress' | 'correlation'>('overview');
  const [riskThresholds] = useState({
    var95: -500,
    var99: -1000,
    maxDrawdown: 15,
    correlationRisk: 30,
    volatilityRisk: 25
  });


  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getRiskLevel = (value: number, type: 'var' | 'drawdown' | 'correlation' | 'volatility') => {
    if (type === 'var') {
      if (value >= -100) return { level: 'Low', bgColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
      if (value >= -500) return { level: 'Medium', bgColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' };
      if (value >= -1000) return { level: 'High', bgColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' };
      return { level: 'Critical', bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' };
    }
    
    if (type === 'drawdown') {
      if (value <= 5) return { level: 'Low', bgColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
      if (value <= 10) return { level: 'Medium', bgColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' };
      if (value <= 20) return { level: 'High', bgColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' };
      return { level: 'Critical', bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' };
    }
    
    if (type === 'correlation' || type === 'volatility') {
      if (value <= 20) return { level: 'Low', bgColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
      if (value <= 40) return { level: 'Medium', bgColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' };
      if (value <= 60) return { level: 'High', bgColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' };
      return { level: 'Critical', bgColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' };
    }
    
    return { level: 'Unknown', bgColor: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' };
  };

  const getOverallRiskLevel = useMemo(() => {
    if (!riskMetrics || !summary) return 'Unknown';

    const risks = [
      riskMetrics.var95 >= riskThresholds.var95 ? 'Low' : 'High',
      riskMetrics.var99 >= riskThresholds.var99 ? 'Low' : 'High',
      summary.maxDrawdown <= riskThresholds.maxDrawdown ? 'Low' : 'High',
      riskMetrics.correlationRisk <= riskThresholds.correlationRisk ? 'Low' : 'High',
      riskMetrics.volatilityRisk <= riskThresholds.volatilityRisk ? 'Low' : 'High'
    ];

    const highRisks = risks.filter(r => r === 'High').length;
    
    if (highRisks === 0) return 'Low';
    if (highRisks <= 2) return 'Medium';
    if (highRisks <= 3) return 'High';
    return 'Critical';
  }, [riskMetrics, summary, riskThresholds]);

  const getOverallRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'High': return 'text-orange-600 bg-orange-100';
      case 'Critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Risk Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading risk metrics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Portfolio Risk Management</h2>
          <p className="text-muted-foreground">
            Advanced risk monitoring with volatility-based controls
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={getOverallRiskColor(getOverallRiskLevel)}>
            {getOverallRiskLevel} Risk
          </Badge>
          <Button
            variant={selectedRiskView === 'overview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedRiskView('overview')}
          >
            Overview
          </Button>
          <Button
            variant={selectedRiskView === 'stress' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedRiskView('stress')}
          >
            Stress Test
          </Button>
          <Button
            variant={selectedRiskView === 'correlation' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedRiskView('correlation')}
          >
            Correlation
          </Button>
        </div>
      </div>

      {/* Risk Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">VaR 95%</p>
                <p className="text-2xl font-bold">
                  {riskMetrics ? formatCurrency(riskMetrics.var95) : '$0.00'}
                </p>
                <Badge className={getRiskLevel(riskMetrics?.var95 || 0, 'var').bgColor}>
                  {getRiskLevel(riskMetrics?.var95 || 0, 'var').level}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">VaR 99%</p>
                <p className="text-2xl font-bold">
                  {riskMetrics ? formatCurrency(riskMetrics.var99) : '$0.00'}
                </p>
                <Badge className={getRiskLevel(riskMetrics?.var99 || 0, 'var').bgColor}>
                  {getRiskLevel(riskMetrics?.var99 || 0, 'var').level}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Max Drawdown</p>
                <p className="text-2xl font-bold">
                  {summary ? formatNumber(summary.maxDrawdown) + '%' : '0.00%'}
                </p>
                <Badge className={getRiskLevel(summary?.maxDrawdown || 0, 'drawdown').bgColor}>
                  {getRiskLevel(summary?.maxDrawdown || 0, 'drawdown').level}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Volatility Risk</p>
                <p className="text-2xl font-bold">
                  {riskMetrics ? formatNumber(riskMetrics.volatilityRisk) + '%' : '0.00%'}
                </p>
                <Badge className={getRiskLevel(riskMetrics?.volatilityRisk || 0, 'volatility').bgColor}>
                  {getRiskLevel(riskMetrics?.volatilityRisk || 0, 'volatility').level}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-yellow-600" />
            <span>Risk Alerts</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {riskMetrics && riskMetrics.var95 < riskThresholds.var95 && (
              <div className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                <div className="flex items-center space-x-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span className="font-medium">VaR 95% Exceeded</span>
                </div>
                <div className="text-sm">
                  Current: {formatCurrency(riskMetrics.var95)} | Threshold: {formatCurrency(riskThresholds.var95)}
                </div>
              </div>
            )}
            {riskMetrics && riskMetrics.var99 < riskThresholds.var99 && (
              <div className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                <div className="flex items-center space-x-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span className="font-medium">VaR 99% Exceeded</span>
                </div>
                <div className="text-sm">
                  Current: {formatCurrency(riskMetrics.var99)} | Threshold: {formatCurrency(riskThresholds.var99)}
                </div>
              </div>
            )}
            {summary && summary.maxDrawdown > riskThresholds.maxDrawdown && (
              <div className="flex items-center justify-between p-3 border border-orange-200 rounded-lg bg-orange-50">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <span className="font-medium">High Drawdown</span>
                </div>
                <div className="text-sm">
                  Current: {formatNumber(summary.maxDrawdown)}% | Threshold: {formatNumber(riskThresholds.maxDrawdown)}%
                </div>
              </div>
            )}
            {riskMetrics && riskMetrics.correlationRisk > riskThresholds.correlationRisk && (
              <div className="flex items-center justify-between p-3 border border-yellow-200 rounded-lg bg-yellow-50">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span className="font-medium">High Correlation Risk</span>
                </div>
                <div className="text-sm">
                  Current: {formatNumber(riskMetrics.correlationRisk)}% | Threshold: {formatNumber(riskThresholds.correlationRisk)}%
                </div>
              </div>
            )}
            {riskMetrics && riskMetrics.volatilityRisk > riskThresholds.volatilityRisk && (
              <div className="flex items-center justify-between p-3 border border-purple-200 rounded-lg bg-purple-50">
                <div className="flex items-center space-x-2">
                  <Zap className="h-4 w-4 text-purple-600" />
                  <span className="font-medium">High Volatility Risk</span>
                </div>
                <div className="text-sm">
                  Current: {formatNumber(riskMetrics.volatilityRisk)}% | Threshold: {formatNumber(riskThresholds.volatilityRisk)}%
                </div>
              </div>
            )}
            {(!riskMetrics || (riskMetrics.var95 >= riskThresholds.var95 && riskMetrics.var99 >= riskThresholds.var99)) && 
             (!summary || summary.maxDrawdown <= riskThresholds.maxDrawdown) && 
             (!riskMetrics || (riskMetrics.correlationRisk <= riskThresholds.correlationRisk && riskMetrics.volatilityRisk <= riskThresholds.volatilityRisk)) && (
              <div className="flex items-center justify-between p-3 border border-green-200 rounded-lg bg-green-50">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="font-medium">All Risk Levels Normal</span>
                </div>
                <div className="text-sm text-green-700">
                  No immediate risk concerns
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Risk Metrics */}
      {selectedRiskView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Gauge className="h-5 w-5" />
                <span>Risk Metrics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {riskMetrics ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Expected Shortfall</p>
                      <p className="font-medium">
                        {formatCurrency(riskMetrics.expectedShortfall)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Maximum Loss</p>
                      <p className="font-medium">
                        {formatCurrency(riskMetrics.maximumLoss)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Correlation Risk</p>
                      <div className="space-y-2">
                        <p className="font-medium">
                          {formatNumber(riskMetrics.correlationRisk)}%
                        </p>
                        <Progress 
                          value={Math.min(riskMetrics.correlationRisk, 100)} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Concentration Risk</p>
                      <div className="space-y-2">
                        <p className="font-medium">
                          {formatNumber(riskMetrics.concentrationRisk)}%
                        </p>
                        <Progress 
                          value={Math.min(riskMetrics.concentrationRisk, 100)} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Shield className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-lg font-medium">No risk data available</p>
                  <p className="text-sm">Risk metrics will appear as positions are opened</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Thermometer className="h-5 w-5" />
                <span>Risk Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {riskMetrics ? (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Liquidity Risk</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">
                          {formatNumber(riskMetrics.liquidityRisk)}%
                        </span>
                        <Progress 
                          value={Math.min(riskMetrics.liquidityRisk, 100)} 
                          className="w-20 h-2" 
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Leverage Risk</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">
                          {formatNumber(riskMetrics.leverageRisk)}%
                        </span>
                        <Progress 
                          value={Math.min(riskMetrics.leverageRisk, 100)} 
                          className="w-20 h-2" 
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Margin Risk</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">
                          {formatNumber(riskMetrics.marginRisk)}%
                        </span>
                        <Progress 
                          value={Math.min(riskMetrics.marginRisk, 100)} 
                          className="w-20 h-2" 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-lg font-medium">No risk breakdown available</p>
                  <p className="text-sm">Risk breakdown will appear as positions are opened</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stress Testing */}
      {selectedRiskView === 'stress' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Stress Test Results</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {riskMetrics && riskMetrics.stressTestResults.length > 0 ? (
              <div className="space-y-4">
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Scenario</TableHead>
                        <TableHead>Impact</TableHead>
                        <TableHead>Probability</TableHead>
                        <TableHead>Risk Level</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {riskMetrics.stressTestResults.map((result, index) => {
                        const impactLevel = result.impact > -10 ? 'Low' : result.impact > -20 ? 'Medium' : 'High';
                        const impactColor = impactLevel === 'Low' ? 'text-green-600' : impactLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600';
                        
                        return (
                          <TableRow key={index}>
                            <TableCell>
                              <div className="font-medium">{result.scenario}</div>
                            </TableCell>
                            <TableCell>
                              <span className={`font-medium ${impactColor}`}>
                                {formatNumber(result.impact)}%
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className="font-medium">
                                {formatNumber(result.probability * 100)}%
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge className={
                                impactLevel === 'Low' ? 'bg-green-100 text-green-800' :
                                impactLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }>
                                {impactLevel}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-1">
                                {result.impact > -15 ? (
                                  <>
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                    <span className="text-green-600 text-sm">Safe</span>
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="h-4 w-4 text-red-600" />
                                    <span className="text-red-600 text-sm">At Risk</span>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg font-medium">No stress test data available</p>
                <p className="text-sm">Stress test results will appear as positions are opened</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Correlation Analysis */}
      {selectedRiskView === 'correlation' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Correlation Risk Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {riskMetrics ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-2">Correlation Risk Metrics</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Overall Correlation Risk</span>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">
                            {formatNumber(riskMetrics.correlationRisk)}%
                          </span>
                          <Badge className={getRiskLevel(riskMetrics.correlationRisk, 'correlation').bgColor}>
                            {getRiskLevel(riskMetrics.correlationRisk, 'correlation').level}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Concentration Risk</span>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">
                            {formatNumber(riskMetrics.concentrationRisk)}%
                          </span>
                          <Badge className={getRiskLevel(riskMetrics.concentrationRisk, 'correlation').bgColor}>
                            {getRiskLevel(riskMetrics.concentrationRisk, 'correlation').level}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Risk Controls</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Diversification</span>
                        <div className="flex items-center space-x-1">
                          {riskMetrics.correlationRisk <= 25 ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              <span className="text-green-600 text-sm">Good</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-red-600" />
                              <span className="text-red-600 text-sm">Poor</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Position Limits</span>
                        <div className="flex items-center space-x-1">
                          {riskMetrics.concentrationRisk <= 30 ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              <span className="text-green-600 text-sm">Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-red-600" />
                              <span className="text-red-600 text-sm">Exceeded</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg font-medium">No correlation data available</p>
                <p className="text-sm">Correlation analysis will appear as positions are opened</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
