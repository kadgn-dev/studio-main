"use client"

import React from 'react';

import { WifiOff, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { useConnectionStatus } from '@/hooks/use-connection-status';
import '@/styles/connection-animations.css';

interface ConnectionIndicatorProps {
  showText?: boolean;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'minimal' | 'detailed' | 'badge';
  className?: string;
}

export const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({
  showText = true,
  showIcon = true,
  size = 'md',
  variant = 'minimal',
  className = ''
}) => {
  const { 
    isConnected, 
    isConnecting, 
    connectionStatus,
    statusMessage
  } = useConnectionStatus();

  const getConnectionIcon = () => {
    if (isConnecting) {
      return <RefreshCw className="animate-spin text-yellow-500" />;
    }
    
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="text-green-500" />;
      case 'connecting':
        return <RefreshCw className="animate-spin text-blue-500" />;
      case 'disconnected':
        return <WifiOff className="text-red-500" />;
      default:
        return <AlertTriangle className="text-gray-500" />;
    }
  };

  const getConnectionColor = () => {
    if (isConnecting) return 'bg-yellow-500 connection-connecting';
    
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-500 connection-connected';
      case 'connecting':
        return 'bg-blue-500 connection-connecting';
      case 'disconnected':
        return 'bg-red-500 connection-disconnected';
      default:
        return 'bg-gray-500';
    }
  };

  const getConnectionAnimationClass = () => {
    if (isConnecting) return 'connection-connecting';
    
    switch (connectionStatus) {
      case 'connected':
        return 'connection-connected';
      case 'connecting':
        return 'connection-connecting';
      case 'disconnected':
        return 'connection-disconnected';
      default:
        return '';
    }
  };

  const getStatusText = () => {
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
        return {
          dot: 'w-2 h-2',
          icon: 'h-3 w-3',
          text: 'text-xs'
        };
      case 'md':
        return {
          dot: 'w-3 h-3',
          icon: 'h-4 w-4',
          text: 'text-sm'
        };
      case 'lg':
        return {
          dot: 'w-4 h-4',
          icon: 'h-5 w-5',
          text: 'text-base'
        };
      default:
        return {
          dot: 'w-3 h-3',
          icon: 'h-4 w-4',
          text: 'text-sm'
        };
    }
  };

  const sizeClasses = getSizeClasses();

  if (variant === 'badge') {
    return (
      <Badge 
        variant={
          isConnected ? 'default' : 
          isConnecting ? 'secondary' : 
          'destructive'
        }
        className={`flex items-center gap-1 connection-transition connection-badge-enter ${getConnectionAnimationClass()} ${className}`}
      >
        {showIcon && (
          <div className="flex items-center">
            {getConnectionIcon()}
          </div>
        )}
        {showText && (
          <span className={`${sizeClasses.text} connection-text-change`}>
            {getStatusText()}
          </span>
        )}
      </Badge>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={`flex items-center gap-2 connection-status-change ${className}`}>
        {showIcon && (
          <div className="flex items-center">
            {getConnectionIcon()}
          </div>
        )}
        <div className="flex items-center gap-2">
          <div className={`${sizeClasses.dot} rounded-full connection-dot ${getConnectionColor()} ${getConnectionAnimationClass()}`} />
          {showText && (
            <div>
              <div className={`font-medium ${sizeClasses.text} connection-text-change`}>
                {getStatusText()}
              </div>
              <div className="text-xs text-muted-foreground connection-text-change">
                {statusMessage}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Minimal variant (default)
  return (
    <div className={`flex items-center gap-2 connection-status-change ${className}`}>
      <div className={`${sizeClasses.dot} rounded-full connection-dot ${getConnectionColor()} ${getConnectionAnimationClass()}`} />
      {showIcon && (
        <div className="flex items-center">
          {getConnectionIcon()}
        </div>
      )}
      {showText && (
        <span className={`${sizeClasses.text} font-medium connection-text-change`}>
          {getStatusText()}
        </span>
      )}
    </div>
  );
};
