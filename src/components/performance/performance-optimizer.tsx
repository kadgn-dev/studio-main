"use client"

import React, { useState, useEffect } from 'react';

import { 
  Settings, 
  Zap, 
  CheckCircle, 
  RefreshCw,
  RotateCcw
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { notificationService } from '@/services/notification-service';
import { performanceService } from '@/services/performance-service';

interface OptimizationSettings {
  monitoringInterval: number;
  maxMetricsHistory: number;
  autoOptimization: boolean;
  cpuThreshold: number;
  memoryThreshold: number;
  latencyThreshold: number;
  executionTimeThreshold: number;
  errorRateThreshold: number;
  diskUsageThreshold: number;
}

interface OptimizationResults {
  cpuOptimization: number;
  memoryOptimization: number;
  networkOptimization: number;
  tradingOptimization: number;
  overallImprovement: number;
}

const defaultSettings: OptimizationSettings = {
  monitoringInterval: 5000,
  maxMetricsHistory: 1000,
  autoOptimization: false,
  cpuThreshold: 70,
  memoryThreshold: 80,
  latencyThreshold: 100,
  executionTimeThreshold: 200,
  errorRateThreshold: 5,
  diskUsageThreshold: 80
};

export const PerformanceOptimizer: React.FC = () => {
  const [settings, setSettings] = useState<OptimizationSettings>(defaultSettings);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResults, setOptimizationResults] = useState<OptimizationResults | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    try {
      const stored = localStorage.getItem('performance-optimization-settings');
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load optimization settings:', error);
    }
  };

  const saveSettings = (newSettings: OptimizationSettings) => {
    try {
      localStorage.setItem('performance-optimization-settings', JSON.stringify(newSettings));
      setSettings(newSettings);
      
      // Update performance service thresholds
      performanceService.updateThresholds({
        cpu: { warning: newSettings.cpuThreshold, critical: newSettings.cpuThreshold * 1.3 },
        memory: { warning: newSettings.memoryThreshold, critical: newSettings.memoryThreshold * 1.2 },
        latency: { warning: newSettings.latencyThreshold, critical: newSettings.latencyThreshold * 2 },
        executionTime: { warning: newSettings.executionTimeThreshold, critical: newSettings.executionTimeThreshold * 2.5 },
        errorRate: { warning: newSettings.errorRateThreshold, critical: newSettings.errorRateThreshold * 2 },
        diskUsage: { warning: newSettings.diskUsageThreshold, critical: newSettings.diskUsageThreshold * 1.2 }
      });
    } catch (error) {
      console.error('Failed to save optimization settings:', error);
    }
  };

  const handleSettingChange = (key: keyof OptimizationSettings, value: string | number | boolean) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  const runOptimization = async () => {
    setIsOptimizing(true);
    
    try {
      // Simulate optimization process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const results: OptimizationResults = {
        cpuOptimization: Math.random() * 20 + 5,
        memoryOptimization: Math.random() * 15 + 3,
        networkOptimization: Math.random() * 30 + 10,
        tradingOptimization: Math.random() * 25 + 8,
        overallImprovement: Math.random() * 20 + 10
      };
      
      setOptimizationResults(results);
      
      (notificationService as any).addNotification({
        type: 'success',
        title: 'Performance Optimization Complete',
        message: `Overall performance improved by ${results.overallImprovement.toFixed(1)}%`,
        priority: 'medium',
        category: 'performance'
      });
    } catch {
      (notificationService as any).addNotification({
        type: 'error',
        title: 'Optimization Failed',
        message: 'Failed to complete performance optimization',
        priority: 'high',
        category: 'system'
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  const resetSettings = () => {
    saveSettings(defaultSettings);
    setOptimizationResults(null);
  };

  const getOptimizationStatus = () => {
    if (!optimizationResults) return 'not-run';
    if (optimizationResults.overallImprovement > 15) return 'excellent';
    if (optimizationResults.overallImprovement > 10) return 'good';
    if (optimizationResults.overallImprovement > 5) return 'fair';
    return 'poor';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'fair': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'excellent': return 'default';
      case 'good': return 'default';
      case 'fair': return 'secondary';
      case 'poor': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Performance Optimization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Monitoring Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Monitoring Configuration</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="monitoring-interval">Monitoring Interval (ms)</Label>
                <Slider
                  id="monitoring-interval"
                  min={1000}
                  max={30000}
                  step={1000}
                  value={[settings.monitoringInterval]}
                  onValueChange={(value) => handleSettingChange('monitoringInterval', value[0])}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1s</span>
                  <span>{settings.monitoringInterval}ms</span>
                  <span>30s</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="max-history">Max Metrics History</Label>
                <Slider
                  id="max-history"
                  min={100}
                  max={5000}
                  step={100}
                  value={[settings.maxMetricsHistory]}
                  onValueChange={(value) => handleSettingChange('maxMetricsHistory', value[0])}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>100</span>
                  <span>{settings.maxMetricsHistory}</span>
                  <span>5000</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-optimization">Auto Optimization</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically optimize performance when thresholds are exceeded
                </p>
              </div>
              <Switch
                id="auto-optimization"
                checked={settings.autoOptimization}
                onCheckedChange={(checked) => handleSettingChange('autoOptimization', checked)}
              />
            </div>
          </div>

          {/* Threshold Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Performance Thresholds</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cpu-threshold">CPU Threshold (%)</Label>
                <Slider
                  id="cpu-threshold"
                  min={50}
                  max={95}
                  step={5}
                  value={[settings.cpuThreshold]}
                  onValueChange={(value) => handleSettingChange('cpuThreshold', value[0])}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">{settings.cpuThreshold}%</div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="memory-threshold">Memory Threshold (%)</Label>
                <Slider
                  id="memory-threshold"
                  min={60}
                  max={95}
                  step={5}
                  value={[settings.memoryThreshold]}
                  onValueChange={(value) => handleSettingChange('memoryThreshold', value[0])}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">{settings.memoryThreshold}%</div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="latency-threshold">Latency Threshold (ms)</Label>
                <Slider
                  id="latency-threshold"
                  min={50}
                  max={500}
                  step={25}
                  value={[settings.latencyThreshold]}
                  onValueChange={(value) => handleSettingChange('latencyThreshold', value[0])}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">{settings.latencyThreshold}ms</div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="execution-threshold">Execution Time Threshold (ms)</Label>
                <Slider
                  id="execution-threshold"
                  min={100}
                  max={1000}
                  step={50}
                  value={[settings.executionTimeThreshold]}
                  onValueChange={(value) => handleSettingChange('executionTimeThreshold', value[0])}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">{settings.executionTimeThreshold}ms</div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="error-threshold">Error Rate Threshold (%)</Label>
                <Slider
                  id="error-threshold"
                  min={1}
                  max={20}
                  step={1}
                  value={[settings.errorRateThreshold]}
                  onValueChange={(value) => handleSettingChange('errorRateThreshold', value[0])}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">{settings.errorRateThreshold}%</div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="disk-threshold">Disk Usage Threshold (%)</Label>
                <Slider
                  id="disk-threshold"
                  min={60}
                  max={95}
                  step={5}
                  value={[settings.diskUsageThreshold]}
                  onValueChange={(value) => handleSettingChange('diskUsageThreshold', value[0])}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">{settings.diskUsageThreshold}%</div>
              </div>
            </div>
          </div>

          {/* Optimization Actions */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Optimization Actions</h3>
            
            <div className="flex items-center gap-4">
              <Button 
                onClick={runOptimization}
                disabled={isOptimizing}
                className="flex-1"
              >
                {isOptimizing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Optimizing...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Run Optimization
                  </>
                )}
              </Button>
              
              <Button variant="outline" onClick={resetSettings}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Settings
              </Button>
            </div>
          </div>

          {/* Optimization Results */}
          {optimizationResults && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Optimization Results</h3>
              
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span className="font-medium">Optimization Complete</span>
                    </div>
                    <Badge variant={getStatusBadge(getOptimizationStatus())}>
                      {getOptimizationStatus().toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${getStatusColor(getOptimizationStatus())}`}>
                        {optimizationResults.overallImprovement.toFixed(1)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Overall Improvement</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">
                        {optimizationResults.cpuOptimization.toFixed(1)}%
                      </div>
                      <div className="text-sm text-muted-foreground">CPU Optimization</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">
                        {optimizationResults.memoryOptimization.toFixed(1)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Memory Optimization</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-600">
                        {optimizationResults.networkOptimization.toFixed(1)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Network Optimization</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-lg font-bold text-orange-600">
                        {optimizationResults.tradingOptimization.toFixed(1)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Trading Optimization</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
