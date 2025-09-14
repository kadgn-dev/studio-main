"use client";

import React, { useState, useEffect } from "react";

import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Wifi, 
  WifiOff, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  DollarSign,
  BarChart3,
  Zap,
  Shield,
  Database,
  RefreshCw
} from "lucide-react";

import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { TooltipProvider } from "./ui/tooltip";


export interface MT5HealthStatus {
  connected: boolean;
  health_score: number;
  error_rate: number;
  latency_ms: number;
  uptime_seconds: number;
  auto_reconnect_enabled: boolean;
  last_connection_time?: string;
  last_disconnection_time?: string;
  connection_attempts: number;
  success_count: number;
  error_count: number;
}

export interface MT5AccountInfo {
  balance: number;
  equity: number;
  margin: number;
  free_margin: number;
  margin_level: number;
  currency: string;
  leverage: number;
  total_positions: number;
  total_orders: number;
}

export interface MT5PerformanceMetrics {
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number;
  average_win: number;
  average_loss: number;
  profit_factor: number;
  total_pnl: number;
  daily_pnl: number;
  max_drawdown: number;
}

export interface MT5MonitoringData {
  health: MT5HealthStatus;
  account: MT5AccountInfo;
  performance: MT5PerformanceMetrics;
  last_tick?: {
    symbol: string;
    bid: number;
    ask: number;
    time: string;
  };
  active_symbols: string[];
}

interface MT5MonitoringWidgetProps {
  data: MT5MonitoringData;
  onRefresh?: () => void;
  onReconnect?: () => void;
  isLoading?: boolean;
}

const StatusIndicator = ({ status, label }: { status: boolean; label: string }) => (
  <div className="flex items-center gap-2">
    {status ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <WifiOff className="h-4 w-4 text-red-500" />
    )}
    <span className="text-sm font-medium">{label}</span>
    <Badge variant={status ? "default" : "destructive"}>
      {status ? "Connected" : "Disconnected"}
    </Badge>
  </div>
);

