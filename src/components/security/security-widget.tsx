"use client"

import React, { useState, useEffect } from 'react';

import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Activity,
  TrendingUp,
  TrendingDown,
  Eye,
  Lock
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { securityService } from '@/services/security-service';

import type { SecurityMetrics } from '@/services/security-service';

interface SecurityWidgetProps {
  className?: string;
}

export const SecurityWidget: React.FC<SecurityWidgetProps> = ({ className }) => {
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    // Load initial metrics
    setMetrics(securityService.getMetrics());

    // Note: Real-time subscription removed due to type complexity
    // Metrics will be refreshed on component remount
  }, []);

  const getRiskLevel = (score: number) => {
    if (score >= 80) return { level: 'Critical', color: 'text-red-600', bgColor: 'bg-red-500' };
    if (score >= 60) return { level: 'High', color: 'text-orange-600', bgColor: 'bg-orange-500' };
    if (score >= 40) return { level: 'Medium', color: 'text-yellow-600', bgColor: 'bg-yellow-500' };
    if (score >= 20) return { level: 'Low', color: 'text-green-600', bgColor: 'bg-green-500' };
    return { level: 'Minimal', color: 'text-gray-600', bgColor: 'bg-gray-500' };
  };

  const getRiskIcon = (score: number) => {
    if (score >= 60) return <AlertTriangle className="h-4 w-4 text-red-500" />;
    if (score >= 40) return <XCircle className="h-4 w-4 text-yellow-500" />;
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const riskLevel = getRiskLevel(metrics?.riskScore || 0);

  if (!metrics) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center justify-center h-20">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Shield className="h-5 w-5" />
            Security Status
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Risk Score */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Risk Score</span>
            <div className="flex items-center gap-2">
              {getRiskIcon(metrics.riskScore)}
              <span className={`text-sm font-bold ${riskLevel.color}`}>
                {metrics.riskScore}
              </span>
            </div>
          </div>
          <Progress value={metrics.riskScore} className="h-2" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Risk Level</span>
            <Badge className={riskLevel.bgColor}>
              {riskLevel.level}
            </Badge>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-2 border rounded">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Activity className="h-3 w-3 text-blue-500" />
              <span className="text-xs text-muted-foreground">Events</span>
            </div>
            <p className="text-lg font-bold">{metrics.totalEvents}</p>
          </div>
          <div className="text-center p-2 border rounded">
            <div className="flex items-center justify-center gap-1 mb-1">
              <AlertTriangle className="h-3 w-3 text-red-500" />
              <span className="text-xs text-muted-foreground">Threats</span>
            </div>
            <p className="text-lg font-bold">{metrics.activeThreats}</p>
          </div>
        </div>

        {/* Expanded View */}
        {isExpanded && (
          <div className="space-y-3 pt-3 border-t">
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-2 border rounded">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-muted-foreground">Resolved</span>
                </div>
                <p className="text-sm font-bold">{metrics.resolvedThreats}</p>
              </div>
              <div className="text-center p-2 border rounded">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <XCircle className="h-3 w-3 text-orange-500" />
                  <span className="text-xs text-muted-foreground">Violations</span>
                </div>
                <p className="text-sm font-bold">{metrics.complianceViolations}</p>
              </div>
            </div>

            {/* Events by Severity */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Events by Severity</p>
              <div className="space-y-1">
                {Object.entries(metrics.eventsBySeverity).map(([severity, count]) => (
                  <div key={severity} className="flex items-center justify-between text-xs">
                    <span className="capitalize">{severity}</span>
                    <Badge variant="outline" className="text-xs">
                      {count}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Trend */}
            {metrics.trends.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Recent Trend (1h)</p>
                <div className="flex items-center gap-2">
                  {metrics.trends[0]?.events > 0 ? (
                    <TrendingUp className="h-3 w-3 text-red-500" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-green-500" />
                  )}
                  <span className="text-xs text-muted-foreground">
                    {metrics.trends[0]?.events || 0} events in last hour
                  </span>
                </div>
              </div>
            )}

            {/* Last Updated */}
            <div className="text-xs text-muted-foreground text-center">
              Last updated: {new Date(metrics.lastUpdated).toLocaleTimeString()}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" className="flex-1">
            <Eye className="h-3 w-3 mr-1" />
            View Details
          </Button>
          <Button size="sm" variant="outline" className="flex-1">
            <Lock className="h-3 w-3 mr-1" />
            Security
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
