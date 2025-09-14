"use client"

import React, { useState, useMemo } from 'react';

import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Percent,
  Activity,
  Zap,
  Target,
  BarChart3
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


import type { SyntheticRiskMetrics, DerivSyntheticInstrument } from '@/services/deriv-synthetic-service';

interface SyntheticRiskDashboardProps {
  riskMetrics: SyntheticRiskMetrics[];
  instruments: DerivSyntheticInstrument[];
  isLoading: boolean;
}

export function SyntheticRiskDashboard({ 
  riskMetrics, 
  instruments, 
  isLoading 
}: SyntheticRiskDashboardProps) {
  const [selectedMetric, setSelectedMetric] = useState<'overview' | 'detailed'>('overview');

  const getRiskLevel = (utilization: number) => {
    if (utilization < 30) return { level: 'Low', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (utilization < 70) return { level: 'Medium', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { level: 'High', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  const getMarginLevel = (level: number) => {
    if (level > 300) return { level: 'Safe', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (level > 150) return { level: 'Warning', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { level: 'Critical', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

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

  const totalRisk = useMemo(() => {
    return riskMetrics.reduce((sum, risk) => sum + risk.currentRisk, 0);
  }, [riskMetrics]);

  const totalMaxRisk = useMemo(() => {
    return riskMetrics.reduce((sum, risk) => sum + risk.maxRisk, 0);
  }, [riskMetrics]);

  const averageRiskUtilization = useMemo(() => {
    if (riskMetrics.length === 0) return 0;
    return riskMetrics.reduce((sum, risk) => sum + risk.riskUtilization, 0) / riskMetrics.length;
  }, [riskMetrics]);

  const averageMarginLevel = useMemo(() => {
    if (riskMetrics.length === 0) return 0;
    return riskMetrics.reduce((sum, risk) => sum + risk.marginLevel, 0) / riskMetrics.length;
  }, [riskMetrics]);

  const totalFreeMargin = useMemo(() => {
    return riskMetrics.reduce((sum, risk) => sum + risk.freeMargin, 0);
  }, [riskMetrics]);

  const getInstrumentType = (symbol: string) => {
    const instrument = instruments.find(i => i.symbol === symbol);
    return instrument?.type || 'unknown';
  };

  const getInstrumentTypeIcon = (type: string) => {
    switch (type) {
      case 'volatility':
        return <Zap className="h-4 w-4 text-purple-600" />;
      case 'boom':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'crash':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Synthetic Risk Dashboard</CardTitle>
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
          <h2 className="text-2xl font-bold">Synthetic Risk Dashboard</h2>
          <p className="text-muted-foreground">
            Monitor risk metrics and margin utilization for synthetic instruments
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={selectedMetric === 'overview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedMetric('overview')}
          >
            Overview
          </Button>
          <Button
            variant={selectedMetric === 'detailed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedMetric('detailed')}
          >
            Detailed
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
                <p className="text-sm text-muted-foreground">Total Risk</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(totalRisk)}
                </p>
                <p className="text-xs text-muted-foreground">
                  of {formatCurrency(totalMaxRisk)} max
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Percent className="h-4 w-4 text-yellow-600" />
              <div>
                <p className="text-sm text-muted-foreground">Risk Utilization</p>
                <p className="text-2xl font-bold">
                  {formatNumber(averageRiskUtilization)}%
                </p>
                <div className="mt-2">
                  <Progress 
                    value={averageRiskUtilization} 
                    className="h-2"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Free Margin</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(totalFreeMargin)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Margin Level</p>
                <p className="text-2xl font-bold">
                  {formatNumber(averageMarginLevel)}%
                </p>
                <div className="mt-2">
                  <Progress 
                    value={Math.min(averageMarginLevel / 5, 100)} 
                    className="h-2"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <span>Risk Alerts</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {riskMetrics.filter(risk => risk.riskUtilization > 70).map(risk => (
              <div key={risk.symbol} className="flex items-center justify-between p-3 border border-yellow-200 rounded-lg bg-yellow-50">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span className="font-medium">High Risk Utilization</span>
                </div>
                <div className="text-sm">
                  <span className="font-medium">{risk.symbol}</span> - {formatNumber(risk.riskUtilization)}%
                </div>
              </div>
            ))}
            {riskMetrics.filter(risk => risk.marginLevel < 150).map(risk => (
              <div key={risk.symbol} className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                <div className="flex items-center space-x-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span className="font-medium">Low Margin Level</span>
                </div>
                <div className="text-sm">
                  <span className="font-medium">{risk.symbol}</span> - {formatNumber(risk.marginLevel)}%
                </div>
              </div>
            ))}
            {riskMetrics.filter(risk => risk.riskUtilization <= 70 && risk.marginLevel >= 150).length === riskMetrics.length && (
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

      {/* Detailed Risk Table */}
      {selectedMetric === 'detailed' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Detailed Risk Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {riskMetrics.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Shield className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg font-medium">No risk data available</p>
                <p className="text-sm">Risk metrics will appear as positions are opened</p>
              </div>
            ) : (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Instrument</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Current Risk</TableHead>
                      <TableHead>Risk Utilization</TableHead>
                      <TableHead>Volatility Risk</TableHead>
                      <TableHead>Margin Level</TableHead>
                      <TableHead>Free Margin</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {riskMetrics.map((risk) => {
                      const riskLevel = getRiskLevel(risk.riskUtilization);
                      const marginLevel = getMarginLevel(risk.marginLevel);
                      
                      return (
                        <TableRow key={risk.symbol} className="hover:bg-muted/50">
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {getInstrumentTypeIcon(getInstrumentType(risk.symbol))}
                              <div>
                                <p className="font-medium">{risk.symbol}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {getInstrumentType(risk.symbol)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {formatCurrency(risk.currentRisk)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              of {formatCurrency(risk.maxRisk)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-medium">
                                  {formatNumber(risk.riskUtilization)}%
                                </span>
                                <Badge className={riskLevel.bgColor}>
                                  {riskLevel.level}
                                </Badge>
                              </div>
                              <Progress value={risk.riskUtilization} className="h-2" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {formatNumber(risk.volatilityRisk)}%
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-medium">
                                  {formatNumber(risk.marginLevel)}%
                                </span>
                                <Badge className={marginLevel.bgColor}>
                                  {marginLevel.level}
                                </Badge>
                              </div>
                              <Progress 
                                value={Math.min(risk.marginLevel / 5, 100)} 
                                className="h-2" 
                              />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {formatCurrency(risk.freeMargin)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {formatNumber(risk.marginUtilization)}% used
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              {risk.riskUtilization > 70 || risk.marginLevel < 150 ? (
                                <>
                                  <XCircle className="h-4 w-4 text-red-600" />
                                  <span className="text-red-600 text-sm">Alert</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                  <span className="text-green-600 text-sm">Normal</span>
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
            )}
          </CardContent>
        </Card>
      )}

      {/* Risk Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span>Risk Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Low Risk</span>
                <span className="font-medium">
                  {riskMetrics.filter(r => r.riskUtilization < 30).length} instruments
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Medium Risk</span>
                <span className="font-medium">
                  {riskMetrics.filter(r => r.riskUtilization >= 30 && r.riskUtilization < 70).length} instruments
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">High Risk</span>
                <span className="font-medium">
                  {riskMetrics.filter(r => r.riskUtilization >= 70).length} instruments
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <span>Margin Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Safe Margin</span>
                <span className="font-medium">
                  {riskMetrics.filter(r => r.marginLevel > 300).length} instruments
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Warning Margin</span>
                <span className="font-medium">
                  {riskMetrics.filter(r => r.marginLevel >= 150 && r.marginLevel <= 300).length} instruments
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Critical Margin</span>
                <span className="font-medium">
                  {riskMetrics.filter(r => r.marginLevel < 150).length} instruments
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
