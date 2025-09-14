"use client"

import React from 'react';

import { Activity, Zap, Clock, TrendingUp } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/app-context';


export const UpdatePerformanceWidget: React.FC = () => {
  const { updateStats } = useAppContext();

  const getPerformanceStatus = () => {
    const frequency = updateStats.updateFrequency;
    if (frequency > 10) return { status: 'high', color: 'bg-red-500', text: 'High Load' };
    if (frequency > 5) return { status: 'medium', color: 'bg-yellow-500', text: 'Medium Load' };
    return { status: 'low', color: 'bg-green-500', text: 'Normal Load' };
  };

  const getThrottleRatio = () => {
    if (updateStats.totalUpdates === 0) return 0;
    return (updateStats.throttledUpdates / updateStats.totalUpdates) * 100;
  };

  const performanceStatus = getPerformanceStatus();
  const throttleRatio = getThrottleRatio();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Update Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Update Frequency */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Update Frequency:</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${performanceStatus.color}`} />
            <Badge variant={performanceStatus.status === 'high' ? 'destructive' : performanceStatus.status === 'medium' ? 'secondary' : 'default'}>
              {updateStats.updateFrequency.toFixed(1)}/s
            </Badge>
          </div>
        </div>

        {/* Total Updates */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Total Updates:</span>
          </div>
          <span className="text-sm font-mono">{updateStats.totalUpdates.toLocaleString()}</span>
        </div>

        {/* Throttled Updates */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Throttled Updates:</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono">{updateStats.throttledUpdates.toLocaleString()}</span>
            <Badge variant="outline">
              {throttleRatio.toFixed(1)}%
            </Badge>
          </div>
        </div>

        {/* Performance Status */}
        <div className="p-3 bg-muted rounded-md">
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span>Performance Status:</span>
              <span className={`font-medium ${
                performanceStatus.status === 'high' ? 'text-red-600' :
                performanceStatus.status === 'medium' ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {performanceStatus.text}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Throttling Efficiency:</span>
              <span className={`font-medium ${
                throttleRatio > 50 ? 'text-green-600' :
                throttleRatio > 20 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {throttleRatio > 50 ? 'Excellent' :
                 throttleRatio > 20 ? 'Good' :
                 'Poor'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Last Update:</span>
              <span className="font-medium">
                {updateStats.lastUpdateTime > 0 ? 
                  new Date(updateStats.lastUpdateTime).toLocaleTimeString() : 
                  'Never'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Performance Tips */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div className="font-medium">Performance Tips:</div>
          <div>• High frequency (&gt;10/s) may indicate heavy bot activity</div>
          <div>• Throttling helps maintain UI responsiveness</div>
          <div>• Critical updates (signals, trades) have higher priority</div>
        </div>
      </CardContent>
    </Card>
  );
};
