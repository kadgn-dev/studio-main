"use client";

import React from 'react';

import { 
  RefreshCw, 
  CircleDollarSign, 
  Info, 
  BarChart2,
  DollarSign
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAccountStatus } from '@/hooks/useAccountStatus';
import { useEngineStatus } from '@/hooks/useEngineStatus';

export const AccountStatusWidget: React.FC = () => {
  const { 
    status: accountStatus, 
    isOffline: accountOffline, 
    isConnecting: accountConnecting, 
    hasError: accountError, 
    error: accountErrorMsg, 
    retryCount: accountRetryCount, 
    nextRetryIn: accountNextRetryIn, 
    forceRefresh: refreshAccount 
  } = useAccountStatus();

  const { 
    status: engineStatus, 
    isConnecting: engineConnecting, 
    forceRefresh: refreshEngine 
  } = useEngineStatus();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'online':
        return { text: "Active", color: "bg-green-500/20 text-green-400", dot: "bg-green-500" };
      case 'connecting':
        return { text: "Connecting", color: "bg-yellow-500/20 text-yellow-400", dot: "bg-yellow-500" };
      case 'offline':
        return { text: "Offline", color: "bg-red-500/20 text-red-400", dot: "bg-red-500" };
      case 'error':
        return { text: "Error", color: "bg-red-500/20 text-red-400", dot: "bg-red-500" };
      case 'running':
        return { text: "Active", color: "bg-green-500/20 text-green-400", dot: "bg-green-500" };
      case 'paused':
        return { text: "Paused", color: "bg-yellow-500/20 text-yellow-400", dot: "bg-yellow-500" };
      case 'stopped':
        return { text: "Stopped", color: "bg-red-500/20 text-red-400", dot: "bg-red-500" };
      case 'idle':
        return { text: "Idle", color: "bg-gray-500/20 text-gray-400", dot: "bg-gray-500" };
      default:
        return { text: "Unknown", color: "bg-gray-200 text-gray-500", dot: "bg-gray-400" };
    }
  };

  const currentStatus = getStatusConfig(engineStatus);

  const StatusCard = ({ 
    title, 
    value, 
    subtext, 
    details, 
    icon: Icon, 
    cardClass, 
    isLoading = false 
  }: { 
    title: string; 
    value: string | number; 
    subtext: string; 
    details: string; 
    icon: React.ElementType; 
    cardClass?: string;
    isLoading?: boolean;
  }) => (
    <Card className={cardClass}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium opacity-80">{title}</CardTitle>
        <Icon className="h-5 w-5 opacity-80" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">
          {isLoading ? '...' : value}
        </div>
        <p className="text-xs opacity-90">{subtext}</p>
        <p className="text-xs opacity-90">{details}</p>
      </CardContent>
    </Card>
  );

  if (accountOffline || accountError) {
    return (
      <Card className="w-full border-destructive/50 bg-destructive/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-destructive" />
              <CardTitle className="text-lg text-destructive">Account Status</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshAccount}
              disabled={accountConnecting}
              title="Refresh Account Status"
            >
              <RefreshCw className={`h-4 w-4 ${accountConnecting ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-center py-4">
            <div className="text-destructive font-medium mb-2">Offline</div>
            <p className="text-sm text-muted-foreground">
              Unable to fetch account data
            </p>
            {accountErrorMsg && (
              <p className="text-xs text-muted-foreground mt-2">
                {accountErrorMsg}
              </p>
            )}
            {accountRetryCount > 0 && (
              <div className="text-xs text-muted-foreground mt-2">
                Retry {accountRetryCount}/3
                {accountNextRetryIn && ` • Next retry in ${accountNextRetryIn}s`}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className={currentStatus.color}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">System Status</CardTitle>
          <div className="flex items-center gap-2">
            <div className={`h-3 w-3 rounded-full ${currentStatus.dot}`} />
            <Button
              variant="ghost"
              size="sm"
              onClick={refreshEngine}
              disabled={engineConnecting}
              title="Refresh Engine Status"
            >
              <RefreshCw className={`h-3 w-3 ${engineConnecting ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{currentStatus.text}</div>
          <p className="text-xs">Mode: Semi-Automated</p>
          <p className="text-xs">Active: 0 positions</p>
        </CardContent>
      </Card>
      
      <StatusCard 
        title="Total P&L" 
        value={formatCurrency(0)}
        subtext={`Drawdown: ${formatCurrency(245.30)}`}
        details={`Ready to withdraw: ${formatCurrency(1200)}`}
        icon={CircleDollarSign}
        cardClass="bg-primary/20 text-primary-foreground"
        isLoading={accountConnecting}
      />
      
      <StatusCard 
        title="Performance" 
        value="74.2%" 
        subtext="342 total trades"
        details="Avg R: 2.15:1"
        icon={BarChart2}
        cardClass="bg-accent/20 text-accent-foreground"
      />
      
      <StatusCard 
        title="ML Confidence" 
        value="82.4%" 
        subtext="Model: Ensemble"
        details="Today: 12 signals"
        icon={Info}
        cardClass="bg-yellow-500/20 text-yellow-400"
      />
    </div>
  );
};