const MetricCard = ({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  trend, 
  color = "text-foreground" 
}: {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ElementType;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
}) => (
  <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
    <div className="flex items-center gap-3">
      <Icon className={`h-5 w-5 ${color}`} />
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-lg font-bold">
          {typeof value === 'number' ? value.toLocaleString() : value}
          {unit && <span className="text-sm text-muted-foreground ml-1">{unit}</span>}
        </p>
      </div>
    </div>
    {trend && (
      <div className="flex items-center gap-1">
        {trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
        {trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
        {trend === 'neutral' && <BarChart3 className="h-4 w-4 text-muted-foreground" />}
      </div>
    )}
  </div>
);

const HealthMetric = ({ 
    label, 
    value, 
    maxValue, 
    showProgress = true 
  }: {
    label: string;
    value: number;
    maxValue: number;
    showProgress?: boolean;
  }) => {
  const percentage = (value / maxValue) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{value}/{maxValue}</span>
      </div>
      {showProgress && (
        <Progress value={percentage} className="h-2" />
      )}
    </div>
  );
};

export default function MT5MonitoringWidget({ 
  data, 
  onRefresh, 
  onReconnect, 
  isLoading = false 
}: MT5MonitoringWidgetProps) {
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    setLastUpdate(new Date());
  }, [data]);

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getHealthStatus = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Poor";
  };

  return (
    <TooltipProvider>
      <Card className="w-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            MT5 Real-Time Monitoring
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            {!data.health.connected && onReconnect && (
              <Button
                variant="outline"
                size="sm"
                onClick={onReconnect}
                className="text-orange-600 border-orange-600 hover:bg-orange-50"
              >
                <Wifi className="h-4 w-4" />
                Reconnect
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Connection Status */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Connection Status</h3>
              <div className="text-xs text-muted-foreground">
                Last update: {lastUpdate.toLocaleTimeString()}
              </div>
            </div>
            
            <StatusIndicator 
              status={data.health.connected} 
              label="MT5 Terminal" 
            />
            
            {data.health.connected && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard
                  title="Health Score"
                  value={data.health.health_score}
                  unit="%"
                  icon={Activity}
                  color={getHealthColor(data.health.health_score)}
                />
                <MetricCard
                  title="Latency"
                  value={data.health.latency_ms}
                  unit="ms"
                  icon={Zap}
                  color="text-blue-500"
                />
                <MetricCard
                  title="Uptime"
                  value={formatUptime(data.health.uptime_seconds)}
                  icon={Clock}
                  color="text-green-500"
                />
                <MetricCard
                  title="Error Rate"
                  value={(data.health.error_rate * 100).toFixed(2)}
                  unit="%"
                  icon={AlertTriangle}
                  color="text-red-500"
                />
              </div>
            )}
            
            {!data.health.connected && (
              <div className="text-center py-8">
                <WifiOff className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">MT5 Terminal Offline</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Unable to connect to MT5 terminal. Account data and performance metrics are unavailable.
                </p>
                <div className="text-xs text-muted-foreground">
                  <p>Connection attempts: {data.health.connection_attempts}</p>
                  <p>Last error: {data.health.error_count > 0 ? 'Connection failed' : 'No recent errors'}</p>
                </div>
              </div>
            )}
          </div>

          {/* Account Information */}
          {data.health.connected && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Account Information</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <MetricCard
                  title="Balance"
                  value={data.account.balance}
                  unit={data.account.currency}
                  icon={DollarSign}
                  trend="up"
                />
                <MetricCard
                  title="Equity"
                  value={data.account.equity}
                  unit={data.account.currency}
                  icon={TrendingUp}
                  trend={data.account.equity > data.account.balance ? "up" : "down"}
                />
                <MetricCard
                  title="Margin Level"
                  value={data.account.margin_level}
                  unit="%"
                  icon={Shield}
                  color="text-orange-500"
                />
                <MetricCard
                  title="Free Margin"
                  value={data.account.free_margin}
                  unit={data.account.currency}
                  icon={BarChart3}
                  color="text-green-500"
                />
                <MetricCard
                  title="Leverage"
                  value={`1:${data.account.leverage}`}
                  icon={Activity}
                  color="text-blue-500"
                />
                <MetricCard
                  title="Positions"
                  value={data.account.total_positions}
                  icon={Database}
                  color="text-purple-500"
                />
              </div>
            </div>
          )}

          {/* Performance Metrics */}
          {data.health.connected && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Trading Performance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard
                  title="Total P&L"
                  value={data.performance.total_pnl}
                  unit={data.account.currency}
                  icon={DollarSign}
                  trend={data.performance.total_pnl > 0 ? "up" : "down"}
                />
                <MetricCard
                  title="Daily P&L"
                  value={data.performance.daily_pnl}
                  unit={data.account.currency}
                  icon={TrendingUp}
                  trend={data.performance.daily_pnl > 0 ? "up" : "down"}
                />
                <MetricCard
                  title="Win Rate"
                  value={(data.performance.win_rate * 100).toFixed(1)}
                  unit="%"
                  icon={BarChart3}
                  color="text-green-500"
                />
                <MetricCard
                  title="Profit Factor"
                  value={data.performance.profit_factor.toFixed(2)}
                  icon={Activity}
                  color="text-blue-500"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <HealthMetric
                  label="Total Trades"
                  value={data.performance.total_trades}
                  maxValue={Math.max(data.performance.total_trades, 100)}
                />
                <HealthMetric
                  label="Winning Trades"
                  value={data.performance.winning_trades}
                  maxValue={data.performance.total_trades || 1}
                />
                <HealthMetric
                  label="Losing Trades"
                  value={data.performance.losing_trades}
                  maxValue={data.performance.total_trades || 1}
                />
              </div>
            </div>
          )}

          {/* Last Tick Data */}
          {data.last_tick && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Latest Market Data</h3>
              <div className="grid grid-cols-3 gap-4">
                <MetricCard
                  title="Symbol"
                  value={data.last_tick.symbol}
                  icon={BarChart3}
                  color="text-purple-500"
                />
                <MetricCard
                  title="Bid"
                  value={data.last_tick.bid}
                  icon={TrendingDown}
                  color="text-red-500"
                />
                <MetricCard
                  title="Ask"
                  value={data.last_tick.ask}
                  icon={TrendingUp}
                  color="text-green-500"
                />
              </div>
            </div>
          )}

          {/* Connection Statistics */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Connection Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                title="Connection Attempts"
                value={data.health.connection_attempts}
                icon={Wifi}
                color="text-blue-500"
              />
              <MetricCard
                title="Successful Operations"
                value={data.health.success_count}
                icon={CheckCircle}
                color="text-green-500"
              />
              <MetricCard
                title="Failed Operations"
                value={data.health.error_count}
                icon={AlertTriangle}
                color="text-red-500"
              />
              <MetricCard
                title="Auto Reconnect"
                value={data.health.auto_reconnect_enabled ? "Enabled" : "Disabled"}
                icon={RefreshCw}
                color="text-orange-500"
              />
            </div>
          </div>

          {/* Health Status Summary */}
          <div className="p-4 rounded-lg border bg-muted/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className={`h-5 w-5 ${getHealthColor(data.health.health_score)}`} />
                <span className="font-semibold">Overall Health Status</span>
              </div>
              <Badge variant={data.health.health_score >= 80 ? "default" : "destructive"}>
                {getHealthStatus(data.health.health_score)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Health Score: {data.health.health_score}/100 | 
              Error Rate: {(data.health.error_rate * 100).toFixed(2)}% | 
              Latency: {data.health.latency_ms}ms
            </p>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
