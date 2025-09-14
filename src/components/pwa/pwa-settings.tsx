"use client"

import React, { useState, useEffect } from 'react';

import { 
  Settings, 
  Wifi, 
  WifiOff, 
  Bell, 
  BellOff, 
  RefreshCw, 
  Trash2, 
  Info, 
  Database, 
  Smartphone, 
  Monitor, 
  CheckCircle, 
  XCircle, 
  Share,
  X
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';
import { pwaService } from '@/services/pwa-service';

import type { PWAInstallationStatus, PWACapabilities, PWAPerformanceMetrics } from '@/services/pwa-service';

interface PWASettingsProps {
  className?: string;
  onClose?: () => void;
}

export const PWASettings: React.FC<PWASettingsProps> = ({ 
  className,
  onClose 
}) => {
  const { isMobile, isTablet } = useMobileResponsive();
  
  const [installStatus] = useState<PWAInstallationStatus | null>(null);
  const [capabilities] = useState<PWACapabilities | null>(null);
  const [performanceMetrics] = useState<PWAPerformanceMetrics | null>(null);
  const [cacheStatus] = useState<Record<string, unknown>>({});
  const [isOnline] = useState(navigator.onLine);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const loadPWAData = async () => {
    try {
      // Load PWA data
      console.log('Loading PWA data...');
    } catch (error) {
      console.error('Failed to load PWA data:', error);
    }
  };

  const setupEventListeners = () => {
    // Setup event listeners for PWA
    console.log('Setting up PWA event listeners...');
  };

  useEffect(() => {
    loadPWAData();
    setupEventListeners();
    
    return () => {
      // Cleanup event listeners
    };
  }, []);


  const handleRequestNotificationPermission = async () => {
    try {
      const permission = await pwaService.requestNotificationPermission();
      setNotificationPermission(permission);
    } catch (error) {
      console.error('Failed to request notification permission:', error);
    }
  };

  const handleClearCache = async (cacheName?: string) => {
    try {
      setIsClearingCache(true);
      await pwaService.clearCache(cacheName);
      await loadPWAData(); // Reload cache status
    } catch (error) {
      console.error('Failed to clear cache:', error);
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleUpdateApp = async () => {
    try {
      setIsUpdating(true);
      await pwaService.updateApp();
    } catch (error) {
      console.error('Failed to update app:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleShareData = async () => {
    try {
      await pwaService.shareData({
        title: 'NeuraCore Analytics',
        text: 'Check out my trading analytics dashboard!',
        url: window.location.href
      });
    } catch (error) {
      console.error('Failed to share data:', error);
    }
  };


  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const getDeviceIcon = () => {
    if (isMobile) return <Smartphone className="h-4 w-4" />;
    if (isTablet) return <Monitor className="h-4 w-4" />;
    return <Monitor className="h-4 w-4" />;
  };

  const getConnectionIcon = () => {
    return isOnline ? <Wifi className="h-4 w-4 text-green-600" /> : <WifiOff className="h-4 w-4 text-red-600" />;
  };

  const getNotificationIcon = () => {
    switch (notificationPermission) {
      case 'granted':
        return <Bell className="h-4 w-4 text-green-600" />;
      case 'denied':
        return <BellOff className="h-4 w-4 text-red-600" />;
      default:
        return <Bell className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getNotificationStatus = () => {
    switch (notificationPermission) {
      case 'granted':
        return 'Enabled';
      case 'denied':
        return 'Denied';
      default:
        return 'Not Requested';
    }
  };

  const getNotificationColor = () => {
    switch (notificationPermission) {
      case 'granted':
        return 'bg-green-100 text-green-800';
      case 'denied':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <h2 className="text-lg font-semibold">PWA Settings</h2>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Status Overview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">App Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center space-x-2">
              {getDeviceIcon()}
              <div>
                <div className="text-sm font-medium">
                  {isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {installStatus?.platform || 'Unknown'}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {getConnectionIcon()}
              <div>
                <div className="text-sm font-medium">
                  {isOnline ? 'Online' : 'Offline'}
                </div>
                <div className="text-xs text-muted-foreground">Connection</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {getNotificationIcon()}
              <div>
                <div className="text-sm font-medium">{getNotificationStatus()}</div>
                <div className="text-xs text-muted-foreground">Notifications</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {installStatus?.isInstalled ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-gray-600" />
              )}
              <div>
                <div className="text-sm font-medium">
                  {installStatus?.isInstalled ? 'Installed' : 'Not Installed'}
                </div>
                <div className="text-xs text-muted-foreground">PWA Status</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Offline Mode</div>
                  <div className="text-xs text-muted-foreground">
                    Enable offline data access
                  </div>
                </div>
                <Switch
                  checked={capabilities?.offline || false}
                  disabled
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Background Sync</div>
                  <div className="text-xs text-muted-foreground">
                    Sync data in background
                  </div>
                </div>
                <Switch
                  checked={capabilities?.backgroundSync || false}
                  disabled
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Share Target</div>
                  <div className="text-xs text-muted-foreground">
                    Receive shared content
                  </div>
                </div>
                <Switch
                  checked={capabilities?.shareTarget || false}
                  disabled
                />
              </div>
            </CardContent>
          </Card>

          {/* Performance Metrics */}
          {performanceMetrics && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Load Time:</span>
                    <div className="font-medium">{formatTime(performanceMetrics.loadTime)}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cache Hit Rate:</span>
                    <div className="font-medium">{performanceMetrics.cacheHitRate.toFixed(1)}%</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Offline Usage:</span>
                    <div className="font-medium">{performanceMetrics.offlineUsage.toFixed(1)}%</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">User Engagement:</span>
                    <div className="font-medium">{formatTime(performanceMetrics.userEngagement)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Notification Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Push Notifications</div>
                  <div className="text-xs text-muted-foreground">
                    Receive real-time updates
                  </div>
                </div>
                <Badge className={getNotificationColor()}>
                  {getNotificationStatus()}
                </Badge>
              </div>

              {notificationPermission === 'default' && (
                <Button
                  onClick={handleRequestNotificationPermission}
                  className="w-full"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Enable Notifications
                </Button>
              )}

              {notificationPermission === 'denied' && (
                <div className="text-sm text-muted-foreground">
                  <p>Notifications are blocked. Please enable them in your browser settings.</p>
                </div>
              )}

              {notificationPermission === 'granted' && (
                <div className="text-sm text-green-600">
                  <p>✓ Notifications are enabled and working</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Storage Settings */}
        <TabsContent value="storage" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Cache Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {Object.entries(cacheStatus).map(([cacheName, status]) => (
                  <div key={cacheName} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Database className="h-4 w-4 text-blue-600" />
                      <div>
                        <div className="text-sm font-medium">{cacheName}</div>
                        <div className="text-xs text-muted-foreground">
                          {(status as any).size} items
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleClearCache(cacheName)}
                      disabled={isClearingCache}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  onClick={() => handleClearCache()}
                  disabled={isClearingCache}
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear All Cache
                </Button>
                <Button
                  variant="outline"
                  onClick={loadPWAData}
                  className="flex-1"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Settings */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Advanced Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Share className="h-4 w-4" />
                    <span className="text-sm">Share Data</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShareData}
                  >
                    Share
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="h-4 w-4" />
                    <span className="text-sm">Update App</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUpdateApp}
                    disabled={isUpdating}
                  >
                    {isUpdating ? 'Updating...' : 'Update'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Info className="h-4 w-4" />
                    <span className="text-sm">App Info</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => console.log(pwaService.getAppInfo())}
                  >
                    View Info
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Capabilities */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Browser Capabilities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                {capabilities && Object.entries(capabilities).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    {value ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
