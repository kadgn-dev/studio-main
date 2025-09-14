"use client"

import React, { useState, useEffect } from 'react';

import { 
  Bell, 
  AlertTriangle,
  CheckCircle,
  Info,
  RefreshCw
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppState } from '@/hooks/use-app-state';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';

interface MobileNotificationCenterProps {
  className?: string;
}

export const MobileNotificationCenter: React.FC<MobileNotificationCenterProps> = ({ className }) => {
  const { state } = useAppState();
  const { } = useMobileResponsive();

  const { logEvents } = state;
  const [activeFilter, setActiveFilter] = useState<'all' | 'system' | 'trade' | 'risk'>('all');
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    setLastRefresh(new Date());
  }, [logEvents]);

  const handleRefresh = () => {
    setLastRefresh(new Date());
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'System':
        return <Info className="h-4 w-4 text-blue-600" />;
      case 'Trade':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'Risk':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default:
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'System':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Trade':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Risk':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const filteredEvents = logEvents.filter(event => {
    if (activeFilter === 'all') return true;
    return event.type.toLowerCase() === activeFilter;
  });

  const unreadCount = logEvents.filter(event => !event.read).length;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Mobile Header */}
      <div className="flex items-center justify-between p-4 bg-background border-b">
        <div className="flex items-center space-x-2">
          <Bell className="h-6 w-6 text-blue-600" />
          <h1 className="text-lg font-bold">Notifications</h1>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {unreadCount}
            </Badge>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleRefresh}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="px-4 py-2 bg-muted/50 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </span>
          <span className="text-muted-foreground">
            {filteredEvents.length} notifications
          </span>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="px-4">
        <div className="flex space-x-2 overflow-x-auto">
          <Button
            variant={activeFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveFilter('all')}
            className="whitespace-nowrap"
          >
            All
          </Button>
          <Button
            variant={activeFilter === 'system' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveFilter('system')}
            className="whitespace-nowrap"
          >
            System
          </Button>
          <Button
            variant={activeFilter === 'trade' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveFilter('trade')}
            className="whitespace-nowrap"
          >
            Trade
          </Button>
          <Button
            variant={activeFilter === 'risk' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveFilter('risk')}
            className="whitespace-nowrap"
          >
            Risk
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="px-4">
        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {filteredEvents.length === 0 ? (
              <Card className="p-6 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No notifications</h3>
                <p className="text-muted-foreground">
                  {activeFilter === 'all' 
                    ? 'You\'re all caught up!' 
                    : `No ${activeFilter} notifications found.`
                  }
                </p>
              </Card>
            ) : (
              filteredEvents.map((event) => (
                <Card key={event.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        {getNotificationIcon(event.type)}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <Badge className={getNotificationColor(event.type)}>
                              {event.type}
                            </Badge>
                            {!event.read && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            )}
                          </div>
                          <h4 className="font-medium text-sm mb-1">
                            {event.type} Notification
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {event.message}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                      <div className="flex items-center space-x-2">
                        {event.read ? (
                          <span className="text-green-600">Read</span>
                        ) : (
                          <span className="text-blue-600">Unread</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Quick Actions */}
      <div className="px-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-sm">Quick Actions</h3>
              <p className="text-xs text-muted-foreground">
                Mark all as read or clear notifications
              </p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                Mark All Read
              </Button>
              <Button variant="outline" size="sm">
                Clear All
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Summary Stats */}
      <div className="px-4">
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <div className="text-xl font-bold text-blue-600">
              {logEvents.filter(e => e.type === 'System').length}
            </div>
            <p className="text-xs text-muted-foreground">System</p>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-xl font-bold text-green-600">
              {logEvents.filter(e => e.type === 'Trade').length}
            </div>
            <p className="text-xs text-muted-foreground">Trade</p>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-xl font-bold text-orange-600">
              {logEvents.filter(e => e.type === 'Risk').length}
            </div>
            <p className="text-xs text-muted-foreground">Risk</p>
          </Card>
        </div>
      </div>
    </div>
  );
};