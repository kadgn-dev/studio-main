"use client"

import React, { useState, useEffect } from 'react';

import { 
  Download, 
  Smartphone, 
  Monitor, 
  X, 
  CheckCircle, 
  ArrowRight,
  Shield,
  Zap,
  Wifi,
  WifiOff,
  Bell,
  Settings,
  Info
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';
import { pwaService } from '@/services/pwa-service';

import type { PWAInstallationStatus, PWACapabilities } from '@/services/pwa-service';

interface PWAInstallPromptProps {
  className?: string;
  onInstall?: () => void;
  onDismiss?: () => void;
}

export const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({
  className,
  onInstall,
  onDismiss
}) => {
  const { isMobile, isTablet } = useMobileResponsive();
  
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installStatus, setInstallStatus] = useState<PWAInstallationStatus | null>(null);
  const [capabilities, setCapabilities] = useState<PWACapabilities | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check if already installed
    const status = pwaService.getInstallationStatus();
    setInstallStatus(status);
    
    // Check capabilities
    const caps = pwaService.getCapabilities();
    setCapabilities(caps);
    
    // Check if prompt was previously dismissed
    const dismissedPrompt = localStorage.getItem('pwa-install-dismissed');
    if (dismissedPrompt) {
      setDismissed(true);
    }
    
    // Show prompt if installable and not dismissed
    if (pwaService.isInstallable() && !status?.isInstalled && !dismissed) {
      setShowPrompt(true);
    }
    
    // Listen for install events
    const unsubscribeInstalled = pwaService.subscribe('app_installed', () => {
      setShowPrompt(false);
      onInstall?.();
    });
    
    const unsubscribePrompt = pwaService.subscribe('install_prompt_available', () => {
      if (!status?.isInstalled && !dismissed) {
        setShowPrompt(true);
      }
    });
    
    return () => {
      unsubscribeInstalled();
      unsubscribePrompt();
    };
  }, [onInstall, dismissed]);

  const handleInstall = async () => {
    try {
      setIsInstalling(true);
      const success = await pwaService.showInstallPrompt();
      
      if (success) {
        setShowPrompt(false);
        onInstall?.();
      }
    } catch (error) {
      console.error('Failed to install PWA:', error);
    } finally {
      setIsInstalling(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setDismissed(true);
    localStorage.setItem('pwa-install-dismissed', 'true');
    onDismiss?.();
  };

  const handleLearnMore = () => {
    // Open PWA info modal or navigate to help page
    console.log('Learn more about PWA features');
  };

  const getDeviceIcon = () => {
    if (isMobile) return <Smartphone className="h-6 w-6" />;
    if (isTablet) return <Monitor className="h-6 w-6" />;
    return <Monitor className="h-6 w-6" />;
  };

  const getPlatformInstructions = () => {
    if (!installStatus) return null;
    
    switch (installStatus.platform) {
      case 'ios':
        return (
          <div className="text-sm text-muted-foreground">
            <p className="mb-2">To install on iOS:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Tap the Share button in Safari</li>
              <li>Scroll down and tap &quot;Add to Home Screen&quot;</li>
              <li>Tap &quot;Add&quot; to confirm</li>
            </ol>
          </div>
        );
      case 'android':
        return (
          <div className="text-sm text-muted-foreground">
            <p className="mb-2">To install on Android:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Tap the menu button (⋮) in Chrome</li>
              <li>Select &quot;Add to Home screen&quot;</li>
              <li>Tap &quot;Add&quot; to confirm</li>
            </ol>
          </div>
        );
      default:
        return (
          <div className="text-sm text-muted-foreground">
            <p>Click the install button below to add this app to your device.</p>
          </div>
        );
    }
  };

  if (!showPrompt || installStatus?.isInstalled) {
    return null;
  }

  return (
    <div className={`fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 ${className}`}>
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getDeviceIcon()}
              <CardTitle className="text-lg">Install NeuraCore Analytics</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Download className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Get the Full Experience</h3>
            <p className="text-muted-foreground">
              Install our app for faster access, offline capabilities, and native mobile features.
            </p>
          </div>

          {/* Features List */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm">PWA Features:</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center space-x-2">
                <Wifi className="h-4 w-4 text-green-600" />
                <span>Offline Access</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-yellow-600" />
                <span>Fast Loading</span>
              </div>
              <div className="flex items-center space-x-2">
                <Bell className="h-4 w-4 text-blue-600" />
                <span>Push Notifications</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-purple-600" />
                <span>Secure & Private</span>
              </div>
            </div>
          </div>

          {/* Platform-specific Instructions */}
          {getPlatformInstructions()}

          {/* Capabilities Status */}
          {capabilities && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Available Features:</h4>
              <div className="flex flex-wrap gap-2">
                {capabilities.offline && (
                  <Badge variant="secondary" className="text-xs">
                    <WifiOff className="h-3 w-3 mr-1" />
                    Offline
                  </Badge>
                )}
                {capabilities.pushNotifications && (
                  <Badge variant="secondary" className="text-xs">
                    <Bell className="h-3 w-3 mr-1" />
                    Notifications
                  </Badge>
                )}
                {capabilities.backgroundSync && (
                  <Badge variant="secondary" className="text-xs">
                    <Settings className="h-3 w-3 mr-1" />
                    Background Sync
                  </Badge>
                )}
                {capabilities.shareTarget && (
                  <Badge variant="secondary" className="text-xs">
                    <ArrowRight className="h-3 w-3 mr-1" />
                    Share
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-2 pt-4">
            <Button
              onClick={handleInstall}
              disabled={isInstalling}
              className="flex-1"
            >
              {isInstalling ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Installing...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Install App
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleLearnMore}
              className="px-3"
            >
              <Info className="h-4 w-4" />
            </Button>
          </div>

          {/* Dismiss Option */}
          <div className="text-center">
            <button
              onClick={handleDismiss}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Not now
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// PWA Status Indicator Component
export const PWAStatusIndicator: React.FC<{ className?: string }> = ({ className }) => {
  const [status, setStatus] = useState<PWAInstallationStatus | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const status = pwaService.getInstallationStatus();
    setStatus(status);
    
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!status) return null;

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {status.isInstalled && (
        <Badge variant="secondary" className="text-xs">
          <CheckCircle className="h-3 w-3 mr-1" />
          PWA Installed
        </Badge>
      )}
      
      {!isOnline && (
        <Badge variant="destructive" className="text-xs">
          <WifiOff className="h-3 w-3 mr-1" />
          Offline
        </Badge>
      )}
      
      {isOnline && (
        <Badge variant="secondary" className="text-xs">
          <Wifi className="h-3 w-3 mr-1" />
          Online
        </Badge>
      )}
    </div>
  );
};

// PWA Update Notification Component
export const PWAUpdateNotification: React.FC<{ className?: string }> = ({ className }) => {
  const [showUpdate, setShowUpdate] = useState(false);

  useEffect(() => {
    const unsubscribe = pwaService.subscribe('update_available', () => {
      setShowUpdate(true);
    });
    
    return unsubscribe;
  }, []);

  const handleUpdate = async () => {
    try {
      await pwaService.updateApp();
      setShowUpdate(false);
    } catch (error) {
      console.error('Failed to update app:', error);
    }
  };

  if (!showUpdate) return null;

  return (
    <div className={`fixed top-4 right-4 z-40 ${className}`}>
      <Card className="w-80">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Download className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-sm">Update Available</h4>
                <p className="text-xs text-muted-foreground">
                  A new version is ready to install
                </p>
              </div>
            </div>
            <div className="flex space-x-1">
              <Button
                size="sm"
                onClick={handleUpdate}
                className="h-8 px-3"
              >
                Update
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUpdate(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
