"use client"

import React, { useState, useEffect } from 'react';

import { 
  Bell, 
  BellRing, 
  Monitor,
  AlertTriangle,
  CheckCircle,
  Settings
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';


interface NotificationSettings {
  browserNotifications: boolean;
  soundNotifications: boolean;
  tradingAlerts: boolean;
  riskAlerts: boolean;
  systemAlerts: boolean;
  performanceAlerts: boolean;
  connectionAlerts: boolean;
  tradingPriority: 'low' | 'medium' | 'high' | 'critical';
  riskPriority: 'low' | 'medium' | 'high' | 'critical';
  systemPriority: 'low' | 'medium' | 'high' | 'critical';
  maxNotifications: number;
  autoMarkRead: boolean;
  autoMarkReadDelay: number; // in minutes
}

const defaultSettings: NotificationSettings = {
  browserNotifications: true,
  soundNotifications: true,
  tradingAlerts: true,
  riskAlerts: true,
  systemAlerts: true,
  performanceAlerts: true,
  connectionAlerts: true,
  tradingPriority: 'medium',
  riskPriority: 'high',
  systemPriority: 'medium',
  maxNotifications: 100,
  autoMarkRead: false,
  autoMarkReadDelay: 5
};

export const NotificationSettings: React.FC = () => {
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    loadSettings();
    checkPermission();
  }, []);

  const loadSettings = () => {
    try {
      const stored = localStorage.getItem('notification-settings');
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
    }
  };

  const saveSettings = (newSettings: NotificationSettings) => {
    try {
      localStorage.setItem('notification-settings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to save notification settings:', error);
    }
  };

  const checkPermission = async () => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  };

  const requestPermission = async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
    }
  };

  const handleSettingChange = (key: keyof NotificationSettings, value: string | number | boolean) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  const resetSettings = () => {
    saveSettings(defaultSettings);
  };

  const testNotification = () => {
    if (permission === 'granted') {
      new Notification('Test Notification', {
        body: 'This is a test notification from NeuraTradic Dashboard',
        icon: '/favicon.ico'
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Notification Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Browser Permission Status */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Monitor className="h-5 w-5" />
              <div>
                <p className="font-medium">Browser Notifications</p>
                <p className="text-sm text-muted-foreground">
                  {permission === 'granted' ? 'Enabled' : 
                   permission === 'denied' ? 'Blocked' : 'Not requested'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {permission === 'granted' ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
              )}
              {permission !== 'granted' && (
                <Button size="sm" onClick={requestPermission}>
                  Enable
                </Button>
              )}
            </div>
          </div>

          {/* General Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">General Settings</h3>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="browser-notifications">Browser Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Show desktop notifications for important events
                </p>
              </div>
              <Switch
                id="browser-notifications"
                checked={settings.browserNotifications}
                onCheckedChange={(checked) => handleSettingChange('browserNotifications', checked)}
                disabled={permission !== 'granted'}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="sound-notifications">Sound Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Play sound alerts for notifications
                </p>
              </div>
              <Switch
                id="sound-notifications"
                checked={settings.soundNotifications}
                onCheckedChange={(checked) => handleSettingChange('soundNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-mark-read">Auto Mark as Read</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically mark notifications as read after a delay
                </p>
              </div>
              <Switch
                id="auto-mark-read"
                checked={settings.autoMarkRead}
                onCheckedChange={(checked) => handleSettingChange('autoMarkRead', checked)}
              />
            </div>

            {settings.autoMarkRead && (
              <div className="ml-6 space-y-2">
                <Label htmlFor="auto-mark-delay">Auto Mark Delay (minutes)</Label>
                <Select
                  value={settings.autoMarkReadDelay.toString()}
                  onValueChange={(value) => handleSettingChange('autoMarkReadDelay', parseInt(value))}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 min</SelectItem>
                    <SelectItem value="5">5 min</SelectItem>
                    <SelectItem value="10">10 min</SelectItem>
                    <SelectItem value="30">30 min</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <Separator />

          {/* Alert Types */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Alert Types</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    <Label htmlFor="trading-alerts">Trading Alerts</Label>
                  </div>
                  <Switch
                    id="trading-alerts"
                    checked={settings.tradingAlerts}
                    onCheckedChange={(checked) => handleSettingChange('tradingAlerts', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    <Label htmlFor="risk-alerts">Risk Alerts</Label>
                  </div>
                  <Switch
                    id="risk-alerts"
                    checked={settings.riskAlerts}
                    onCheckedChange={(checked) => handleSettingChange('riskAlerts', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    <Label htmlFor="system-alerts">System Alerts</Label>
                  </div>
                  <Switch
                    id="system-alerts"
                    checked={settings.systemAlerts}
                    onCheckedChange={(checked) => handleSettingChange('systemAlerts', checked)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Monitor className="h-4 w-4" />
                    <Label htmlFor="performance-alerts">Performance Alerts</Label>
                  </div>
                  <Switch
                    id="performance-alerts"
                    checked={settings.performanceAlerts}
                    onCheckedChange={(checked) => handleSettingChange('performanceAlerts', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BellRing className="h-4 w-4" />
                    <Label htmlFor="connection-alerts">Connection Alerts</Label>
                  </div>
                  <Switch
                    id="connection-alerts"
                    checked={settings.connectionAlerts}
                    onCheckedChange={(checked) => handleSettingChange('connectionAlerts', checked)}
                  />
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Priority Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Priority Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="trading-priority">Trading Priority</Label>
                <Select
                  value={settings.tradingPriority}
                  onValueChange={(value) => handleSettingChange('tradingPriority', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="risk-priority">Risk Priority</Label>
                <Select
                  value={settings.riskPriority}
                  onValueChange={(value) => handleSettingChange('riskPriority', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="system-priority">System Priority</Label>
                <Select
                  value={settings.systemPriority}
                  onValueChange={(value) => handleSettingChange('systemPriority', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          {/* Advanced Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Advanced Settings</h3>
            
            <div className="space-y-2">
              <Label htmlFor="max-notifications">Maximum Notifications</Label>
              <Select
                value={settings.maxNotifications.toString()}
                onValueChange={(value) => handleSettingChange('maxNotifications', parseInt(value))}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                  <SelectItem value="200">200</SelectItem>
                  <SelectItem value="500">500</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Maximum number of notifications to keep in history
              </p>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={resetSettings}>
              Reset to Defaults
            </Button>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={testNotification} disabled={permission !== 'granted'}>
                Test Notification
              </Button>
              <Button onClick={() => console.log('Settings saved')}>
                Save Settings
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
