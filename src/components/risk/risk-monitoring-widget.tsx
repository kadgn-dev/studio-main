"use client"

import React, { useState, useEffect } from 'react';

import { 
  AlertTriangle, 
  Activity,
  DollarSign,
  BarChart3
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  riskManagementService
} from '@/services/risk-management-service';

import type {
  RiskAlert,
  PortfolioRisk
} from '@/services/risk-management-service';

interface RiskMonitoringWidgetProps {
  className?: string;
}

export default function RiskMonitoringWidget({ className }: RiskMonitoringWidgetProps) {
  const [riskMetrics, setRiskMetrics] = useState<PortfolioRisk | null>(null);
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [portfolioRisk, setPortfolioRisk] = useState<PortfolioRisk | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    riskManagementService.subscribe('risk_metrics_updated', (data: Record<string, unknown>) => {
      setRiskMetrics(data as unknown as PortfolioRisk);
    });
    riskManagementService.subscribe('risk_alerts_updated', (data: Record<string, unknown>) => {
      setAlerts(data as unknown as RiskAlert[]);
    });
    riskManagementService.subscribe('portfolio_risk_updated', (data: Record<string, unknown>) => {
      setPortfolioRisk(data as unknown as PortfolioRisk);
    });
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [alertsData, portfolioData] = await Promise.all([
        riskManagementService.getRiskAlerts().catch(err => {
          console.warn('Failed to load risk alerts:', err);
          return []; // Return empty array instead of throwing
        }),
        riskManagementService.getPortfolioRisk('default').catch(err => {
          console.warn('Failed to load portfolio risk:', err);
          return null; // Return null instead of throwing
        })
      ]);
      
      setAlerts(alertsData);
      if (portfolioData) {
        setRiskMetrics(portfolioData);
        setPortfolioRisk(portfolioData);
      }
    } catch (error) {
      console.error('Failed to load risk data:', error);
      // Set default values to prevent UI crashes
      setRiskMetrics(null);
      setAlerts([]);
      setPortfolioRisk(null);
    } finally {
      setLoading(false);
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

  const formatPercentage = (value: number | undefined) => {
    if (value === undefined || value === null) return '0.00%';
    return `${value.toFixed(2)}%`;
  };

  // Ensure alerts is always an array
  const alertsArray = Array.isArray(alerts) ? alerts : [];
  const criticalAlerts = alertsArray.filter(alert => alert.severity === 'CRITICAL');
  const highAlerts = alertsArray.filter(alert => alert.severity === 'HIGH');

  return (
    <div className={`${className ?? ''} h-full`}>
      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <Alert className="border-red-200 bg-red-50 mb-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{criticalAlerts.length} critical risk alert(s)</strong> - Immediate action required
          </AlertDescription>
        </Alert>
      )}

      {/* High Priority Alerts */}
      {highAlerts.length > 0 && criticalAlerts.length === 0 && (
        <Alert className="border-orange-200 bg-orange-50 mb-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{highAlerts.length} high priority risk alert(s)</strong> - Review recommended
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-1 auto-rows-fr min-h-[300px]">
        {/* Portfolio Value & Exposure */}
        {riskMetrics && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                Portfolio Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-2xl font-bold">
                  {formatCurrency(riskMetrics.total_equity || 0)}
                </div>
                <div className="text-sm text-muted-foreground">Total Value</div>
              </div>
              <div>
                <div className="text-lg font-medium">
                  {formatCurrency(riskMetrics.used_margin || 0)}
                </div>
                <div className="text-sm text-muted-foreground">Total Exposure</div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Leverage</span>
                <Badge variant={((riskMetrics.used_margin / riskMetrics.total_equity) || 0) > 2 ? 'destructive' : 'secondary'}>
                  {((riskMetrics.used_margin / riskMetrics.total_equity) || 0).toFixed(2)}x
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Portfolio Risk Metrics */}
        {portfolioRisk && (
          <Card className="h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Portfolio Risk
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Diversification</span>
                  <Badge variant={(portfolioRisk?.risk_utilization || 0) > 0.7 ? 'default' : 'secondary'}>
                    {formatPercentage((portfolioRisk?.risk_utilization || 0) * 100)}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Concentration</span>
                  <Badge variant={(portfolioRisk?.open_positions || 0) > 10 ? 'destructive' : 'secondary'}>
                    {portfolioRisk?.open_positions || 0} positions
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Correlation</span>
                  <Badge variant={(portfolioRisk?.var_95 || 0) > 0.05 ? 'destructive' : 'secondary'}>
                    {formatPercentage((portfolioRisk?.var_95 || 0) * 100)}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Liquidity Risk</span>
                  <Badge variant={(portfolioRisk?.free_margin || 0) < 1000 ? 'destructive' : 
                              (portfolioRisk?.free_margin || 0) < 5000 ? 'secondary' : 'default'}>
                    {(portfolioRisk?.free_margin || 0) < 1000 ? 'HIGH' : 
                     (portfolioRisk?.free_margin || 0) < 5000 ? 'MEDIUM' : 'LOW'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Active Alerts Summary */}
      {alerts && alerts.length > 0 && (
        <Card className="mt-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Active Risk Alerts ({alerts?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alerts?.slice(0, 3).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      alert.severity === 'CRITICAL' ? 'bg-red-500' :
                      alert.severity === 'HIGH' ? 'bg-orange-500' :
                      alert.severity === 'MEDIUM' ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`} />
                    <span className="text-sm font-medium">{alert.message}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {alert.severity.toUpperCase()}
                  </Badge>
                </div>
              ))}
              {alerts && alerts.length > 3 && (
                <div className="text-sm text-muted-foreground text-center pt-2">
                  +{alerts.length - 3} more alerts
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Refresh Button */}
      <div className="flex justify-end mt-4">
        <Button onClick={loadData} disabled={loading} size="sm" variant="outline">
          <Activity className="h-4 w-4 mr-2" />
          Refresh Risk Data
        </Button>
      </div>
    </div>
  );
}
