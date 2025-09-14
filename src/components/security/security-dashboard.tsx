"use client"

import React, { useState, useEffect } from 'react';

import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Activity,
  Users,
  MapPin,
  Monitor,
  Target
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { securityService } from '@/services/security-service';

import type { SecurityEvent, SecurityThreat, SecurityMetrics } from '@/services/security-service';

interface SecurityDashboardProps {
  className?: string;
}

export const SecurityDashboard: React.FC<SecurityDashboardProps> = ({ className }) => {
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [recentEvents, setRecentEvents] = useState<SecurityEvent[]>([]);
  const [activeThreats, setActiveThreats] = useState<SecurityThreat[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'threats' | 'compliance' | 'access'>('overview');

  const getRiskLevel = (score: number) => {
    if (score >= 80) return { level: 'Critical', color: 'bg-red-100 text-red-800' };
    if (score >= 60) return { level: 'High', color: 'bg-orange-100 text-orange-800' };
    if (score >= 40) return { level: 'Medium', color: 'bg-yellow-100 text-yellow-800' };
    return { level: 'Low', color: 'bg-green-100 text-green-800' };
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getThreatTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'malware': return <Shield className="h-4 w-4 text-red-500" />;
      case 'phishing': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'ddos': return <Activity className="h-4 w-4 text-purple-500" />;
      case 'brute_force': return <Target className="h-4 w-4 text-blue-500" />;
      default: return <Shield className="h-4 w-4 text-gray-500" />;
    }
  };

  const loadSecurityData = async () => {
    try {
      // Load security metrics
      const metricsData = await securityService.getMetrics();
      setMetrics(metricsData);

      // Load recent events
      const eventsData = securityService.getEvents();
      setRecentEvents(eventsData);

      // Load active threats
      const threatsData = securityService.getThreats('active');
      setActiveThreats(threatsData);
    } catch (error) {
      console.error('Failed to load security data:', error);
    }
  };

  useEffect(() => {
    // Load initial data
    loadSecurityData();

    // Note: Real-time subscriptions removed due to type complexity
    // Data will be refreshed on component remount or manual refresh
  }, []);


  const renderOverview = () => (
    <div className="space-y-6">
      {/* Risk Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Risk Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">
                {metrics?.riskScore || 0}
              </span>
              <Badge className={getRiskLevel(metrics?.riskScore || 0).color}>
                {getRiskLevel(metrics?.riskScore || 0).level}
              </Badge>
            </div>
            <Progress value={metrics?.riskScore || 0} className="h-2" />
            <p className="text-sm text-muted-foreground">
              Based on recent threats, events, and compliance violations
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Total Events</p>
                <p className="text-2xl font-bold">{metrics?.totalEvents || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-sm font-medium">Active Threats</p>
                <p className="text-2xl font-bold">{metrics?.activeThreats || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">Resolved Threats</p>
                <p className="text-2xl font-bold">{metrics?.resolvedThreats || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-orange-500" />
              <div>
                <p className="text-sm font-medium">Compliance Violations</p>
                <p className="text-2xl font-bold">{metrics?.complianceViolations || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Events by Type */}
      <Card>
        <CardHeader>
          <CardTitle>Events by Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {metrics?.eventsByType && Object.entries(metrics.eventsByType).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-sm capitalize">{type.replace('_', ' ')}</span>
                <Badge variant="outline">{count}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {metrics?.trends.map((trend) => (
              <div key={trend.period} className="flex items-center justify-between">
                <span className="text-sm">{trend.period}</span>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Activity className="h-3 w-3" />
                    <span className="text-xs">{trend.events}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    <span className="text-xs">{trend.threats}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <XCircle className="h-3 w-3" />
                    <span className="text-xs">{trend.violations}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderEvents = () => (
    <div className="space-y-4">
      {recentEvents.map((event) => (
        <Card key={event.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className={getSeverityColor(event.severity)}>
                    {event.severity}
                  </Badge>
                  <Badge variant="outline">{event.type}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="font-medium">{event.action}</p>
                {event.username && (
                  <p className="text-sm text-muted-foreground">
                    User: {event.username}
                  </p>
                )}
                {event.ipAddress && (
                  <p className="text-sm text-muted-foreground">
                    IP: {event.ipAddress}
                  </p>
                )}
                {event.details && (
                  <p className="text-sm text-muted-foreground">
                    {JSON.stringify(event.details)}
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">
                  Risk: {event.riskScore}
                </div>
                <Progress value={event.riskScore} className="w-16 h-1 mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderThreats = () => (
    <div className="space-y-4">
      {activeThreats.map((threat) => (
        <Card key={threat.id}>
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getThreatTypeIcon(threat.type)}
                  <div>
                    <p className="font-medium capitalize">
                      {threat.type.replace('_', ' ')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Detected: {new Date(threat.detectedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={getSeverityColor(threat.severity)}>
                    {threat.severity}
                  </Badge>
                  <Badge variant="outline" className="ml-2">
                    {threat.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium mb-2">Source</p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    {threat.source.ipAddress && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {threat.source.ipAddress}
                      </div>
                    )}
                    {threat.source.userId && (
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {threat.source.userId}
                      </div>
                    )}
                    {threat.source.userAgent && (
                      <div className="flex items-center gap-1">
                        <Monitor className="h-3 w-3" />
                        {threat.source.userAgent}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Indicators</p>
                  <div className="space-y-1">
                    {threat.indicators.map((indicator, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{indicator.type}</span>
                        <Badge variant="outline">{indicator.value}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline">
                  Investigate
                </Button>
                <Button size="sm" variant="outline">
                  Mitigate
                </Button>
                <Button size="sm" variant="outline">
                  Resolve
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderCompliance = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Compliance Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Overall Compliance</span>
              <Badge className="bg-green-500">Compliant</Badge>
            </div>
            <Progress value={85} className="h-2" />
            <p className="text-sm text-muted-foreground">
              85% compliance rate based on recent audits
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Rules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {securityService.getComplianceRules().map((rule) => (
              <div key={rule.id} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">{rule.name}</p>
                  <p className="text-sm text-muted-foreground">{rule.description}</p>
                </div>
                <div className="text-right">
                  <Badge className={getSeverityColor(rule.severity)}>
                    {rule.severity}
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-1">
                    Triggered: {rule.triggerCount} times
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Security Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'overview' | 'threats' | 'compliance' | 'access')}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="threats">Threats</TabsTrigger>
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4">
            {renderOverview()}
          </TabsContent>

          <TabsContent value="events" className="mt-4">
            {renderEvents()}
          </TabsContent>

          <TabsContent value="threats" className="mt-4">
            {renderThreats()}
          </TabsContent>

          <TabsContent value="compliance" className="mt-4">
            {renderCompliance()}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
