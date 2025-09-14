"use client"

import React, { useState } from 'react';

import { 
  Settings, 
  Save, 
  RefreshCw, 
  Shield, 
  Target,
  AlertTriangle,
  CheckCircle,
  Bell,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';


import type { PortfolioConfig } from '@/services/portfolio-service';

interface PortfolioSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: PortfolioConfig;
  onConfigChange: (config: Partial<PortfolioConfig>) => Promise<boolean>;
}

export function PortfolioSettings({ 
  open, 
  onOpenChange, 
  config, 
  onConfigChange 
}: PortfolioSettingsProps) {
  const [localConfig, setLocalConfig] = useState<PortfolioConfig>(config);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  React.useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const handleConfigChange = (field: keyof PortfolioConfig, value: string | number | boolean | object) => {
    setLocalConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus('idle');

    try {
      const success = await onConfigChange(localConfig);
      
      if (success) {
        setSaveStatus('success');
        setTimeout(() => {
          setSaveStatus('idle');
          onOpenChange(false);
        }, 2000);
      } else {
        setSaveStatus('error');
      }
    } catch (error) {
      console.error('Error saving configuration:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setLocalConfig(config);
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Portfolio Settings</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Position Limits */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Target className="h-4 w-4" />
              <span>Position Limits</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="maxPositions">Max Positions</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.maxPositions]}
                    onValueChange={(value) => handleConfigChange('maxPositions', value[0])}
                    max={50}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>1</span>
                    <span className="font-medium">{localConfig.maxPositions}</span>
                    <span>50</span>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="maxRiskPerPosition">Max Risk per Position (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.maxRiskPerPosition]}
                    onValueChange={(value) => handleConfigChange('maxRiskPerPosition', value[0])}
                    max={10}
                    min={0.1}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>0.1%</span>
                    <span className="font-medium">{formatNumber(localConfig.maxRiskPerPosition)}%</span>
                    <span>10%</span>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="maxTotalRisk">Max Total Risk (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.maxTotalRisk]}
                    onValueChange={(value) => handleConfigChange('maxTotalRisk', value[0])}
                    max={50}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>1%</span>
                    <span className="font-medium">{formatNumber(localConfig.maxTotalRisk)}%</span>
                    <span>50%</span>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="maxDrawdown">Max Drawdown (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.maxDrawdown]}
                    onValueChange={(value) => handleConfigChange('maxDrawdown', value[0])}
                    max={30}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>1%</span>
                    <span className="font-medium">{formatNumber(localConfig.maxDrawdown)}%</span>
                    <span>30%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Management */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Risk Management</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="minMarginLevel">Min Margin Level (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.minMarginLevel]}
                    onValueChange={(value) => handleConfigChange('minMarginLevel', value[0])}
                    max={500}
                    min={100}
                    step={10}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>100%</span>
                    <span className="font-medium">{formatNumber(localConfig.minMarginLevel)}%</span>
                    <span>500%</span>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="rebalancingThreshold">Rebalancing Threshold (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.rebalancingThreshold]}
                    onValueChange={(value) => handleConfigChange('rebalancingThreshold', value[0])}
                    max={20}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>1%</span>
                    <span className="font-medium">{formatNumber(localConfig.rebalancingThreshold)}%</span>
                    <span>20%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="autoCloseOnMarginCall">Auto Close on Margin Call</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically close positions when margin level falls below minimum
                  </p>
                </div>
                <Switch
                  id="autoCloseOnMarginCall"
                  checked={localConfig.autoCloseOnMarginCall}
                  onCheckedChange={(checked) => handleConfigChange('autoCloseOnMarginCall', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enableHedging">Enable Hedging</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow opposite positions on the same instrument
                  </p>
                </div>
                <Switch
                  id="enableHedging"
                  checked={localConfig.enableHedging}
                  onCheckedChange={(checked) => handleConfigChange('enableHedging', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enableScalping">Enable Scalping</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow high-frequency trading strategies
                  </p>
                </div>
                <Switch
                  id="enableScalping"
                  checked={localConfig.enableScalping}
                  onCheckedChange={(checked) => handleConfigChange('enableScalping', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="rebalancingEnabled">Enable Rebalancing</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically rebalance portfolio when threshold is exceeded
                  </p>
                </div>
                <Switch
                  id="rebalancingEnabled"
                  checked={localConfig.rebalancingEnabled}
                  onCheckedChange={(checked) => handleConfigChange('rebalancingEnabled', checked)}
                />
              </div>
            </div>
          </div>

          {/* Risk Management Mode */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>Risk Management Mode</span>
            </h3>
            
            <div>
              <Label htmlFor="riskManagementMode">Risk Management Mode</Label>
              <Select
                value={localConfig.riskManagementMode}
                onValueChange={(value) => handleConfigChange('riskManagementMode', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conservative">Conservative</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="aggressive">Aggressive</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-1">
                {localConfig.riskManagementMode === 'conservative' && 'Lower risk, lower returns'}
                {localConfig.riskManagementMode === 'moderate' && 'Balanced risk and returns'}
                {localConfig.riskManagementMode === 'aggressive' && 'Higher risk, higher potential returns'}
              </p>
            </div>
          </div>

          {/* Alert Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Bell className="h-4 w-4" />
              <span>Alert Settings</span>
            </h3>
            
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="alertEnabled">Enable Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Receive notifications for risk and performance alerts
                </p>
              </div>
              <Switch
                id="alertEnabled"
                checked={localConfig.alertEnabled}
                onCheckedChange={(checked) => handleConfigChange('alertEnabled', checked)}
              />
            </div>

            {localConfig.alertEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="riskThreshold">Risk Alert Threshold (%)</Label>
                  <div className="space-y-2">
                    <Slider
                      value={[localConfig.alertThresholds.risk]}
                      onValueChange={(value) => handleConfigChange('alertThresholds', {
                        ...localConfig.alertThresholds,
                        risk: value[0]
                      })}
                      max={100}
                      min={10}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>10%</span>
                      <span className="font-medium">{formatNumber(localConfig.alertThresholds.risk)}%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="drawdownThreshold">Drawdown Alert Threshold (%)</Label>
                  <div className="space-y-2">
                    <Slider
                      value={[localConfig.alertThresholds.drawdown]}
                      onValueChange={(value) => handleConfigChange('alertThresholds', {
                        ...localConfig.alertThresholds,
                        drawdown: value[0]
                      })}
                      max={30}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>1%</span>
                      <span className="font-medium">{formatNumber(localConfig.alertThresholds.drawdown)}%</span>
                      <span>30%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="marginThreshold">Margin Alert Threshold (%)</Label>
                  <div className="space-y-2">
                    <Slider
                      value={[localConfig.alertThresholds.margin]}
                      onValueChange={(value) => handleConfigChange('alertThresholds', {
                        ...localConfig.alertThresholds,
                        margin: value[0]
                      })}
                      max={500}
                      min={100}
                      step={10}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>100%</span>
                      <span className="font-medium">{formatNumber(localConfig.alertThresholds.margin)}%</span>
                      <span>500%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="profitThreshold">Profit Alert Threshold ($)</Label>
                  <div className="space-y-2">
                    <Slider
                      value={[localConfig.alertThresholds.profit]}
                      onValueChange={(value) => handleConfigChange('alertThresholds', {
                        ...localConfig.alertThresholds,
                        profit: value[0]
                      })}
                      max={10000}
                      min={100}
                      step={100}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>$100</span>
                      <span className="font-medium">${formatNumber(localConfig.alertThresholds.profit)}</span>
                      <span>$10,000</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Update Interval */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Update Settings</span>
            </h3>
            
            <div>
              <Label htmlFor="updateInterval">Update Interval (ms)</Label>
              <div className="space-y-2">
                <Slider
                  value={[localConfig.updateInterval]}
                  onValueChange={(value) => handleConfigChange('updateInterval', value[0])}
                  max={10000}
                  min={100}
                  step={100}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>100ms</span>
                  <span className="font-medium">{localConfig.updateInterval}ms</span>
                  <span>10s</span>
                </div>
              </div>
            </div>
          </div>

          {/* Save Status */}
          {saveStatus === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-green-800 font-medium">Settings saved successfully!</span>
              </div>
            </div>
          )}

          {saveStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="text-red-800 font-medium">Failed to save settings. Please try again.</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={isSaving}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className={saveStatus === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : saveStatus === 'success' ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
