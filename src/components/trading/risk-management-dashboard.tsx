"use client"

import React, { useState, useMemo } from 'react';

import { 
  Shield, 
  AlertTriangle, 
  Target, 
  TrendingDown,
  Settings,
  CheckCircle,
  XCircle,
  Zap
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';


import type { Trade, AccountStatus } from '@/types';

interface RiskManagementDashboardProps {
  trades: Trade[];
  accountStatus: AccountStatus;
  onUpdateRiskSettings: (settings: Record<string, unknown>) => void;
}

interface RiskSettings {
  maxDailyDrawdown: number;
  maxRiskPerTrade: number;
  maxOpenTrades: number;
  maxTotalExposure: number;
  emergencyStopLoss: boolean;
  trailingStopEnabled: boolean;
  autoCloseOnDrawdown: boolean;
  drawdownThreshold: number;
}

export const RiskManagementDashboard: React.FC<RiskManagementDashboardProps> = ({
  trades,
  accountStatus,
  onUpdateRiskSettings
}) => {
  const [riskSettings, setRiskSettings] = useState<RiskSettings>({
    maxDailyDrawdown: 5,
    maxRiskPerTrade: 2,
    maxOpenTrades: 5,
    maxTotalExposure: 10,
    emergencyStopLoss: true,
    trailingStopEnabled: true,
    autoCloseOnDrawdown: true,
    drawdownThreshold: 3
  });

  const [isEditing, setIsEditing] = useState(false);
  const [riskAlerts] = useState<any[]>([]);

  const riskMetrics = useMemo(() => {
    const openTrades = trades.filter(trade => trade.status === 'Open');
    const totalPnL = openTrades.reduce((sum, trade) => sum + trade.pnl, 0);
    const totalExposure = openTrades.reduce((sum, trade) => sum + (trade.lotSize * trade.entryPrice * 100000), 0);
    
    // Calculate daily drawdown
    const dailyDrawdown = Math.abs(Math.min(0, totalPnL));
    const drawdownPercentage = (dailyDrawdown / accountStatus.balance) * 100;
    
    // Calculate risk per trade
    const maxRiskPerTrade = Math.max(...openTrades.map(trade => 
      (Math.abs(trade.entryPrice - trade.stopLoss) * trade.lotSize * 100000) / accountStatus.balance * 100
    ));
    
    // Calculate total exposure percentage
    const exposurePercentage = (totalExposure / accountStatus.balance) * 100;
    
    return {
      totalPnL,
      totalExposure,
      dailyDrawdown,
      drawdownPercentage,
      maxRiskPerTrade: maxRiskPerTrade || 0,
      exposurePercentage,
      openTradesCount: openTrades.length
    };
  }, [trades, accountStatus.balance]);


  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-500';
      case 'warning': return 'text-yellow-500';
      default: return 'text-green-500';
    }
  };


  const handleSettingChange = (key: keyof RiskSettings, value: string | number | boolean) => {
    setRiskSettings(prev => ({ ...prev, [key]: value }));
  };

  const getRiskLevel = (current: number, max: number) => {
    const percentage = (current / max) * 100;
    if (percentage >= 90) return 'critical';
    if (percentage >= 70) return 'high';
    if (percentage >= 50) return 'medium';
    return 'low';
  };


  const saveSettings = () => {
    onUpdateRiskSettings(riskSettings as unknown as Record<string, unknown>);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Risk Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Risk Management Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className={`text-2xl font-bold ${getRiskColor(getRiskLevel(riskMetrics.drawdownPercentage, riskSettings.maxDailyDrawdown))}`}>
                {riskMetrics.drawdownPercentage.toFixed(2)}%
              </div>
              <div className="text-sm text-muted-foreground">Daily Drawdown</div>
              <Progress 
                value={(riskMetrics.drawdownPercentage / riskSettings.maxDailyDrawdown) * 100} 
                className="mt-2 h-2"
              />
            </div>
            
            <div className="text-center">
              <div className={`text-2xl font-bold ${getRiskColor(getRiskLevel(riskMetrics.maxRiskPerTrade, riskSettings.maxRiskPerTrade))}`}>
                {riskMetrics.maxRiskPerTrade.toFixed(2)}%
              </div>
              <div className="text-sm text-muted-foreground">Max Trade Risk</div>
              <Progress 
                value={(riskMetrics.maxRiskPerTrade / riskSettings.maxRiskPerTrade) * 100} 
                className="mt-2 h-2"
              />
            </div>
            
            <div className="text-center">
              <div className={`text-2xl font-bold ${getRiskColor(getRiskLevel(riskMetrics.openTradesCount, riskSettings.maxOpenTrades))}`}>
                {riskMetrics.openTradesCount}
              </div>
              <div className="text-sm text-muted-foreground">Open Trades</div>
              <Progress 
                value={(riskMetrics.openTradesCount / riskSettings.maxOpenTrades) * 100} 
                className="mt-2 h-2"
              />
            </div>
            
            <div className="text-center">
              <div className={`text-2xl font-bold ${getRiskColor(getRiskLevel(riskMetrics.exposurePercentage, riskSettings.maxTotalExposure))}`}>
                {riskMetrics.exposurePercentage.toFixed(2)}%
              </div>
              <div className="text-sm text-muted-foreground">Total Exposure</div>
              <Progress 
                value={(riskMetrics.exposurePercentage / riskSettings.maxTotalExposure) * 100} 
                className="mt-2 h-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Alerts */}
      {riskAlerts.length > 0 && (
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Risk Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {riskAlerts.map((alert, index) => (
                <div key={index} className={`p-3 rounded-lg border-l-4 ${
                  alert.type === 'critical' ? 'bg-red-50 border-red-500 dark:bg-red-950' :
                  'bg-yellow-50 border-yellow-500 dark:bg-yellow-950'
                }`}>
                  <div className="flex items-start gap-2">
                    <div className={`${
                      alert.type === 'critical' ? 'text-red-600' : 'text-yellow-600'
                    }`}>
                      {alert.icon}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{alert.message}</div>
                      <div className="text-xs text-muted-foreground mt-1">{alert.action}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Risk Settings
            </CardTitle>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button size="sm" onClick={saveSettings}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                  <Settings className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="maxDailyDrawdown">Max Daily Drawdown (%)</Label>
                <Input
                  id="maxDailyDrawdown"
                  type="number"
                  step="0.1"
                  value={riskSettings.maxDailyDrawdown}
                  onChange={(e) => handleSettingChange('maxDailyDrawdown', parseFloat(e.target.value))}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxRiskPerTrade">Max Risk Per Trade (%)</Label>
                <Input
                  id="maxRiskPerTrade"
                  type="number"
                  step="0.1"
                  value={riskSettings.maxRiskPerTrade}
                  onChange={(e) => handleSettingChange('maxRiskPerTrade', parseFloat(e.target.value))}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxOpenTrades">Max Open Trades</Label>
                <Input
                  id="maxOpenTrades"
                  type="number"
                  value={riskSettings.maxOpenTrades}
                  onChange={(e) => handleSettingChange('maxOpenTrades', parseInt(e.target.value))}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxTotalExposure">Max Total Exposure (%)</Label>
                <Input
                  id="maxTotalExposure"
                  type="number"
                  step="0.1"
                  value={riskSettings.maxTotalExposure}
                  onChange={(e) => handleSettingChange('maxTotalExposure', parseFloat(e.target.value))}
                  disabled={!isEditing}
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="emergencyStopLoss">Emergency Stop Loss</Label>
                <Switch
                  id="emergencyStopLoss"
                  checked={riskSettings.emergencyStopLoss}
                  onCheckedChange={(checked) => handleSettingChange('emergencyStopLoss', checked)}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="trailingStopEnabled">Trailing Stop Enabled</Label>
                <Switch
                  id="trailingStopEnabled"
                  checked={riskSettings.trailingStopEnabled}
                  onCheckedChange={(checked) => handleSettingChange('trailingStopEnabled', checked)}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="autoCloseOnDrawdown">Auto Close on Drawdown</Label>
                <Switch
                  id="autoCloseOnDrawdown"
                  checked={riskSettings.autoCloseOnDrawdown}
                  onCheckedChange={(checked) => handleSettingChange('autoCloseOnDrawdown', checked)}
                  disabled={!isEditing}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="drawdownThreshold">Drawdown Threshold (%)</Label>
                <Input
                  id="drawdownThreshold"
                  type="number"
                  step="0.1"
                  value={riskSettings.drawdownThreshold}
                  onChange={(e) => handleSettingChange('drawdownThreshold', parseFloat(e.target.value))}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Actions */}
      <Card className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <Zap className="h-5 w-5" />
            Emergency Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="destructive"
              onClick={() => {
                if (confirm('This will close ALL open positions immediately. Are you sure?')) {
                  // Implement emergency close all
                }
              }}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Close All Positions
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => {
                if (confirm('Set all stop losses to breakeven?')) {
                  // Implement breakeven all
                }
              }}
            >
              <Target className="h-4 w-4 mr-2" />
              Breakeven All
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => {
                if (confirm('Reduce all position sizes by 50%?')) {
                  // Implement reduce positions
                }
              }}
            >
              <TrendingDown className="h-4 w-4 mr-2" />
              Reduce Positions
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
