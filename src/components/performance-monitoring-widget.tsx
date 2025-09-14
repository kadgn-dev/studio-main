"use client"

import React, { useState, useEffect } from 'react';

import { Activity, Settings } from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { performanceService } from '@/services/performance-service';

import { PerformanceDashboard } from './performance/performance-dashboard';
import { PerformanceOptimizer } from './performance/performance-optimizer';

import type { PerformanceMetrics } from '@/components/performance/performance-dashboard';


export const PerformanceMonitoringWidget: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics[]>([]);

  useEffect(() => {
    const unsubscribe = performanceService.subscribe((newMetrics) => {
      setMetrics(newMetrics as PerformanceMetrics[]);
    });

    // Start monitoring if not already active
    if (!performanceService.isMonitoringActive()) {
      performanceService.startMonitoring(5000);
    }

    return unsubscribe;
  }, []);

  const handleRefresh = () => {
    // Force a new metrics collection
    performanceService.collectMetrics();
  };

  const handleExport = () => {
    const data = performanceService.exportMetrics('csv');
    const blob = new Blob([data], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `performance-metrics-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Tabs defaultValue="dashboard" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="dashboard" className="flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Performance Dashboard
        </TabsTrigger>
        <TabsTrigger value="optimizer" className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Optimization
        </TabsTrigger>
      </TabsList>

      <TabsContent value="dashboard">
        <PerformanceDashboard
          metrics={metrics}
          onRefresh={handleRefresh}
          onExport={handleExport}
        />
      </TabsContent>

      <TabsContent value="optimizer">
        <PerformanceOptimizer />
      </TabsContent>
    </Tabs>
  );
};
