
"use client";

import React from 'react';

import { Wifi, Bot, Database } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useBotWebSocket } from "@/hooks/use-bot-websocket";
import { useConnectionStatus } from "@/hooks/use-connection-status";

import { ConnectionStatusBadge } from "./connection-status-badge";
import { NotificationBell } from "./notifications/notification-bell";
import { ConnectionStatus } from "./system-health-widget";
import ThemeSwitcher from "./theme-switcher";

import type { ConnectionStatusProps } from "./system-health-widget";

interface DashboardHeaderProps {
    onMenuClick: () => void;
    onSidebarToggle?: () => void;
    sidebarCollapsed?: boolean;
}

export function DashboardHeader({ onMenuClick, onSidebarToggle }: DashboardHeaderProps) {
  const { botStatus } = useBotWebSocket();
  const { 
    isConnected: wsConnected, 
    isConnecting: wsConnecting, 
    isDisconnected: wsDisconnected,
    retryInfo
  } = useConnectionStatus();
  
  // Get WebSocket connection status
  const getWebSocketStatus = (): 'online' | 'offline' | 'degraded' => {
    if (wsConnecting) return 'degraded';
    return wsConnected ? 'online' : 'offline';
  };

  // Get Bot Engine status from bot data
  const getBotEngineStatus = (): 'online' | 'offline' | 'degraded' => {
    if (!wsConnected || !botStatus) return 'offline';
    
    switch(botStatus.status) {
      case 'running': return 'online';
      case 'idle': return 'degraded';
      case 'stopped':
      default:
        return 'offline';
    }
  };

  // Get EA Adapter status (MT5 connection)
  const getEAAdapterStatus = (): 'online' | 'offline' | 'degraded' => {
    if (!wsConnected || !botStatus) return 'offline';
    
    // A simple check to see if the bot is running, implying MT5 is connected.
    // This can be made more sophisticated with explicit MT5 status from the backend.
    if (botStatus.bot_running) {
      return 'online';
    } else if (botStatus.status === 'idle') {
      return 'degraded';
    } else {
      return 'offline';
    }
  };

  const connectionStatuses: ConnectionStatusProps[] = [
    { 
      service: "WebSocket", 
      status: getWebSocketStatus(), 
      icon: Wifi,
      details: wsConnected ? `Connected (${botStatus?.websocket_clients || 0} clients)` : (wsConnecting ? 'Connecting...' : wsDisconnected && retryInfo?.attempts > 0 ? `Disconnected (${retryInfo.attempts} attempts)` : 'Disconnected')
    },
    { 
      service: "Bot Engine", 
      status: getBotEngineStatus(), 
      icon: Bot,
      details: botStatus ? `${botStatus.status || 'unknown'} (${botStatus.cycle_count || 0} cycles)` : 'Offline'
    },
    { 
      service: "MT5 Adapter", 
      status: getEAAdapterStatus(), 
      icon: Database,
      details: botStatus?.bot_running ? 'Trading Active' : 'Inactive'
    },
  ];

  return (
    <TooltipProvider>
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <div className="md:hidden">
              <SidebarTrigger onClick={onMenuClick} />
          </div>
          <div className="hidden md:block">
            <SidebarTrigger onClick={onSidebarToggle} />
          </div>
          <h1 className="text-xl font-semibold hidden md:block">Dashboard</h1>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Prominent Connection Status Badge */}
          <ConnectionStatusBadge 
            size="sm" 
            showIcon={true} 
            showText={true}
            className="hidden sm:flex"
          />
          
          {connectionStatuses.map(status => (
              <ConnectionStatus key={status.service} {...status} />
          ))}
          
          <NotificationBell />
          <ThemeSwitcher />
        </div>
      </header>
    </TooltipProvider>
  );
}

export default DashboardHeader;
