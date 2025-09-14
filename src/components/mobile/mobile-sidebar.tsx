"use client"

import React, { useState, useEffect } from 'react';

import { 
  Menu, 
  X, 
  Home, 
  Hand, 
  History, 
  Power, 
  Settings, 
  User, 
  Shield,
  Zap,
  Bell,
  Brain,
  BarChart3,
  Activity,
  Target,
  TrendingUp,
  TestTube,
  Cpu,
  Lock,
  Users,
  FileText,
  Smartphone
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/context/auth-context';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';
import { notificationService } from '@/services/notification-service';

interface MobileSidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onEmergencyStop: () => void;
  className?: string;
}

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline';
  requiresAuth?: boolean;
  requiresRole?: string;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  activeView,
  onViewChange,
  onEmergencyStop,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const { shouldShowMobileMenu } = useMobileResponsive();
  const { user, hasRole } = useAuth();

  // Get unread notification count
  useEffect(() => {
    const unsubscribe = (notificationService as any).subscribe((notifications: any[]) => {
      const unread = notifications.filter(n => !n.read).length;
      setUnreadNotifications(unread);
    });
    return () => unsubscribe();
  }, []);

  const sidebarItems: SidebarItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: Home
    },
    {
      id: 'trading',
      label: 'Trading',
      icon: Hand
    },
    {
      id: 'performance',
      label: 'Performance',
      icon: TrendingUp
    },
    {
      id: 'strategies',
      label: 'Strategies',
      icon: Target
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: Brain
    },
    {
      id: 'backtesting',
      label: 'Backtesting',
      icon: TestTube
    },
    {
      id: 'model-management',
      label: 'Model Management',
      icon: Cpu
    },
    {
      id: 'stress-testing',
      label: 'Stress Testing',
      icon: Shield
    },
    {
      id: 'health',
      label: 'System Health',
      icon: Activity
    },
    {
      id: 'security',
      label: 'Security',
      icon: Lock
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings
    },
    {
      id: 'history',
      label: 'History',
      icon: History
    },
    {
      id: 'collaboration',
      label: 'Collaboration',
      icon: Users
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      requiresAuth: true
    },
    {
      id: 'audit',
      label: 'Audit Log',
      icon: FileText,
      requiresAuth: true,
      requiresRole: 'admin'
    },
    {
      id: 'mobile-ai',
      label: 'Mobile AI',
      icon: Smartphone
    },
    {
      id: 'mobile-analytics',
      label: 'Mobile Analytics',
      icon: BarChart3
    },
    {
      id: 'mobile-notifications',
      label: 'Mobile Notifications',
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications.toString() : undefined
    }
  ];

  const handleItemClick = (itemId: string) => {
    onViewChange(itemId);
    setIsOpen(false);
  };

  const getItemIcon = (item: SidebarItem) => {
    const IconComponent = item.icon;
    return <IconComponent className="h-5 w-5" />;
  };

  const renderSidebarItem = (item: SidebarItem) => {
    // Check authentication requirements
    if (item.requiresAuth && !user) return null;
    if (item.requiresRole && !hasRole(item.requiresRole)) return null;

    const isActive = activeView === item.id;
    const hasBadge = item.badge || (item.id === 'history' && unreadNotifications > 0);

    return (
      <Button
        key={item.id}
        variant={isActive ? 'secondary' : 'ghost'}
        className={`w-full justify-start h-12 px-3 ${
          isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
        }`}
        onClick={() => handleItemClick(item.id)}
      >
        <div className="flex items-center gap-3 w-full">
          {getItemIcon(item)}
          <span className="font-medium">{item.label}</span>
          {hasBadge && (
            <Badge 
              variant={item.badgeVariant || 'secondary'} 
              className="ml-auto text-xs"
            >
              {item.badge || unreadNotifications}
            </Badge>
          )}
        </div>
      </Button>
    );
  };

  if (!shouldShowMobileMenu()) {
    return null;
  }

  return (
    <div className={className}>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="fixed top-4 left-4 z-50 md:hidden"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        
        <SheetContent side="left" className="w-80 p-0">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-semibold text-lg">NeuraTradic</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* User Info */}
            {user && (
              <div className="p-4 border-b bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{user.username}</p>
                    <p className="text-xs text-muted-foreground">{user.role}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Items */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-1">
                {sidebarItems.map(renderSidebarItem)}
              </div>
            </ScrollArea>

            {/* Emergency Stop */}
            <div className="p-4 border-t">
              <Button
                variant="destructive"
                className="w-full"
                onClick={() => {
                  onEmergencyStop();
                  setIsOpen(false);
                }}
              >
                <Power className="h-4 w-4 mr-2" />
                Emergency Stop
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};
