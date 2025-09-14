"use client"

import React, { useState } from 'react';

import { 
  Plus, 
  Settings,
  BarChart3,
  TrendingUp,
  Activity,
  Volume2,
  Zap
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


import type { TechnicalIndicator, ChartIndicator } from '@/services/charting-service';

interface IndicatorManagerProps {
  availableIndicators: TechnicalIndicator[];
  onAddIndicator: (indicator: ChartIndicator) => void;
  onRemoveIndicator: (indicatorId: string) => void;
  onUpdateIndicator: (indicatorId: string, updates: Partial<ChartIndicator>) => void;
  isLoading: boolean;
}

export function IndicatorManager({ 
  availableIndicators, 
  onAddIndicator, 
  onUpdateIndicator, 
  isLoading 
}: IndicatorManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<ChartIndicator | null>(null);
  const [selectedIndicator, setSelectedIndicator] = useState<string>('');
  const [indicatorParams, setIndicatorParams] = useState<Record<string, any>>({});
  const [indicatorStyle, setIndicatorStyle] = useState({
    color: '#2196F3',
    style: 'line' as 'line' | 'histogram' | 'dots' | 'area',
    opacity: 1
  });

  const handleAddIndicator = () => {
    if (!selectedIndicator) return;

    const indicatorDef = availableIndicators.find(ind => ind.id === selectedIndicator);
    if (!indicatorDef) return;

    const newIndicator: ChartIndicator = {
      id: `indicator_${Date.now()}`,
      indicatorId: selectedIndicator,
      parameters: { ...indicatorDef.defaultValues, ...indicatorParams },
      visible: true,
      color: indicatorStyle.color,
      style: indicatorStyle.style,
      opacity: indicatorStyle.opacity
    };

    onAddIndicator(newIndicator);
    setIsAddDialogOpen(false);
    setSelectedIndicator('');
    setIndicatorParams({});
    setIndicatorStyle({ color: '#2196F3', style: 'line', opacity: 1 });
  };

  const handleUpdateIndicator = () => {
    if (!editingIndicator) return;

    onUpdateIndicator(editingIndicator.id, {
      parameters: indicatorParams,
      color: indicatorStyle.color,
      style: indicatorStyle.style,
      opacity: indicatorStyle.opacity
    });

    setEditingIndicator(null);
    setIndicatorParams({});
    setIndicatorStyle({ color: '#2196F3', style: 'line', opacity: 1 });
  };

  const getIndicatorIcon = (type: string) => {
    switch (type) {
      case 'overlay':
        return <TrendingUp className="h-4 w-4 text-blue-600" />;
      case 'oscillator':
        return <Activity className="h-4 w-4 text-green-600" />;
      case 'volume':
        return <Volume2 className="h-4 w-4 text-orange-600" />;
      case 'trend':
        return <BarChart3 className="h-4 w-4 text-purple-600" />;
      default:
        return <Zap className="h-4 w-4 text-gray-600" />;
    }
  };

  const getIndicatorTypeColor = (type: string) => {
    switch (type) {
      case 'overlay':
        return 'bg-blue-100 text-blue-800';
      case 'oscillator':
        return 'bg-green-100 text-green-800';
      case 'volume':
        return 'bg-orange-100 text-orange-800';
      case 'trend':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };


  // Group indicators by category
  const indicatorsByCategory = availableIndicators.reduce((acc, indicator) => {
    if (!acc[indicator.category]) {
      acc[indicator.category] = [];
    }
    acc[indicator.category].push(indicator);
    return acc;
  }, {} as Record<string, TechnicalIndicator[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Technical Indicators</h2>
          <p className="text-muted-foreground">
            Add and configure technical analysis indicators
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Indicator
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Technical Indicator</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="indicator">Select Indicator</Label>
                <Select value={selectedIndicator} onValueChange={setSelectedIndicator}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an indicator" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(indicatorsByCategory).map(([category, indicators]) => (
                      <div key={category}>
                        <div className="px-2 py-1 text-sm font-medium text-muted-foreground">
                          {category}
                        </div>
                        {indicators.map(indicator => (
                          <SelectItem key={indicator.id} value={indicator.id}>
                            <div className="flex items-center space-x-2">
                              {getIndicatorIcon(indicator.type)}
                              <span>{indicator.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedIndicator && (
                <>
                  {(() => {
                    const indicatorDef = availableIndicators.find(ind => ind.id === selectedIndicator);
                    if (!indicatorDef) return null;

                    return (
                      <>
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {indicatorDef.description}
                          </p>
                        </div>

                        {/* Indicator Parameters */}
                        {indicatorDef.parameters.map(param => (
                          <div key={param.name}>
                            <Label htmlFor={param.name}>{param.label}</Label>
                            {param.type === 'number' ? (
                              <Input
                                id={param.name}
                                type="number"
                                min={param.min}
                                max={param.max}
                                step={param.step}
                                value={indicatorParams[param.name] || param.default}
                                onChange={(e) => setIndicatorParams(prev => ({
                                  ...prev,
                                  [param.name]: parseFloat(e.target.value) || param.default
                                }))}
                              />
                            ) : param.type === 'color' ? (
                              <Input
                                id={param.name}
                                type="color"
                                value={indicatorParams[param.name] || param.default}
                                onChange={(e) => setIndicatorParams(prev => ({
                                  ...prev,
                                  [param.name]: e.target.value
                                }))}
                                className="w-20"
                              />
                            ) : param.type === 'select' ? (
                              <Select
                                value={indicatorParams[param.name] || param.default}
                                onValueChange={(value) => setIndicatorParams(prev => ({
                                  ...prev,
                                  [param.name]: value
                                }))}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {param.options?.map(option => (
                                    <SelectItem key={option} value={option}>
                                      {option}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : null}
                          </div>
                        ))}

                        {/* Indicator Style */}
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="color">Color</Label>
                            <Input
                              id="color"
                              type="color"
                              value={indicatorStyle.color}
                              onChange={(e) => setIndicatorStyle(prev => ({
                                ...prev,
                                color: e.target.value
                              }))}
                              className="w-20"
                            />
                          </div>
                          <div>
                            <Label htmlFor="style">Style</Label>
                            <Select
                              value={indicatorStyle.style}
                              onValueChange={(value: 'line' | 'histogram' | 'dots' | 'area') => 
                                setIndicatorStyle(prev => ({ ...prev, style: value }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="line">Line</SelectItem>
                                <SelectItem value="histogram">Histogram</SelectItem>
                                <SelectItem value="dots">Dots</SelectItem>
                                <SelectItem value="area">Area</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="opacity">Opacity</Label>
                            <Input
                              id="opacity"
                              type="number"
                              min="0"
                              max="1"
                              step="0.1"
                              value={indicatorStyle.opacity}
                              onChange={(e) => setIndicatorStyle(prev => ({
                                ...prev,
                                opacity: parseFloat(e.target.value) || 1
                              }))}
                            />
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddIndicator} disabled={!selectedIndicator}>
                  Add Indicator
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Available Indicators */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Available Indicators</span>
            <Badge variant="outline">{availableIndicators.length} indicators</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(indicatorsByCategory).map(([category, indicators]) => (
              <div key={category} className="space-y-2">
                <h4 className="font-medium text-sm text-muted-foreground">{category}</h4>
                <div className="space-y-1">
                  {indicators.map(indicator => (
                    <div
                      key={indicator.id}
                      className="flex items-center justify-between p-2 border rounded hover:bg-muted cursor-pointer"
                      onClick={() => {
                        setSelectedIndicator(indicator.id);
                        setIndicatorParams(indicator.defaultValues);
                        setIsAddDialogOpen(true);
                      }}
                    >
                      <div className="flex items-center space-x-2">
                        {getIndicatorIcon(indicator.type)}
                        <span className="text-sm font-medium">{indicator.name}</span>
                      </div>
                      <Badge className={getIndicatorTypeColor(indicator.type)}>
                        {indicator.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Indicators */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Active Indicators</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2">Loading indicators...</span>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No indicators added</p>
              <p className="text-sm">Add technical indicators to analyze price movements</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Indicator Dialog */}
      <Dialog open={!!editingIndicator} onOpenChange={() => setEditingIndicator(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Indicator</DialogTitle>
          </DialogHeader>
          {editingIndicator && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="edit-color">Color</Label>
                  <Input
                    id="edit-color"
                    type="color"
                    value={indicatorStyle.color}
                    onChange={(e) => setIndicatorStyle(prev => ({
                      ...prev,
                      color: e.target.value
                    }))}
                    className="w-20"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-style">Style</Label>
                  <Select
                    value={indicatorStyle.style}
                    onValueChange={(value: 'line' | 'histogram' | 'dots' | 'area') => 
                      setIndicatorStyle(prev => ({ ...prev, style: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="line">Line</SelectItem>
                      <SelectItem value="histogram">Histogram</SelectItem>
                      <SelectItem value="dots">Dots</SelectItem>
                      <SelectItem value="area">Area</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-opacity">Opacity</Label>
                  <Input
                    id="edit-opacity"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={indicatorStyle.opacity}
                    onChange={(e) => setIndicatorStyle(prev => ({
                      ...prev,
                      opacity: parseFloat(e.target.value) || 1
                    }))}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingIndicator(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateIndicator}>
                  Update Indicator
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
