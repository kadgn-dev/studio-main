"use client"

import React, { useState } from 'react';

import { 
  Settings, 
  Save, 
  RefreshCw, 
  BarChart3,
  Search,
  Clock
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


import type { MarketDataConfig } from '@/services/market-data-service';

interface MarketDataSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: MarketDataConfig;
  onConfigChange: (config: Partial<MarketDataConfig>) => void;
}

export function MarketDataSettings({ 
  open, 
  onOpenChange, 
  config, 
  onConfigChange 
}: MarketDataSettingsProps) {
  const [localConfig, setLocalConfig] = useState<MarketDataConfig>(config);
  const [hasChanges, setHasChanges] = useState(false);

  const handleConfigChange = (key: keyof MarketDataConfig, value: string | number | boolean | string[]) => {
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

  const handleSymbolAdd = (symbol: string) => {
    if (symbol && !localConfig.symbols.includes(symbol.toUpperCase())) {
      const newSymbols = [...localConfig.symbols, symbol.toUpperCase()];
      handleConfigChange('symbols', newSymbols);
    }
  };

  const handleSymbolRemove = (symbol: string) => {
    const newSymbols = localConfig.symbols.filter(s => s !== symbol);
    handleConfigChange('symbols', newSymbols);
  };

  const handleTimeframeAdd = (timeframe: string) => {
    if (timeframe && !localConfig.timeframes.includes(timeframe)) {
      const newTimeframes = [...localConfig.timeframes, timeframe];
      handleConfigChange('timeframes', newTimeframes);
    }
  };

  const handleTimeframeRemove = (timeframe: string) => {
    const newTimeframes = localConfig.timeframes.filter(t => t !== timeframe);
    handleConfigChange('timeframes', newTimeframes);
  };

  const availableTimeframes = ['1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W', '1MN'];
  const commonSymbols = ['Volatility 75 Index', 'Volatility 100 Index', 'Volatility 150 Index', 'Boom 500 Index', 'Crash 1000 Index', 'Volatility 200 Index', 'Volatility 250 Index', 'Volatility 300 Index', 'Volatility 350 Index', 'Volatility 400 Index'];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Market Data Settings</span>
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
                  How often to fetch new market data (100-10000ms)
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enableDepth"
                  checked={localConfig.enableDepth}
                  onCheckedChange={(checked) => handleConfigChange('enableDepth', checked)}
                />
                <Label htmlFor="enableDepth">Enable Market Depth</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enableAlerts"
                  checked={localConfig.enableAlerts}
                  onCheckedChange={(checked) => handleConfigChange('enableAlerts', checked)}
                />
                <Label htmlFor="enableAlerts">Enable Price Alerts</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enableScanner"
                  checked={localConfig.enableScanner}
                  onCheckedChange={(checked) => handleConfigChange('enableScanner', checked)}
                />
                <Label htmlFor="enableScanner">Enable Market Scanner</Label>
              </div>
            </CardContent>
          </Card>

          {/* Symbols Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="h-4 w-4" />
                <span>Symbols Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Selected Symbols</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {localConfig.symbols.map((symbol) => (
                    <Badge key={symbol} variant="secondary" className="flex items-center space-x-1">
                      <span>{symbol}</span>
                      <button
                        onClick={() => handleSymbolRemove(symbol)}
                        className="ml-1 hover:text-red-600"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label>Add Symbol</Label>
                <div className="flex space-x-2 mt-2">
                  <Input
                    placeholder="Enter symbol (e.g., EURUSD)"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleSymbolAdd((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      const input = (e.target as HTMLElement).parentElement?.querySelector('input') as HTMLInputElement;
                      if (input) {
                        handleSymbolAdd(input.value);
                        input.value = '';
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>

              <div>
                <Label>Quick Add Common Symbols</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {commonSymbols.map((symbol) => (
                    <Button
                      key={symbol}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSymbolAdd(symbol)}
                      disabled={localConfig.symbols.includes(symbol)}
                    >
                      {symbol}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeframes Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>Timeframes Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Selected Timeframes</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {localConfig.timeframes.map((timeframe) => (
                    <Badge key={timeframe} variant="secondary" className="flex items-center space-x-1">
                      <span>{timeframe}</span>
                      <button
                        onClick={() => handleTimeframeRemove(timeframe)}
                        className="ml-1 hover:text-red-600"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label>Add Timeframe</Label>
                <div className="flex space-x-2 mt-2">
                  <Select onValueChange={handleTimeframeAdd}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTimeframes
                        .filter(tf => !localConfig.timeframes.includes(tf))
                        .map((timeframe) => (
                          <SelectItem key={timeframe} value={timeframe}>
                            {timeframe}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Quick Add Common Timeframes</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {['1M', '5M', '15M', '1H', '4H', '1D'].map((timeframe) => (
                    <Button
                      key={timeframe}
                      variant="outline"
                      size="sm"
                      onClick={() => handleTimeframeAdd(timeframe)}
                      disabled={localConfig.timeframes.includes(timeframe)}
                    >
                      {timeframe}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <RefreshCw className="h-4 w-4" />
                <span>Performance Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Data Retention (days)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="365"
                    defaultValue="30"
                    placeholder="30"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    How long to keep historical data
                  </p>
                </div>
                <div>
                  <Label>Max Concurrent Requests</Label>
                  <Input
                    type="number"
                    min="1"
                    max="20"
                    defaultValue="5"
                    placeholder="5"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Maximum simultaneous API requests
                  </p>
                </div>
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
