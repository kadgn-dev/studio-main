"use client"

import React, { useState, useEffect } from 'react';

import { 
  Settings, 
  Battery, 
  Smartphone, 
  Tablet, 
  Monitor,
  RefreshCw,
  Trash2,
  Database,
  X,
  Signal,
  SignalZero,
  Wifi,
  WifiOff
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';
import { mobileAnalyticsService } from '@/services/mobile-analytics-service';

import type { MobileAnalyticsConfig } from '@/services/mobile-analytics-service';


interface MobileAnalyticsSettingsProps {
  className?: string;
  onClose?: () => void;
}

export const MobileAnalyticsSettings: React.FC<MobileAnalyticsSettingsProps> = ({ 
  className,
  onClose 
}) => {
  const { 
    isMobile, 
    isTablet, 
    screenSize,
    orientation
  } = useMobileResponsive();

  const [config, setConfig] = useState<MobileAnalyticsConfig>({
    enableOfflineMode: true,
    cacheDuration: 5,
    maxCacheSize: 50,
    enablePushNotifications: true,
    enableHapticFeedback: true,
    enableGestureControls: true,
    chartAnimation: true,
    dataRefreshInterval: 30,
    enableBackgroundSync: true,
    compressionLevel: 'medium'
  });

  const [batteryLevel, setBatteryLevel] = useState(100);
  const [connectionStrength, setConnectionStrength] = useState(4);
  const [isOnline, setIsOnline] = useState(true);
  const [cacheStatus, setCacheStatus] = useState({
    size: 0,
    maxSize: 0,
    entries: 0,
    lastCleanup: ''
  });
  const [deviceInfo, setDeviceInfo] = useState({
    userAgent: '',
    platform: '',
    language: '',
    timezone: '',
    screenResolution: '',
    colorDepth: 0,
    pixelRatio: 0
  });

  useEffect(() => {
    loadConfiguration();
    loadDeviceInfo();
    setupBatteryMonitoring();
    setupConnectionMonitoring();
    setupConnectivityDetection();
    loadCacheStatus();
  }, []);

  const loadConfiguration = () => {
    const currentConfig = mobileAnalyticsService.getConfiguration();
    setConfig(currentConfig);
  };

  const loadDeviceInfo = () => {
    setDeviceInfo({
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screenResolution: `${screen.width}x${screen.height}`,
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio
    });
  };

  const setupBatteryMonitoring = () => {
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryLevel(Math.round(battery.level * 100));
        
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(battery.level * 100));
        });
      });
    }
  };

  const setupConnectionMonitoring = () => {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      setConnectionStrength(Math.min(4, Math.max(0, Math.floor(connection.effectiveType === '4g' ? 4 : connection.effectiveType === '3g' ? 3 : 2))));
      
      connection.addEventListener('change', () => {
        setConnectionStrength(Math.min(4, Math.max(0, Math.floor(connection.effectiveType === '4g' ? 4 : connection.effectiveType === '3g' ? 3 : 2))));
      });
    }
  };

  const setupConnectivityDetection = () => {
    setIsOnline(navigator.onLine);
    
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));
  };

  const loadCacheStatus = () => {
    const status = mobileAnalyticsService.getCacheStatus();
    setCacheStatus(status);
  };

  const handleConfigUpdate = (updates: Partial<MobileAnalyticsConfig>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    mobileAnalyticsService.updateConfiguration(updates);
  };

  const handleClearCache = () => {
    mobileAnalyticsService.clearCache();
    loadCacheStatus();
  };

  const handleRefreshData = async () => {
    await mobileAnalyticsService.refreshAllData();
    loadCacheStatus();
  };

  const getBatteryIcon = () => {
    if (batteryLevel > 75) return <Battery className="h-4 w-4 text-green-600" />;
    if (batteryLevel > 50) return <Battery className="h-4 w-4 text-yellow-600" />;
    if (batteryLevel > 25) return <Battery className="h-4 w-4 text-orange-600" />;
    return <Battery className="h-4 w-4 text-red-600" />;
  };

  const getConnectionIcon = () => {
    if (connectionStrength >= 3) return <Wifi className="h-4 w-4 text-green-600" />;
    if (connectionStrength >= 2) return <Wifi className="h-4 w-4 text-yellow-600" />;
    if (connectionStrength >= 1) return <WifiOff className="h-4 w-4 text-orange-600" />;
    return <SignalZero className="h-4 w-4 text-red-600" />;
  };

  const getDeviceIcon = () => {
    if (isMobile) return <Smartphone className="h-4 w-4" />;
    if (isTablet) return <Tablet className="h-4 w-4" />;
    return <Monitor className="h-4 w-4" />;
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Mobile Analytics Settings</h2>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Device Status */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Device Status</CardTitle>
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
                  {screenSize.toUpperCase()} • {orientation}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {getBatteryIcon()}
              <div>
                <div className="text-sm font-medium">{batteryLevel}%</div>
                <div className="text-xs text-muted-foreground">Battery</div>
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
              <Database className="h-4 w-4 text-blue-600" />
              <div>
                <div className="text-sm font-medium">{cacheStatus.entries}</div>
                <div className="text-xs text-muted-foreground">Cache Entries</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Tabs */}
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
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
                  checked={config.enableOfflineMode}
                  onCheckedChange={(checked) => handleConfigUpdate({ enableOfflineMode: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Gesture Controls</div>
                  <div className="text-xs text-muted-foreground">
                    Enable swipe and touch gestures
                  </div>
                </div>
                <Switch
                  checked={config.enableGestureControls}
                  onCheckedChange={(checked) => handleConfigUpdate({ enableGestureControls: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Chart Animation</div>
                  <div className="text-xs text-muted-foreground">
                    Enable smooth chart animations
                  </div>
                </div>
                <Switch
                  checked={config.chartAnimation}
                  onCheckedChange={(checked) => handleConfigUpdate({ chartAnimation: checked })}
                />
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Data Refresh Interval</div>
                <div className="text-xs text-muted-foreground">
                  How often to refresh data (seconds)
                </div>
                <Slider
                  value={[config.dataRefreshInterval]}
                  onValueChange={([value]) => handleConfigUpdate({ dataRefreshInterval: value })}
                  min={10}
                  max={300}
                  step={10}
                  className="w-full"
                />
                <div className="text-xs text-muted-foreground text-center">
                  {config.dataRefreshInterval} seconds
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Settings */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Performance Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-sm font-medium">Cache Duration</div>
                <div className="text-xs text-muted-foreground">
                  How long to keep data in cache (minutes)
                </div>
                <Slider
                  value={[config.cacheDuration]}
                  onValueChange={([value]) => handleConfigUpdate({ cacheDuration: value })}
                  min={1}
                  max={60}
                  step={1}
                  className="w-full"
                />
                <div className="text-xs text-muted-foreground text-center">
                  {config.cacheDuration} minutes
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Max Cache Size</div>
                <div className="text-xs text-muted-foreground">
                  Maximum cache size (MB)
                </div>
                <Slider
                  value={[config.maxCacheSize]}
                  onValueChange={([value]) => handleConfigUpdate({ maxCacheSize: value })}
                  min={10}
                  max={200}
                  step={10}
                  className="w-full"
                />
                <div className="text-xs text-muted-foreground text-center">
                  {config.maxCacheSize} MB
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Compression Level</div>
                <div className="text-xs text-muted-foreground">
                  Data compression for mobile optimization
                </div>
                <Select
                  value={config.compressionLevel}
                  onValueChange={(value: 'low' | 'medium' | 'high') => 
                    handleConfigUpdate({ compressionLevel: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low (Fast)</SelectItem>
                    <SelectItem value="medium">Medium (Balanced)</SelectItem>
                    <SelectItem value="high">High (Compressed)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Background Sync</div>
                  <div className="text-xs text-muted-foreground">
                    Sync data in background
                  </div>
                </div>
                <Switch
                  checked={config.enableBackgroundSync}
                  onCheckedChange={(checked) => handleConfigUpdate({ enableBackgroundSync: checked })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Cache Management */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Cache Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Cache Size:</span>
                  <div className="font-medium">{formatBytes(cacheStatus.size)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Max Size:</span>
                  <div className="font-medium">{formatBytes(cacheStatus.maxSize)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Entries:</span>
                  <div className="font-medium">{cacheStatus.entries}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Last Cleanup:</span>
                  <div className="font-medium">
                    {cacheStatus.lastCleanup ? new Date(cacheStatus.lastCleanup).toLocaleTimeString() : 'Never'}
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleRefreshData}
                  className="flex-1"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh Data
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleClearCache}
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear Cache
                </Button>
              </div>
            </CardContent>
          </Card>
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
                    Enable push notifications
                  </div>
                </div>
                <Switch
                  checked={config.enablePushNotifications}
                  onCheckedChange={(checked) => handleConfigUpdate({ enablePushNotifications: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Haptic Feedback</div>
                  <div className="text-xs text-muted-foreground">
                    Enable vibration feedback
                  </div>
                </div>
                <Switch
                  checked={config.enableHapticFeedback}
                  onCheckedChange={(checked) => handleConfigUpdate({ enableHapticFeedback: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Settings */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Device Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Platform:</span>
                  <span className="font-medium">{deviceInfo.platform}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Language:</span>
                  <span className="font-medium">{deviceInfo.language}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Timezone:</span>
                  <span className="font-medium">{deviceInfo.timezone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Screen:</span>
                  <span className="font-medium">{deviceInfo.screenResolution}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Color Depth:</span>
                  <span className="font-medium">{deviceInfo.colorDepth} bits</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pixel Ratio:</span>
                  <span className="font-medium">{deviceInfo.pixelRatio}x</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Debug Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-xs text-muted-foreground">
                <div>User Agent: {deviceInfo.userAgent}</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
