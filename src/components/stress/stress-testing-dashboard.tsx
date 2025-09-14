"use client"

import React, { useState } from 'react';

import { RefreshCw, Play, Plus, Trash2, Activity, Clock, Gauge, AlertTriangle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import type { StressScenario, StressRunResult } from '@/services/bot-stress-testing-service';


export default function StressTestingDashboard() {
  const [scenarios] = useState<StressScenario[]>([]);
  const [runs] = useState<StressRunResult[]>([]);
  const [creating] = useState(false);
  const [loading] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  const loadData = async () => {
    // This would load stress testing data from the service
    console.log('Loading stress testing data...');
  };

  const createScenario = async () => {
    // This would create a new stress testing scenario
    console.log('Creating stress testing scenario...');
  };

  const runScenario = async (scenarioId: string) => {
    // This would run a stress testing scenario
    console.log('Running stress testing scenario:', scenarioId);
  };

  const deleteScenario = async (scenarioId: string) => {
    // This would delete a stress testing scenario
    console.log('Deleting stress testing scenario:', scenarioId);
  };

  const fmt = (v?: number, suf = '') => v === undefined || Number.isNaN(v) ? '—' : `${v}${suf}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Stress Testing</h1>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Scenarios</p>
                  <p className="text-2xl font-bold">{scenarios.length}</p>
                </div>
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Recent Runs</p>
                  <p className="text-2xl font-bold">{runs.length}</p>
                </div>
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Latency (ms)</p>
                  <p className="text-2xl font-bold">{fmt(runs[0]?.metrics?.avg_latency_ms)}</p>
                </div>
                <Gauge className="h-8 w-8 text-green-600" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Error Rate (%)</p>
                  <p className="text-2xl font-bold">{fmt(runs[0]?.metrics?.error_rate ? runs[0]?.metrics?.error_rate * 100 : undefined, '%')}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create Scenario</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Peak load 1k orders/sec" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="desc">Description</Label>
                <Input id="desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description" />
              </div>
              <div className="flex items-end">
                <Button onClick={createScenario} disabled={creating || !form.name.trim()}>
                  <Plus className="h-4 w-4 mr-2" /> Create
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Available Scenarios</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {scenarios.length === 0 ? (
                <p className="text-muted-foreground">No scenarios — create one above.</p>
              ) : scenarios.map(sc => (
                <div key={sc.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{sc.name}</p>
                    <p className="text-sm text-muted-foreground">{sc.description || '—'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => runScenario(sc.id)}>
                      <Play className="h-4 w-4 mr-2" /> Run
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => deleteScenario(sc.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Runs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {runs.length === 0 ? (
                <p className="text-muted-foreground">No runs — run a scenario to see results.</p>
              ) : runs.map(run => (
                <div key={run.run_id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{run.status}</Badge>
                      <span className="text-sm text-muted-foreground">{run.scenario_id}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{new Date(run.started_at).toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mt-3">
                    <Metric label="Throughput" value={fmt(run.metrics?.throughput_msgs_sec)} suffix={''} />
                    <Metric label="Orders/s" value={fmt(run.metrics?.orders_per_sec)} />
                    <Metric label="Avg Latency" value={fmt(run.metrics?.avg_latency_ms)} suffix={'ms'} />
                    <Metric label="p95 Latency" value={fmt(run.metrics?.p95_latency_ms)} suffix={'ms'} />
                    <Metric label="Error Rate" value={fmt(run.metrics?.error_rate ? run.metrics?.error_rate * 100 : undefined)} suffix={'%'} />
                    <Metric label="CPU" value={fmt(run.metrics?.cpu_usage)} suffix={'%'} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Metric({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="p-3 border rounded-lg">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold">{value}{suffix || ''}</p>
    </div>
  );
}


