"use client"

import React, { useState } from 'react';

import { 
  Plus, 
  Trash2, 
  Save, 
  Target, 
  Settings, 
  Shield, 
  Clock,
  Brain,
  TrendingUp,
  Volume2,
  Activity,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';


import type { TradingCriteria, TradingCondition, TradingAction, RiskSettings, TimeSettings } from '@/services/automated-trading-service';

interface CriteriaBuilderProps {
  criteria?: TradingCriteria;
  onSave: (criteria: TradingCriteria) => void;
  onCancel: () => void;
}

export default function CriteriaBuilder({ criteria, onSave, onCancel }: CriteriaBuilderProps) {
  const [formData, setFormData] = useState<TradingCriteria>(criteria || {
    id: '',
    name: '',
    description: '',
    enabled: true,
    priority: 1,
    conditions: [],
    actions: [],
    riskSettings: {
      maxRiskPerTrade: 0.02,
      maxDailyRisk: 0.06,
      maxDrawdown: 0.10,
      positionSizeMethod: 'PERCENTAGE',
      stopLossMethod: 'FIXED',
      takeProfitMethod: 'RISK_REWARD',
      maxOpenPositions: 3,
      correlationLimit: 0.7
    },
    timeSettings: {
      tradingHours: {
        start: '08:00',
        end: '17:00',
        timezone: 'UTC'
      },
      allowedDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
      sessionFilters: ['LONDON', 'NEW_YORK'],
      newsEventFilter: true,
      highImpactNewsOnly: true
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  const [newCondition, setNewCondition] = useState<Partial<TradingCondition>>({
    type: 'TECHNICAL',
    operator: 'GREATER_THAN',
    field: '',
    value: '',
    weight: 0.5,
    required: false
  });

  const [newAction, setNewAction] = useState<Partial<TradingAction>>({
    type: 'EXECUTE_ORDER',
    parameters: {},
    delay: 0,
    retryCount: 3,
    enabled: true
  });

  const conditionTypes = [
    { value: 'TECHNICAL', label: 'Technical Analysis', icon: <TrendingUp className="h-4 w-4" /> },
    { value: 'FUNDAMENTAL', label: 'Fundamental Analysis', icon: <Brain className="h-4 w-4" /> },
    { value: 'VOLUME', label: 'Volume Analysis', icon: <Volume2 className="h-4 w-4" /> },
    { value: 'VOLATILITY', label: 'Volatility Analysis', icon: <Activity className="h-4 w-4" /> },
    { value: 'TIME', label: 'Time-based', icon: <Clock className="h-4 w-4" /> },
    { value: 'RISK', label: 'Risk Management', icon: <Shield className="h-4 w-4" /> },
    { value: 'STRATEGY', label: 'Strategy Signals', icon: <Target className="h-4 w-4" /> },
    { value: 'ML_MODEL', label: 'ML Model Output', icon: <Brain className="h-4 w-4" /> }
  ];

  const operators = [
    { value: 'GREATER_THAN', label: 'Greater Than (>)' },
    { value: 'LESS_THAN', label: 'Less Than (<)' },
    { value: 'EQUALS', label: 'Equals (=)' },
    { value: 'NOT_EQUALS', label: 'Not Equals (!=)' },
    { value: 'CONTAINS', label: 'Contains' },
    { value: 'BETWEEN', label: 'Between' },
    { value: 'CROSSES_ABOVE', label: 'Crosses Above' },
    { value: 'CROSSES_BELOW', label: 'Crosses Below' }
  ];

  const actionTypes = [
    { value: 'EXECUTE_ORDER', label: 'Execute Order' },
    { value: 'SEND_ALERT', label: 'Send Alert' },
    { value: 'MODIFY_POSITION', label: 'Modify Position' },
    { value: 'CLOSE_POSITION', label: 'Close Position' },
    { value: 'ADJUST_RISK', label: 'Adjust Risk' },
    { value: 'CHANGE_STRATEGY', label: 'Change Strategy' }
  ];

  const positionSizeMethods = [
    { value: 'FIXED', label: 'Fixed Size' },
    { value: 'PERCENTAGE', label: 'Percentage of Balance' },
    { value: 'VOLATILITY_ADJUSTED', label: 'Volatility Adjusted' },
    { value: 'KELLY_CRITERION', label: 'Kelly Criterion' }
  ];


  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const sessions = ['LONDON', 'NEW_YORK', 'TOKYO', 'SYDNEY'];

  const handleFormChange = (field: keyof TradingCriteria, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRiskSettingsChange = (field: keyof RiskSettings, value: any) => {
    setFormData(prev => ({
      ...prev,
      riskSettings: { ...prev.riskSettings, [field]: value }
    }));
  };

  const handleTimeSettingsChange = (field: keyof TimeSettings, value: any) => {
    setFormData(prev => ({
      ...prev,
      timeSettings: { ...prev.timeSettings, [field]: value }
    }));
  };

  const addCondition = () => {
    if (newCondition.field && newCondition.value) {
      const condition: TradingCondition = {
        id: `cond-${Date.now()}`,
        type: newCondition.type as any,
        operator: newCondition.operator as any,
        field: newCondition.field,
        value: newCondition.value,
        weight: newCondition.weight || 0.5,
        required: newCondition.required || false
      };
      
      setFormData(prev => ({
        ...prev,
        conditions: [...prev.conditions, condition]
      }));
      
      setNewCondition({
        type: 'TECHNICAL',
        operator: 'GREATER_THAN',
        field: '',
        value: '',
        weight: 0.5,
        required: false
      });
    }
  };

  const removeCondition = (index: number) => {
    setFormData(prev => ({
      ...prev,
      conditions: prev.conditions.filter((_, i) => i !== index)
    }));
  };

  const addAction = () => {
    const action: TradingAction = {
      id: `action-${Date.now()}`,
      type: newAction.type as any,
      parameters: newAction.parameters || {},
      delay: newAction.delay || 0,
      retryCount: newAction.retryCount || 3,
      enabled: newAction.enabled || true
    };
    
    setFormData(prev => ({
      ...prev,
      actions: [...prev.actions, action]
    }));
    
    setNewAction({
      type: 'EXECUTE_ORDER',
      parameters: {},
      delay: 0,
      retryCount: 3,
      enabled: true
    });
  };

  const removeAction = (index: number) => {
    setFormData(prev => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== index)
    }));
  };

  const handleSave = () => {
    const criteriaToSave: TradingCriteria = {
      ...formData,
      id: criteria?.id || `criteria-${Date.now()}`,
      updatedAt: new Date().toISOString()
    };
    onSave(criteriaToSave);
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            {criteria ? 'Edit Trading Criteria' : 'Create Trading Criteria'}
          </h2>
          <p className="text-muted-foreground">
            Define conditions and actions for automated trading
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Criteria
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Criteria Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                placeholder="Enter criteria name"
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                placeholder="Describe the criteria purpose"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority.toString()}
                  onValueChange={(value) => handleFormChange('priority', parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 - Highest</SelectItem>
                    <SelectItem value="2">2 - High</SelectItem>
                    <SelectItem value="3">3 - Medium</SelectItem>
                    <SelectItem value="4">4 - Low</SelectItem>
                    <SelectItem value="5">5 - Lowest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.enabled}
                  onCheckedChange={(enabled) => handleFormChange('enabled', enabled)}
                />
                <Label>Enabled</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Risk Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Max Risk per Trade</Label>
              <div className="space-y-2">
                <Slider
                  value={[formData.riskSettings.maxRiskPerTrade * 100]}
                  onValueChange={(value) => handleRiskSettingsChange('maxRiskPerTrade', value[0] / 100)}
                  max={10}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">
                  {formatPercentage(formData.riskSettings.maxRiskPerTrade)}
                </div>
              </div>
            </div>
            
            <div>
              <Label>Max Daily Risk</Label>
              <div className="space-y-2">
                <Slider
                  value={[formData.riskSettings.maxDailyRisk * 100]}
                  onValueChange={(value) => handleRiskSettingsChange('maxDailyRisk', value[0] / 100)}
                  max={20}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">
                  {formatPercentage(formData.riskSettings.maxDailyRisk)}
                </div>
              </div>
            </div>
            
            <div>
              <Label>Max Drawdown</Label>
              <div className="space-y-2">
                <Slider
                  value={[formData.riskSettings.maxDrawdown * 100]}
                  onValueChange={(value) => handleRiskSettingsChange('maxDrawdown', value[0] / 100)}
                  max={20}
                  step={0.1}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">
                  {formatPercentage(formData.riskSettings.maxDrawdown)}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Position Size Method</Label>
                <Select
                  value={formData.riskSettings.positionSizeMethod}
                  onValueChange={(value) => handleRiskSettingsChange('positionSizeMethod', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {positionSizeMethods.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Max Open Positions</Label>
                <Input
                  type="number"
                  value={formData.riskSettings.maxOpenPositions}
                  onChange={(e) => handleRiskSettingsChange('maxOpenPositions', parseInt(e.target.value))}
                  min="1"
                  max="10"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trading Conditions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Trading Conditions
          </CardTitle>
          <CardDescription>
            Define the conditions that must be met for the criteria to trigger
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Existing Conditions */}
          {formData.conditions.map((condition, index) => (
            <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <Badge variant="outline">
                  {conditionTypes.find(t => t.value === condition.type)?.icon}
                  {conditionTypes.find(t => t.value === condition.type)?.label}
                </Badge>
                <span className="font-medium">{condition.field}</span>
                <span className="text-muted-foreground">
                  {operators.find(o => o.value === condition.operator)?.label}
                </span>
                <span className="font-medium">{String(condition.value)}</span>
                <Badge variant="outline">Weight: {condition.weight}</Badge>
                {condition.required && (
                  <Badge variant="destructive">Required</Badge>
                )}
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => removeCondition(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          {/* Add New Condition */}
          <div className="p-4 border-2 border-dashed rounded-lg">
            <h4 className="font-medium mb-4">Add New Condition</h4>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label>Type</Label>
                <Select
                  value={newCondition.type}
                  onValueChange={(value) => setNewCondition(prev => ({ ...prev, type: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {conditionTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center space-x-2">
                          {type.icon}
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Field</Label>
                <Input
                  value={newCondition.field}
                  onChange={(e) => setNewCondition(prev => ({ ...prev, field: e.target.value }))}
                  placeholder="e.g., confluence_score"
                />
              </div>
              
              <div>
                <Label>Operator</Label>
                <Select
                  value={newCondition.operator}
                  onValueChange={(value) => setNewCondition(prev => ({ ...prev, operator: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {operators.map((op) => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Value</Label>
                <Input
                  value={String(newCondition.value || '')}
                  onChange={(e) => setNewCondition(prev => ({ ...prev, value: e.target.value }))}
                  placeholder="e.g., 0.75"
                />
              </div>
            </div>
            
            <div className="grid gap-4 md:grid-cols-3 mt-4">
              <div>
                <Label>Weight</Label>
                <div className="space-y-2">
                  <Slider
                    value={[newCondition.weight || 0.5]}
                    onValueChange={(value) => setNewCondition(prev => ({ ...prev, weight: value[0] }))}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="text-sm text-muted-foreground">
                    {(newCondition.weight || 0.5).toFixed(1)}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  checked={newCondition.required || false}
                  onCheckedChange={(required) => setNewCondition(prev => ({ ...prev, required }))}
                />
                <Label>Required</Label>
              </div>
              
              <div className="flex items-end">
                <Button onClick={addCondition} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Condition
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trading Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Trading Actions
          </CardTitle>
          <CardDescription>
            Define the actions to take when conditions are met
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Existing Actions */}
          {formData.actions.map((action, index) => (
            <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <Badge variant="outline">
                  {actionTypes.find(t => t.value === action.type)?.label}
                </Badge>
                <span className="text-muted-foreground">Delay: {action.delay}ms</span>
                <span className="text-muted-foreground">Retries: {action.retryCount}</span>
                <Switch
                  checked={action.enabled}
                  className="h-4 w-7"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => removeAction(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          {/* Add New Action */}
          <div className="p-4 border-2 border-dashed rounded-lg">
            <h4 className="font-medium mb-4">Add New Action</h4>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label>Action Type</Label>
                <Select
                  value={newAction.type}
                  onValueChange={(value) => setNewAction(prev => ({ ...prev, type: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {actionTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Delay (ms)</Label>
                <Input
                  type="number"
                  value={newAction.delay}
                  onChange={(e) => setNewAction(prev => ({ ...prev, delay: parseInt(e.target.value) }))}
                  min="0"
                />
              </div>
              
              <div>
                <Label>Retry Count</Label>
                <Input
                  type="number"
                  value={newAction.retryCount}
                  onChange={(e) => setNewAction(prev => ({ ...prev, retryCount: parseInt(e.target.value) }))}
                  min="0"
                  max="10"
                />
              </div>
              
              <div className="flex items-end">
                <Button onClick={addAction} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Action
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Time Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label>Trading Hours</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="time"
                  value={formData.timeSettings.tradingHours.start}
                  onChange={(e) => handleTimeSettingsChange('tradingHours', {
                    ...formData.timeSettings.tradingHours,
                    start: e.target.value
                  })}
                />
                <Input
                  type="time"
                  value={formData.timeSettings.tradingHours.end}
                  onChange={(e) => handleTimeSettingsChange('tradingHours', {
                    ...formData.timeSettings.tradingHours,
                    end: e.target.value
                  })}
                />
              </div>
            </div>
            
            <div>
              <Label>Timezone</Label>
              <Select
                value={formData.timeSettings.tradingHours.timezone}
                onValueChange={(value) => handleTimeSettingsChange('tradingHours', {
                  ...formData.timeSettings.tradingHours,
                  timezone: value
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UTC">UTC</SelectItem>
                  <SelectItem value="EST">EST</SelectItem>
                  <SelectItem value="PST">PST</SelectItem>
                  <SelectItem value="GMT">GMT</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label>Allowed Days</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {days.map((day) => (
                <Badge
                  key={day}
                  variant={formData.timeSettings.allowedDays.includes(day) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    const newDays = formData.timeSettings.allowedDays.includes(day)
                      ? formData.timeSettings.allowedDays.filter(d => d !== day)
                      : [...formData.timeSettings.allowedDays, day];
                    handleTimeSettingsChange('allowedDays', newDays);
                  }}
                >
                  {day}
                </Badge>
              ))}
            </div>
          </div>
          
          <div>
            <Label>Trading Sessions</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {sessions.map((session) => (
                <Badge
                  key={session}
                  variant={formData.timeSettings.sessionFilters.includes(session) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    const newSessions = formData.timeSettings.sessionFilters.includes(session)
                      ? formData.timeSettings.sessionFilters.filter(s => s !== session)
                      : [...formData.timeSettings.sessionFilters, session];
                    handleTimeSettingsChange('sessionFilters', newSessions);
                  }}
                >
                  {session}
                </Badge>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.timeSettings.newsEventFilter}
                onCheckedChange={(value) => handleTimeSettingsChange('newsEventFilter', value)}
              />
              <Label>Filter News Events</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.timeSettings.highImpactNewsOnly}
                onCheckedChange={(value) => handleTimeSettingsChange('highImpactNewsOnly', value)}
              />
              <Label>High Impact News Only</Label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
