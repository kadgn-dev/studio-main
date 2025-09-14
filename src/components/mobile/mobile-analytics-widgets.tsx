"use client"

import React, { useState } from 'react';

import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  AlertTriangle,
  Wifi,
  WifiOff,
  RefreshCw,
  Maximize2,
  Minimize2,
  Heart
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMobileResponsive } from '@/hooks/use-mobile-responsive';

interface ListItem {
  label: string;
  value: string | number;
  change?: number;
  icon?: React.ElementType;
  description?: string;
  badge?: string;
  title?: string;
}

interface ProgressItem {
  label: string;
  value: number;
  max: number;
  color?: string;
  description?: string;
}

interface StatusItem {
  label: string;
  status: 'success' | 'warning' | 'error' | 'info';
  value?: string | number;
  icon?: React.ReactNode;
  name?: string;
  description?: string;
}

interface MobileAnalyticsWidgetProps {
  type: 'metric' | 'chart' | 'gauge' | 'list' | 'progress' | 'status';
  title: string;
  data: {
    value?: number;
    change?: number;
    items?: ListItem[];
    progressItems?: ProgressItem[];
    statusItems?: StatusItem[];
    [key: string]: unknown;
  };
  size?: 'small' | 'medium' | 'large';
  priority?: 'low' | 'medium' | 'high';
  refreshInterval?: number;
  onRefresh?: () => void;
  onExpand?: () => void;
  onCollapse?: () => void;
  onFavorite?: () => void;
  onShare?: () => void;
  className?: string;
}

