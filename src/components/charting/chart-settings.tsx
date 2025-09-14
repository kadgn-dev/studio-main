"use client"

import React, { useState } from 'react';

import { 
  Settings, 
  Save, 
  BarChart3,
  Palette,
  Zap
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


import type { ChartConfiguration } from '@/services/charting-service';

interface ChartSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: ChartConfiguration;
  onConfigChange: (config: Partial<ChartConfiguration>) => void;
}

export function ChartSettings({ 
  open, 
  onOpenChange, 
  config, 
  onConfigChange 
}: ChartSettingsProps) {
  const [localConfig, setLocalConfig] = useState<ChartConfiguration>(config);
  const [hasChanges, setHasChanges] = useState(false);

  const handleConfigChange = (key: keyof ChartConfiguration, value: any) => {
    const newConfig = { ...localConfig, [key]: value };
    setLocalConfig(newConfig);
    setHasChanges(true);
  };

  const handleSave = () => {
    onConfigChange(localConfig);
    setHasChanges(false);
    onOpenChange(false);
  };

  const handleCancel = () => {
    setLocalConfig(config);
    setHasChanges(false);
    onOpenChange(false);
  };

  const symbols = ['Volatility 75 Index', 'Volatility 100 Index', 'Volatility 150 Index', 'Boom 500 Index', 'Crash 1000 Index', 'Volatility 200 Index', 'Volatility 250 Index'];
  const timeframes = ['1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W'];
  const themes = ['light', 'dark'];
  const layouts = ['single', 'dual', 'quad'];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Chart Settings</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* General Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>General Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="symbol">Default Symbol</Label>
                  <Select value={localConfig.symbol} onValueChange={(value) => handleConfigChange('symbol', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {symbols.map(symbol => (
                        <SelectItem key={symbol} value={symbol}>
                          {symbol}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="timeframe">Default Timeframe</Label>
                  <Select value={localConfig.timeframe} onValueChange={(value) => handleConfigChange('timeframe', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeframes.map(timeframe => (
                        <SelectItem key={timeframe} value={timeframe}>
                          {timeframe}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="theme">Theme</Label>
                  <Select value={localConfig.theme} onValueChange={(value: 'light' | 'dark') => handleConfigChange('theme', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {themes.map(theme => (
                        <SelectItem key={theme} value={theme}>
                          {theme.charAt(0).toUpperCase() + theme.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="layout">Layout</Label>
                  <Select value={localConfig.layout.type} onValueChange={(value: 'single' | 'dual' | 'quad') => 
                    handleConfigChange('layout', { ...localConfig.layout, type: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {layouts.map(layout => (
                        <SelectItem key={layout} value={layout}>
                          {layout.charAt(0).toUpperCase() + layout.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="autoRefresh"
                  checked={localConfig.autoRefresh}
                  onCheckedChange={(checked) => handleConfigChange('autoRefresh', checked)}
                />
                <Label htmlFor="autoRefresh">Auto Refresh</Label>
              </div>

              <div>
                <Label htmlFor="updateInterval">Update Interval (ms)</Label>
                <Input
                  id="updateInterval"
                  type="number"
                  min="100"
                  max="10000"
                  step="100"
                  value={localConfig.updateInterval}
                  onChange={(e) => handleConfigChange('updateInterval', parseInt(e.target.value))}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  How often to refresh chart data (100-10000ms)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Chart Appearance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="h-4 w-4" />
                <span>Chart Appearance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="mainChartHeight">Main Chart Height (%)</Label>
                  <Input
                    id="mainChartHeight"
                    type="number"
                    min="30"
                    max="90"
                    step="5"
                    value={localConfig.layout.mainChart.height}
                    onChange={(e) => handleConfigChange('layout', {
                      ...localConfig.layout,
                      mainChart: {
                        ...localConfig.layout.mainChart,
                        height: parseInt(e.target.value)
                      }
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="subChartHeight">Sub Chart Height (%)</Label>
                  <Input
                    id="subChartHeight"
                    type="number"
                    min="10"
                    max="50"
                    step="5"
                    value={localConfig.layout.subCharts[0]?.height || 30}
                    onChange={(e) => handleConfigChange('layout', {
                      ...localConfig.layout,
                      subCharts: localConfig.layout.subCharts.map((subChart, index) => 
                        index === 0 ? { ...subChart, height: parseInt(e.target.value) } : subChart
                      )
                    })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="candleWidth">Candle Width (px)</Label>
                  <Input
                    id="candleWidth"
                    type="number"
                    min="1"
                    max="20"
                    step="1"
                    defaultValue="4"
                    placeholder="4"
                  />
                </div>
                <div>
                  <Label htmlFor="gridOpacity">Grid Opacity</Label>
                  <Input
                    id="gridOpacity"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    defaultValue="0.3"
                    placeholder="0.3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bullishColor">Bullish Color</Label>
                  <Input
                    id="bullishColor"
                    type="color"
                    defaultValue="#4CAF50"
                    className="w-20"
                  />
                </div>
                <div>
                  <Label htmlFor="bearishColor">Bearish Color</Label>
                  <Input
                    id="bearishColor"
                    type="color"
                    defaultValue="#F44336"
                    className="w-20"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-4 w-4" />
                <span>Performance Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxBars">Max Bars Displayed</Label>
                  <Input
                    id="maxBars"
                    type="number"
                    min="50"
                    max="10000"
                    step="50"
                    defaultValue="1000"
                    placeholder="1000"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Maximum number of bars to display
                  </p>
                </div>
                <div>
                  <Label htmlFor="dataRetention">Data Retention (days)</Label>
                  <Input
                    id="dataRetention"
                    type="number"
                    min="1"
                    max="365"
                    step="1"
                    defaultValue="30"
                    placeholder="30"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    How long to keep historical data
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxIndicators">Max Indicators</Label>
                  <Input
                    id="maxIndicators"
                    type="number"
                    min="1"
                    max="20"
                    step="1"
                    defaultValue="10"
                    placeholder="10"
                  />
                </div>
                <div>
                  <Label htmlFor="maxDrawings">Max Drawings</Label>
                  <Input
                    id="maxDrawings"
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    defaultValue="50"
                    placeholder="50"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enableAnimations"
                  defaultChecked={true}
                />
                <Label htmlFor="enableAnimations">Enable Animations</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enablePatternDetection"
                  defaultChecked={true}
                />
                <Label htmlFor="enablePatternDetection">Enable Pattern Detection</Label>
              </div>
            </CardContent>
          </Card>

          {/* Indicator Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Default Indicators</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="defaultSMA">Default SMA Period</Label>
                  <Input
                    id="defaultSMA"
                    type="number"
                    min="1"
                    max="200"
                    step="1"
                    defaultValue="20"
                    placeholder="20"
                  />
                </div>
                <div>
                  <Label htmlFor="defaultEMA">Default EMA Period</Label>
                  <Input
                    id="defaultEMA"
                    type="number"
                    min="1"
                    max="200"
                    step="1"
                    defaultValue="20"
                    placeholder="20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="defaultRSI">Default RSI Period</Label>
                  <Input
                    id="defaultRSI"
                    type="number"
                    min="2"
                    max="100"
                    step="1"
                    defaultValue="14"
                    placeholder="14"
                  />
                </div>
                <div>
                  <Label htmlFor="defaultMACD">Default MACD Fast Period</Label>
                  <Input
                    id="defaultMACD"
                    type="number"
                    min="1"
                    max="50"
                    step="1"
                    defaultValue="12"
                    placeholder="12"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="autoAddSMA"
                  defaultChecked={false}
                />
                <Label htmlFor="autoAddSMA">Auto-add SMA to new charts</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="autoAddRSI"
                  defaultChecked={false}
                />
                <Label htmlFor="autoAddRSI">Auto-add RSI to new charts</Label>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!hasChanges}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
