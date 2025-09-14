"use client"

import React, { useState, useEffect } from 'react';

import { 
  Settings, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Clock,
  Download,
  Upload,
  Bot,
  Database,
  Activity,
  TrendingUp,
  Shield,
  Bell,
  BarChart3,
  Smartphone,
  Zap,
  Brain
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { settingsService } from '@/services/settings-service';
import { APIService } from '@/lib/api';

import { NotificationSettings } from '../notifications/notification-settings';
import { PWASettings } from '../pwa/pwa-settings';

import { AIForm } from './ai-form';
import { MT5Form } from './mt5-form';
import { RiskForm } from './risk-form';
import { SymbolsForm } from './symbols-form';
import { TelegramForm } from './telegram-form';

import type { BotEngineSettings } from '@/services/settings-service';


interface SettingsDashboardProps {
  className?: string;
}

export const SettingsDashboard: React.FC<SettingsDashboardProps> = ({ className }) => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Partial<BotEngineSettings>>({});
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'connected' | 'disconnected' | 'syncing'>('disconnected');
  const [telegramStatus] = useState<{enabled: boolean, connected: boolean}>({enabled: false, connected: false});
  const [mt5Status] = useState<{connected: boolean, configured: boolean}>({connected: false, configured: false});
  const [lastStatusUpdate] = useState<Date | null>(null);

  useEffect(() => {
    loadSettings();
    updateRealTimeStatus();
    
    // Subscribe to settings updates
    const unsubscribe = settingsService.subscribe('settings_updated', (updatedSettings) => {
      setSettings(prevSettings => {
        // Only update if settings actually changed
        if (JSON.stringify(prevSettings) !== JSON.stringify(updatedSettings)) {
          return updatedSettings;
        }
        return prevSettings;
      });
      setLastSyncTime(settingsService.getLastSyncTime());
      updateRealTimeStatus(); // Update real-time status when settings change
    });

    // Update status every 5 seconds
    const statusInterval = setInterval(updateRealTimeStatus, 5000);

    return () => {
      unsubscribe();
      clearInterval(statusInterval);
    };
  }, []);


  const loadSettings = async () => {
    try {
      setIsSyncing(true);
      setSyncStatus('syncing');
      const allSettings = await settingsService.loadAllSettings();
      setSettings(allSettings);
      setLastSyncTime(settingsService.getLastSyncTime());
      setSyncStatus('connected');
    } catch (error) {
      console.error('Failed to load settings:', error);
      setSyncStatus('disconnected');
      toast({ 
        variant: "destructive", 
        title: "Sync Failed", 
        description: "Failed to sync settings with bot engine." 
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const updateRealTimeStatus = async () => {
    try {
      // Check bot engine connection status
      try {
        await APIService.get('bot/status');
        setSyncStatus('connected');
      } catch (error) {
        setSyncStatus('disconnected');
      }
    } catch (error) {
      console.error('Failed to update real-time status:', error);
      setSyncStatus('disconnected');
    }
  };

  const handleSync = async () => {
    try {
      setIsSyncing(true);
      setSyncStatus('syncing');
      const success = await settingsService.syncWithBotEngine();
      if (success) {
        setSyncStatus('connected');
        setLastSyncTime(settingsService.getLastSyncTime());
        toast({ title: "Success", description: "Settings synced with bot engine." });
      } else {
        setSyncStatus('disconnected');
        toast({ 
          variant: "destructive", 
          title: "Sync Failed", 
          description: "Failed to sync with bot engine." 
        });
      }
    } catch {
      setSyncStatus('disconnected');
      toast({ 
        variant: "destructive", 
        title: "Sync Error", 
        description: "Error syncing with bot engine." 
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBackup = async () => {
    try {
      const backupData = await settingsService.backupSettings();
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `settings-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "Success", description: "Settings backup downloaded." });
    } catch {
      toast({ 
        variant: "destructive", 
        title: "Backup Failed", 
        description: "Failed to create settings backup." 
      });
    }
  };

  const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const success = await settingsService.restoreSettings(text);
      if (success) {
        await loadSettings();
        toast({ title: "Success", description: "Settings restored successfully." });
      } else {
        toast({ 
          variant: "destructive", 
          title: "Restore Failed", 
          description: "Failed to restore settings." 
        });
      }
    } catch {
      toast({ 
        variant: "destructive", 
        title: "Restore Error", 
        description: "Error restoring settings." 
      });
    }
  };

  const getSyncStatusIcon = () => {
    switch (syncStatus) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'disconnected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'syncing':
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getSyncStatusColor = () => {
    switch (syncStatus) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'disconnected':
        return 'bg-red-100 text-red-800';
      case 'syncing':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings Dashboard</h1>
          <p className="text-muted-foreground">Manage your trading bot configuration with real-time sync</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            onClick={handleSync}
            disabled={isSyncing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Sync Now'}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleBackup}
          >
            <Download className="h-4 w-4 mr-2" />
            Backup
          </Button>
          <label className="cursor-pointer">
            <Button variant="outline" asChild>
              <span>
                <Upload className="h-4 w-4 mr-2" />
                Restore
              </span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={handleRestore}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Sync Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5" />
            <span>Bot Engine Sync Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              {getSyncStatusIcon()}
              <div>
                <p className="font-medium">Connection Status</p>
                <Badge className={getSyncStatusColor()}>
                  {syncStatus.toUpperCase()}
                </Badge>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">Last Sync</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(lastSyncTime)}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Database className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">Settings Count</p>
                <p className="text-sm text-muted-foreground">
                  {Object.keys(settings).length} categories
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Settings Overview</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={updateRealTimeStatus}
              disabled={isSyncing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
              Refresh Status
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium">Symbols</p>
                <p className="text-sm text-muted-foreground">
                  {settings.symbols?.selectedSymbols?.length || 0} selected
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <Shield className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium">Risk</p>
                <p className="text-sm text-muted-foreground">
                  {settings.risk?.maxDailyDrawdown || 0}% max drawdown
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <Activity className={`h-5 w-5 ${mt5Status.connected ? 'text-green-600' : mt5Status.configured ? 'text-yellow-600' : 'text-red-600'}`} />
              <div>
                <p className="font-medium">MT5</p>
                <p className="text-sm text-muted-foreground">
                  {mt5Status.connected ? 'Connected' : mt5Status.configured ? 'Configured (Disconnected)' : 'Not Configured'}
                </p>
                {settings.mt5?.accountNumber && (
                  <p className="text-xs text-muted-foreground">
                    Account: {settings.mt5.accountNumber} • Server: {settings.mt5.server}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <Bell className={`h-5 w-5 ${telegramStatus.enabled && telegramStatus.connected ? 'text-green-600' : telegramStatus.enabled ? 'text-yellow-600' : 'text-red-600'}`} />
              <div>
                <p className="font-medium">Telegram</p>
                <p className="text-sm text-muted-foreground">
                  {telegramStatus.enabled && telegramStatus.connected ? 'Enabled & Connected' : 
                   telegramStatus.enabled ? 'Enabled (Not Connected)' : 'Disabled'}
                </p>
                {settings.telegram?.botToken && (
                  <p className="text-xs text-muted-foreground">
                    Bot: {settings.telegram.botToken.substring(0, 10)}... • Chat: {settings.telegram.chatId}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <Brain className="h-5 w-5 text-purple-600" />
              <div>
                <p className="font-medium">AI</p>
                <p className="text-sm text-muted-foreground">
                  {settings.ai?.isEnabled ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              <div>
                <p className="font-medium">Charting</p>
                <p className="text-sm text-muted-foreground">
                  {settings.charting?.defaultTimeframe || 'Not set'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <Smartphone className="h-5 w-5 text-cyan-600" />
              <div>
                <p className="font-medium">Portfolio</p>
                <p className="text-sm text-muted-foreground">
                  {settings.portfolio?.maxPositions || 0} max positions
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg">
              <Zap className="h-5 w-5 text-pink-600" />
              <div>
                <p className="font-medium">AI Trading</p>
                <p className="text-sm text-muted-foreground">
                  {settings.aiTrading?.tradingMode || 'Not set'}
                </p>
              </div>
            </div>
          </div>
          {lastStatusUpdate && (
            <div className="mt-4 pt-4 border-t text-xs text-muted-foreground text-center">
              Last updated: {lastStatusUpdate.toLocaleTimeString()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settings Tabs */}
      <Tabs defaultValue="symbols" className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="symbols" className="flex items-center space-x-1">
            <TrendingUp className="h-4 w-4" />
            <span>Symbols</span>
          </TabsTrigger>
          <TabsTrigger value="risk" className="flex items-center space-x-1">
            <Shield className="h-4 w-4" />
            <span>Risk</span>
          </TabsTrigger>
          <TabsTrigger value="telegram" className="flex items-center space-x-1">
            <Bell className="h-4 w-4" />
            <span>Telegram</span>
          </TabsTrigger>
          <TabsTrigger value="mt5" className="flex items-center space-x-1">
            <Activity className="h-4 w-4" />
            <span>MT5</span>
          </TabsTrigger>
          <TabsTrigger value="ai" className="flex items-center space-x-1">
            <Brain className="h-4 w-4" />
            <span>AI</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center space-x-1">
            <Bell className="h-4 w-4" />
            <span>Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="pwa" className="flex items-center space-x-1">
            <Smartphone className="h-4 w-4" />
            <span>PWA</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="symbols" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Symbol Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <SymbolsForm />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Risk Management</CardTitle>
            </CardHeader>
            <CardContent>
              <RiskForm />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="telegram" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Telegram Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <TelegramForm />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mt5" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>MT5 Connection</CardTitle>
            </CardHeader>
            <CardContent>
              <MT5Form />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <AIForm />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <NotificationSettings />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pwa" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Progressive Web App Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <PWASettings />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