export const MobileMetricWidget: React.FC<MobileAnalyticsWidgetProps> = ({
  title,
  data,
  size = 'medium',
  priority = 'medium',
  onExpand,
  onFavorite,
  className
}) => {
  const { } = useMobileResponsive();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
    onExpand?.();
  };

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    onFavorite?.();
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'p-2';
      case 'medium':
        return 'p-3';
      case 'large':
        return 'p-4';
      default:
        return 'p-3';
    }
  };

  const getPriorityColor = () => {
    switch (priority) {
      case 'low':
        return 'border-gray-200';
      case 'medium':
        return 'border-blue-200';
      case 'high':
        return 'border-orange-200';
      default:
        return 'border-blue-200';
    }
  };

  return (
    <Card className={`${getSizeClasses()} ${getPriorityColor()} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleFavorite}
              className="h-6 w-6 p-0"
            >
              <Heart className={`h-3 w-3 ${isFavorited ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExpand}
              className="h-6 w-6 p-0"
            >
              {isExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="text-2xl font-bold text-green-600">
            {data.value}
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              {data.trend === 'up' ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : data.trend === 'down' ? (
                <TrendingDown className="h-3 w-3 text-red-600" />
              ) : (
                <Activity className="h-3 w-3 text-gray-600" />
              )}
              <span className="text-xs text-muted-foreground">
                {data.change}
              </span>
            </div>
            <Badge className="text-xs">
              {String(data.period)}
            </Badge>
          </div>
          {isExpanded && (
            <div className="mt-2 pt-2 border-t">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Previous:</span>
                  <div className="font-medium">{String(data.previous)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Target:</span>
                  <div className="font-medium">{String(data.target)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export const MobileChartWidget: React.FC<MobileAnalyticsWidgetProps> = ({
  title,
  data,
  size = 'medium',
  onRefresh,
  onExpand,
  className
}) => {
  const { } = useMobileResponsive();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
    onExpand?.();
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    await onRefresh?.();
    setIsLoading(false);
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'p-2';
      case 'medium':
        return 'p-3';
      case 'large':
        return 'p-4';
      default:
        return 'p-3';
    }
  };

  const getChartHeight = () => {
    if (isExpanded) return 300;
    switch (size) {
      case 'small':
        return 120;
      case 'medium':
        return 180;
      case 'large':
        return 240;
      default:
        return 180;
    }
  };

  return (
    <Card className={`${getSizeClasses()} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExpand}
              className="h-6 w-6 p-0"
            >
              {isExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div style={{ height: getChartHeight() }}>
          <ChartContainer config={{}}>
            <AreaChart data={data.chartData as any[]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip content={<ChartTooltipContent />} />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#3B82F6" 
                fill="#3B82F6" 
                fillOpacity={0.2}
              />
            </AreaChart>
          </ChartContainer>
        </div>
        {isExpanded && (
          <div className="mt-2 pt-2 border-t">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-muted-foreground">Min:</span>
                <div className="font-medium">{String(data.min)}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Max:</span>
                <div className="font-medium">{String(data.max)}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Avg:</span>
                <div className="font-medium">{String(data.average)}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Trend:</span>
                <div className="font-medium">{String(data.trend)}</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const MobileGaugeWidget: React.FC<MobileAnalyticsWidgetProps> = ({
  title,
  data,
  size = 'medium',
  onRefresh,
  className
}) => {
  const { } = useMobileResponsive();
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = async () => {
    setIsLoading(true);
    await onRefresh?.();
    setIsLoading(false);
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'p-2';
      case 'medium':
        return 'p-3';
      case 'large':
        return 'p-4';
      default:
        return 'p-3';
    }
  };

  const getGaugeSize = () => {
    switch (size) {
      case 'small':
        return 80;
      case 'medium':
        return 120;
      case 'large':
        return 160;
      default:
        return 120;
    }
  };

  const getGaugeColor = (value: number, max: number) => {
    const percentage = (value / max) * 100;
    if (percentage >= 80) return 'text-red-600';
    if (percentage >= 60) return 'text-orange-600';
    if (percentage >= 40) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <Card className={`${getSizeClasses()} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="h-6 w-6 p-0"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-center">
          <div className="relative inline-block">
            <div 
              className="rounded-full border-4 border-gray-200 flex items-center justify-center"
              style={{ width: getGaugeSize(), height: getGaugeSize() }}
            >
              <div className="text-center">
                <div className={`text-2xl font-bold ${getGaugeColor(Number(data.value) || 0, Number(data.max) || 100)}`}>
                  {data.value}
                </div>
                <div className="text-xs text-muted-foreground">
                  / {String(data.max)}
                </div>
              </div>
            </div>
            <Progress 
              value={((Number(data.value) || 0) / (Number(data.max) || 1)) * 100} 
              className="absolute inset-0 rounded-full"
            />
          </div>
          <div className="mt-2">
            <div className="text-sm font-medium">{String(data.label)}</div>
            <div className="text-xs text-muted-foreground">{String(data.description)}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const MobileListWidget: React.FC<MobileAnalyticsWidgetProps> = ({
  title,
  data,
  size = 'medium',
  onRefresh,
  onExpand,
  className
}) => {
  const { } = useMobileResponsive();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
    onExpand?.();
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    await onRefresh?.();
    setIsLoading(false);
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'p-2';
      case 'medium':
        return 'p-3';
      case 'large':
        return 'p-4';
      default:
        return 'p-3';
    }
  };

  const getMaxItems = () => {
    if (isExpanded) return data.items?.length || 0;
    switch (size) {
      case 'small':
        return 3;
      case 'medium':
        return 5;
      case 'large':
        return 7;
      default:
        return 5;
    }
  };

  return (
    <Card className={`${getSizeClasses()} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExpand}
              className="h-6 w-6 p-0"
            >
              {isExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="flex-grow" style={{ maxHeight: '150px' }}>
          <div className="space-y-2">
            {(data.items as ListItem[])?.slice(0, getMaxItems()).map((item: ListItem, index: number) => {
              const Icon = item.icon as React.ElementType;
              return (
                <div key={index} className="flex items-center justify-between p-2 border rounded-lg">
                  <div className="flex items-center space-x-2">
                    {Icon && <Icon className="h-4 w-4" />}
                    <div>
                      <div className="text-sm font-medium">{item.label}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {item.badge && (
                      <Badge className="text-xs">{item.badge}</Badge>
                    )}
                    <div className="text-sm font-medium">{item.value}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export const MobileProgressWidget: React.FC<MobileAnalyticsWidgetProps> = ({
  title,
  data,
  size = 'medium',
  onRefresh,
  className
}) => {
  const { } = useMobileResponsive();
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = async () => {
    setIsLoading(true);
    await onRefresh?.();
    setIsLoading(false);
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'p-2';
      case 'medium':
        return 'p-3';
      case 'large':
        return 'p-4';
      default:
        return 'p-3';
    }
  };


  return (
    <Card className={`${getSizeClasses()} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="h-6 w-6 p-0"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {data.progressItems?.map((item: ProgressItem, index: number) => (
            <div key={index} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{item.label}</span>
                <span className="text-sm text-muted-foreground">
                  {item.value}/{item.max}
                </span>
              </div>
              <Progress 
                value={(item.value / item.max) * 100} 
                className="h-2"
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{item.description}</span>
                <span>{Math.round((item.value / item.max) * 100)}%</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export const MobileStatusWidget: React.FC<MobileAnalyticsWidgetProps> = ({
  title,
  data,
  size = 'medium',
  onRefresh,
  className
}) => {
  const { } = useMobileResponsive();
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = async () => {
    setIsLoading(true);
    await onRefresh?.();
    setIsLoading(false);
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'p-2';
      case 'medium':
        return 'p-3';
      case 'large':
        return 'p-4';
      default:
        return 'p-3';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
      case 'connected':
      case 'active':
        return 'text-green-600';
      case 'offline':
      case 'disconnected':
      case 'inactive':
        return 'text-red-600';
      case 'warning':
      case 'pending':
        return 'text-yellow-600';
      case 'error':
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
      case 'connected':
        return <Wifi className="h-4 w-4" />;
      case 'offline':
      case 'disconnected':
        return <WifiOff className="h-4 w-4" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <Card className={`${getSizeClasses()} ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="h-6 w-6 p-0"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {data.statusItems?.map((item: StatusItem, index: number) => (
            <div key={index} className="flex items-center justify-between p-2 border rounded-lg">
              <div className="flex items-center space-x-2">
                <div className={getStatusColor(item.status)}>
                  {getStatusIcon(item.status)}
                </div>
                <div>
                  <div className="text-sm font-medium">{item.label}</div>
                  <div className="text-xs text-muted-foreground">{item.description}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={`text-xs ${getStatusColor(item.status)}`}>
                  {item.status.toUpperCase()}
                </Badge>
                {item.value && (
                  <div className="text-sm font-medium">{item.value}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
