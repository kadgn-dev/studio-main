"use client"

import React, { useState } from 'react';

import { 
  Settings, 
  Save, 
  RefreshCw, 
  Zap, 
  Shield, 
  Target,
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

import type { SyntheticConfig } from '@/services/deriv-synthetic-service';

interface SyntheticSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: SyntheticConfig;
  onConfigChange: (config: Partial<SyntheticConfig>) => Promise<boolean>;
}

export function SyntheticSettings({ 
  open, 
  onOpenChange, 
  config, 
  onConfigChange 
}: SyntheticSettingsProps) {
  const [localConfig, setLocalConfig] = useState<SyntheticConfig>(config);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  React.useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const handleConfigChange = (field: keyof SyntheticConfig, value: any) => {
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

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Deriv Synthetic Settings</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* General Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>General Settings</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="defaultLotSize">Default Lot Size</Label>
                <Input
                  id="defaultLotSize"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="100"
                  value={localConfig.defaultLotSize}
                  onChange={(e) => handleConfigChange('defaultLotSize', parseFloat(e.target.value))}
                />
              </div>

              <div>
                <Label htmlFor="maxLeverage">Max Leverage</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.maxLeverage]}
                    onValueChange={(value) => handleConfigChange('maxLeverage', value[0])}
                    max={1000}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>1:1</span>
                    <span className="font-medium">{localConfig.maxLeverage}:1</span>
                    <span>1000:1</span>
                  </div>
                </div>
              </div>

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
          </div>

          {/* Risk Management */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Risk Management</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="riskPerTrade">Risk per Trade (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.riskPerTrade]}
                    onValueChange={(value) => handleConfigChange('riskPerTrade', value[0])}
                    max={10}
                    min={0.1}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>0.1%</span>
                    <span className="font-medium">{formatNumber(localConfig.riskPerTrade)}%</span>
                    <span>10%</span>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="maxDailyLoss">Max Daily Loss (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.maxDailyLoss]}
                    onValueChange={(value) => handleConfigChange('maxDailyLoss', value[0])}
                    max={20}
                    min={1}
                    step={0.5}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>1%</span>
                    <span className="font-medium">{formatNumber(localConfig.maxDailyLoss)}%</span>
                    <span>20%</span>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="volatilityThreshold">Volatility Threshold (%)</Label>
                <div className="space-y-2">
                  <Slider
                    value={[localConfig.volatilityThreshold * 100]}
                    onValueChange={(value) => handleConfigChange('volatilityThreshold', value[0] / 100)}
                    max={50}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>1%</span>
                    <span className="font-medium">{formatNumber(localConfig.volatilityThreshold * 100)}%</span>
                    <span>50%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trading Features */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Target className="h-4 w-4" />
              <span>Trading Features</span>
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="autoCloseOnVolatility">Auto Close on High Volatility</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically close positions when volatility exceeds threshold
                  </p>
                </div>
                <Switch
                  id="autoCloseOnVolatility"
                  checked={localConfig.autoCloseOnVolatility}
                  onCheckedChange={(checked) => handleConfigChange('autoCloseOnVolatility', checked)}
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
            </div>
          </div>

          {/* Enabled Instruments */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Enabled Instruments</span>
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {['V100', 'V75', 'V50', 'V25', 'B1000', 'B500', 'B300', 'C1000', 'C500', 'C300'].map(symbol => (
                <div key={symbol} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={symbol}
                    checked={localConfig.enabledInstruments.includes(symbol)}
                    onChange={(e) => {
                      const newInstruments = e.target.checked
                        ? [...localConfig.enabledInstruments, symbol]
                        : localConfig.enabledInstruments.filter(s => s !== symbol);
                      handleConfigChange('enabledInstruments', newInstruments);
                    }}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor={symbol} className="text-sm">
                    {symbol}
                  </Label>
                </div>
              ))}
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
