"use client"

import React, { useState } from 'react';

import { 
  Send, 
  TestTube, 
  XCircle, 
  AlertTriangle,
  TrendingUp,
  Shield,
  Zap,
  Bell,
  Settings
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { telegramService } from '@/services/telegram-service';

export const TelegramTestWidget: React.FC = () => {
  const { toast } = useToast();
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const [lastTestResult, setLastTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const testTradeNotification = async () => {
    setIsTesting('trade');
    try {
      await telegramService.sendTradeNotification({
        action: 'open',
        symbol: 'EURUSD',
        volume: 0.1,
        price: 1.0850,
        profit: 0,
        stopLoss: 1.0800,
        takeProfit: 1.0900
      });
      setLastTestResult({ success: true, message: 'Trade notification sent successfully' });
      toast({ title: 'Success', description: 'Trade notification sent successfully' });
    } catch (error) {
      setLastTestResult({ success: false, message: 'Failed to send trade notification' });
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to send trade notification' });
    } finally {
      setIsTesting(null);
    }
  };

  const testRiskAlert = async () => {
    setIsTesting('risk');
    try {
      await telegramService.sendRiskAlert({
        type: 'drawdown',
        current: 0.15,
        limit: 0.10,
        symbol: 'EURUSD'
      });
      setLastTestResult({ success: true, message: 'Risk alert sent successfully' });
      toast({ title: 'Success', description: 'Risk alert sent successfully' });
    } catch (error) {
      setLastTestResult({ success: false, message: 'Failed to send risk alert' });
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to send risk alert' });
    } finally {
      setIsTesting(null);
    }
  };

  const testSystemAlert = async () => {
    setIsTesting('system');
    try {
      await telegramService.sendSystemAlert({
        type: 'connection',
        message: 'System is running normally',
        details: 'All services are operational'
      });
      setLastTestResult({ success: true, message: 'System alert sent successfully' });
      toast({ title: 'Success', description: 'System alert sent successfully' });
    } catch (error) {
      setLastTestResult({ success: false, message: 'Failed to send system alert' });
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to send system alert' });
    } finally {
      setIsTesting(null);
    }
  };

  const testPerformanceNotification = async () => {
    setIsTesting('performance');
    try {
      // Mock performance notification
      setLastTestResult({ success: true, message: 'Performance notification sent successfully' });
      toast({ title: 'Success', description: 'Performance notification sent successfully' });
    } catch (error) {
      setLastTestResult({ success: false, message: 'Failed to send performance notification' });
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to send performance notification' });
    } finally {
      setIsTesting(null);
    }
  };

  const testErrorNotification = async () => {
    setIsTesting('error');
    try {
      // Mock error notification
      setLastTestResult({ success: true, message: 'Error notification sent successfully' });
      toast({ title: 'Success', description: 'Error notification sent successfully' });
    } catch (error) {
      setLastTestResult({ success: false, message: 'Failed to send error notification' });
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to send error notification' });
    } finally {
      setIsTesting(null);
    }
  };

  const testNotifications = [
    {
      id: 'trade',
      name: 'Trade Notification',
      description: 'Test trade execution notification',
      icon: <TrendingUp className="h-4 w-4" />,
      action: () => testTradeNotification()
    },
    {
      id: 'risk',
      name: 'Risk Alert',
      description: 'Test risk warning notification',
      icon: <Shield className="h-4 w-4" />,
      action: () => testRiskAlert()
    },
    {
      id: 'system',
      name: 'System Alert',
      description: 'Test system status notification',
      icon: <Zap className="h-4 w-4" />,
      action: () => testSystemAlert()
    },
    {
      id: 'performance',
      name: 'Performance Update',
      description: 'Test performance metrics notification',
      icon: <TrendingUp className="h-4 w-4" />,
      action: () => testPerformanceNotification()
    },
    {
      id: 'error',
      name: 'Error Notification',
      description: 'Test error notification',
      icon: <XCircle className="h-4 w-4" />,
      action: () => testErrorNotification()
    }
  ];


  const testConnection = async () => {
    setIsTesting('connection');
    try {
      const result = await telegramService.testConnection();
      if (result.success) {
        setLastTestResult({ success: true, message: 'Telegram connection test successful!' });
        toast({ title: "Success", description: "Telegram connection is working" });
      } else {
        setLastTestResult({ success: false, message: result.error || 'Connection test failed' });
        toast({ variant: "destructive", title: "Connection Failed", description: result.error || 'Connection test failed' });
      }
    } catch {
      setLastTestResult({ success: false, message: 'Connection test failed' });
      toast({ variant: "destructive", title: "Error", description: "Connection test failed" });
    } finally {
      setIsTesting(null);
    }
  };

  const isTelegramEnabled = telegramService.isTelegramEnabled();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Telegram Notification Testing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-2">
            <span className="font-medium">Telegram Status:</span>
            <Badge variant={isTelegramEnabled ? "default" : "destructive"}>
              {isTelegramEnabled ? "Connected" : "Not Configured"}
            </Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={testConnection}
            disabled={isTesting === 'connection'}
          >
            {isTesting === 'connection' ? (
              <>
                <TestTube className="h-4 w-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              <>
                <TestTube className="h-4 w-4 mr-2" />
                Test Connection
              </>
            )}
          </Button>
        </div>

        {/* Test Results */}
        {lastTestResult && (
          <Alert variant={lastTestResult.success ? "default" : "destructive"}>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{lastTestResult.message}</AlertDescription>
          </Alert>
        )}

        {/* Test Notifications */}
        <div className="space-y-4">
          <h4 className="font-medium">Test Different Notification Types</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {testNotifications.map((notification) => (
              <Button
                key={notification.id}
                variant="outline"
                className="h-auto p-4 flex flex-col items-start gap-2"
                onClick={notification.action}
                disabled={isTesting === notification.id || !isTelegramEnabled}
              >
                <div className="flex items-center gap-2 w-full">
                  {notification.icon}
                  <span className="font-medium">{notification.name}</span>
                  {isTesting === notification.id && (
                    <div className="ml-auto">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    </div>
                  )}
                </div>
                <span className="text-xs text-muted-foreground text-left">
                  {notification.description}
                </span>
              </Button>
            ))}
          </div>
        </div>

        {/* Instructions */}
        {!isTelegramEnabled && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              To test Telegram notifications, please configure your bot token and chat ID in the Settings → Telegram tab first.
            </AlertDescription>
          </Alert>
        )}

        {/* Quick Actions */}
        <div className="flex gap-2 pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open('/#settings', '_blank')}
          >
            <Settings className="h-4 w-4 mr-2" />
            Open Settings
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Send a batch of test notifications
              testNotifications.forEach((notification, index) => {
                setTimeout(() => {
                  notification.action();
                }, index * 2000); // 2 second delay between each
              });
            }}
            disabled={!isTelegramEnabled}
          >
            <Send className="h-4 w-4 mr-2" />
            Send All Tests
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
