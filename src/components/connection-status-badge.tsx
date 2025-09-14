"use client"

import React from 'react';

import { WifiOff, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { useConnectionStatus } from '@/hooks/use-connection-status';
import '@/styles/connection-animations.css';

interface ConnectionStatusBadgeProps {
  showIcon?: boolean;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export const ConnectionStatusBadge: React.FC<ConnectionStatusBadgeProps> = ({
  showIcon = true,
  showText = true,
  size = 'md',
  className = '',
  onClick
}) => {
  const { 
    isConnected, 
    isConnecting, 
    isDisconnected, 
    connectionStatus,
    retryInfo
  } = useConnectionStatus();

  const getConnectionIcon = () => {
    if (isConnecting) {
      return <RefreshCw className="animate-spin" />;
    }
    
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="h-3 w-3" />;
      case 'connecting':
        return <RefreshCw className="animate-spin h-3 w-3" />;
      case 'disconnected':
        return <WifiOff className="h-3 w-3" />;
      default:
        return <AlertTriangle className="h-3 w-3" />;
    }
  };

  const getBadgeVariant = () => {
    if (isConnected) return 'default';
    if (isConnecting) return 'secondary';
    return 'destructive';
  };

  const getStatusText = () => {
    if (isConnecting && retryInfo.attempts > 0) {
      return `Reconnecting (${retryInfo.attempts})`;
    }
    
    switch (connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting';
      case 'disconnected':
        return 'Disconnected';
      default:
        return 'Unknown';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-xs px-2 py-1';
      case 'md':
        return 'text-sm px-3 py-1';
      case 'lg':
        return 'text-base px-4 py-2';
      default:
        return 'text-sm px-3 py-1';
    }
  };

  const getAnimationClass = () => {
    if (isConnecting) return 'connection-connecting';
    if (isConnected) return 'connection-connected';
    if (isDisconnected) return 'connection-disconnected';
    return '';
  };

  return (
    <Badge 
      variant={getBadgeVariant()}
      className={`flex items-center gap-1 ${getSizeClasses()} connection-transition connection-badge-enter ${getAnimationClass()} ${className} ${
        onClick ? 'cursor-pointer connection-badge-hover' : ''
      }`}
      onClick={onClick}
    >
      {showIcon && (
        <div className="flex items-center">
          {getConnectionIcon()}
        </div>
      )}
      {showText && (
        <span className="font-medium connection-text-change">
          {getStatusText()}
        </span>
      )}
    </Badge>
  );
};
