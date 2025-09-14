"use client"

import React, { useEffect, useState } from 'react';

import { RefreshCw, Activity, HeartPulse, Server, AlertTriangle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { botSystemHealthService } from '@/services/bot-system-health-service';

import type { HealthSummary, HealthComponent, HealthEvent } from '@/services/bot-system-health-service';


export default function SystemHealthDashboard() {
  const [summary, setSummary] = useState<HealthSummary | null>(null);
  const [components, setComponents] = useState<HealthComponent[]>([]);
  const [events, setEvents] = useState<HealthEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sum, comps, evts] = await Promise.all([
        botSystemHealthService.getSummary(),
        botSystemHealthService.getComponents(),
        botSystemHealthService.getEvents(100)
      ]);
      setSummary(sum);
      setComponents(comps);
      setEvents(evts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load system health data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const statusColor = (s?: string) => s === 'healthy' ? 'bg-green-100 text-green-800' : s === 'degraded' ? 'bg-yellow-100 text-yellow-800' : s === 'down' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800';
  const fmt = (v?: number | string, suf = '') => (v === undefined || v === null || v === '') ? '—' : `${v}${suf}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">System Health</h1>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
            <AlertTriangle className="h-4 w-4" />
            <span className="font-medium">Error</span>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
        </div>
      )}

      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="components">Components</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Overall Status</p>
                  <div className={`inline-flex items-center gap-2 mt-1 px-2 py-1 rounded ${statusColor(summary?.status)}`}>
                    <HeartPulse className="h-4 w-4" />
                    <span className="text-sm font-medium">{summary?.status || '—'}</span>
                  </div>
                </div>
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Uptime (sec)</p>
                  <p className="text-2xl font-bold">{fmt(summary?.uptime_sec)}</p>
                </div>
                <Server className="h-8 w-8 text-purple-600" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Healthy Components</p>
                  <p className="text-2xl font-bold">{fmt(summary?.components_healthy)}/{fmt(summary?.components_total)}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-600" />
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="components" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Components</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {components.length === 0 ? (
                <p className="text-muted-foreground">No components —</p>
              ) : components.map(c => (
                <div key={c.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-sm text-muted-foreground">Last check: {c.last_check ? new Date(c.last_check).toLocaleString() : '—'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={statusColor(c.status)}>{c.status}</Badge>
                    <span className="text-sm">Latency: {fmt(c.latency_ms, 'ms')}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {events.length === 0 ? (
                <p className="text-muted-foreground">No events —</p>
              ) : events.map(e => (
                <div key={e.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{e.level}</Badge>
                      <span className="text-sm text-muted-foreground">{e.component || 'system'}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{new Date(e.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="mt-2 text-sm">{e.message}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}


