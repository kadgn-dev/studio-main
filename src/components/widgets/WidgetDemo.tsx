"use client";

import React from 'react';

import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { ErrorBoundary } from '../ErrorBoundary';

import { EngineStatusWidget, BotStatusWidget, AccountStatusWidget, PnLWidget } from './index';

export const WidgetDemo: React.FC = () => {
  const [isOnline, setIsOnline] = React.useState(true);

  const toggleConnection = () => {
    setIsOnline(!isOnline);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Modular Dashboard Widgets Demo</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-500" />
            )}
            <span className="text-sm font-medium">
              {isOnline ? 'Online' : 'Offline'} Mode
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleConnection}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Toggle Connection
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engine Status Widget */}
        <ErrorBoundary 
          widgetName="Engine Status" 
          fallback={
            <Card className="w-full border-destructive/50 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-destructive">Engine Status Unavailable</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This widget encountered an error and couldn&apos;t be displayed.
                </p>
              </CardContent>
            </Card>
          }
        >
          <EngineStatusWidget />
        </ErrorBoundary>

        {/* Bot Status Widget */}
        <ErrorBoundary 
          widgetName="Bot Status" 
          fallback={
            <Card className="w-full border-destructive/50 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-destructive">Bot Status Unavailable</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This widget encountered an error and couldn&apos;t be displayed.
                </p>
              </CardContent>
            </Card>
          }
        >
          <BotStatusWidget />
        </ErrorBoundary>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account Status Widget */}
        <ErrorBoundary 
          widgetName="Account Status" 
          fallback={
            <Card className="w-full border-destructive/50 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-destructive">Account Status Unavailable</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This widget encountered an error and couldn&apos;t be displayed.
                </p>
              </CardContent>
            </Card>
          }
        >
          <AccountStatusWidget />
        </ErrorBoundary>

        {/* P\u0026L Widget */}
        <ErrorBoundary 
          widgetName="P\u0026L Summary" 
          fallback={
            <Card className="w-full border-destructive/50 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-destructive">P\u0026L Summary Unavailable</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This widget encountered an error and couldn&apos;t be displayed.
                </p>
              </CardContent>
            </Card>
          }
        >
          <PnLWidget />
        </ErrorBoundary>
      </div>

      {/* Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>Modular Widget Architecture</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Key Features:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li><strong>Widget Isolation:</strong> Each widget operates independently with its own data fetching</li>
              <li><strong>Error Boundaries:</strong> Widget failures don&apos;t crash the entire dashboard</li>
              <li><strong>Offline Resilience:</strong> Widgets gracefully handle connection failures</li>
              <li><strong>Retry Logic:</strong> Automatic retry with exponential backoff</li>
              <li><strong>Fallback UI:</strong> Clear offline/error states for each widget</li>
              <li><strong>Type Safety:</strong> Full TypeScript support with proper interfaces</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">Usage Pattern:</h3>
            <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
{`<ErrorBoundary widgetName="Widget Name" fallback={<FallbackComponent />}>
  <YourWidget />
</ErrorBoundary>`}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Service Hooks:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li><code>useEngineStatus()</code> - Engine status monitoring</li>
              <li><code>useBotStatus()</code> - Bot status and performance metrics</li>
              <li><code>useAccountStatus()</code> - Account balance and exposure</li>
              <li><code>usePnLData()</code> - Profit & Loss analytics</li>
              <li><code>useServiceStatus()</code> - Generic service status hook</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
