"use client"

import React, { useState, useEffect } from 'react';

import { 
  Brain, 
  Upload, 
  Play, 
  Pause, 
  RotateCcw, 
  BarChart3,
  Activity,
  CheckCircle,
  XCircle,
  TrendingUp,
  Shield,
  Target,
  Database,
  RefreshCw,
  Archive,
  Clock,
  Lightbulb,
  Info
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';
import { 
  botMLIntegrationService 
} from '@/services/bot-ml-integration-service';
import { botModelLoaderService } from '@/services/bot-model-loader-service';

import ModelUploadDialog from './model-upload-dialog';

import type { 
  BotModelInfo, 
  ModelHistoryEntry, 
  FeatureContribution 
} from '@/services/bot-ml-integration-service';

export default function EnhancedModelManagementDashboard() {
  const { state } = useAppState();
  const { analytics } = state;
  // Prefer the loader's active model info (uses exact .pkl filename) for audit/display
  const loaderActiveInfo = botModelLoaderService.getCurrentModelInfo();

  const [models, setModels] = useState<BotModelInfo[]>([]);
  const [activeModel, setActiveModel] = useState<BotModelInfo | null>(null);
  const [modelHistory, setModelHistory] = useState<ModelHistoryEntry[]>([]);
  const [featureImportance, setFeatureImportance] = useState<FeatureContribution[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showUpload, setShowUpload] = useState(false);

  console.log('EnhancedModelManagementDashboard mounted, analytics:', analytics);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribeRegistry = botMLIntegrationService.subscribe('model_registry_updated', (data: any) => {
      setModels(Object.values(data.models));
      setActiveModel(data.models[data.active_model] || null);
    });

    const unsubscribeHistory = botMLIntegrationService.subscribe('model_history_updated', (data: ModelHistoryEntry[]) => {
      setModelHistory(data);
    });

    const unsubscribeExplainability = botMLIntegrationService.subscribe('explainability_updated', () => {
      // Model explanation updated
    });

    return () => {
      unsubscribeRegistry();
      unsubscribeHistory();
      unsubscribeExplainability();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load the actual model from the bot's filesystem
      const modelLoadResult = await botModelLoaderService.loadCurrentModel();
      
      const [modelsData, activeModelData, historyData] = await Promise.all([
        botMLIntegrationService.getModels(),
        botMLIntegrationService.getActiveModel(),
        botMLIntegrationService.getModelHistory()
      ]);
      
      setModels(modelsData);
      setActiveModel(activeModelData);
      setModelHistory(historyData);
      
      // Load feature importance using the loader (reads actual .pkl model)
      const fi = await botModelLoaderService.getFeatureImportance();
      if (fi && fi.features && fi.features.length > 0) {
        const mapped = fi.features.map((name, idx) => ({
          name,
          importance: fi.importance[idx] ?? 0
        }));
        setFeatureImportance(mapped);
      }
      
      console.log('Bot ML data loaded:', { 
        models: modelsData.length, 
        activeModel: loaderActiveInfo?.name || activeModelData?.name,
        modelLoaded: modelLoadResult ? 'Yes' : 'No'
      });
    } catch (error) {
      console.error('Failed to load bot ML data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const handleModelUpload = async (uploadData: any) => {
    try {
      // Upload via integration service (mock-aware). This updates registry so UI refresh picks it up
      const ok = await botMLIntegrationService.uploadModel(uploadData);
      setShowUpload(false);
      if (ok) {
        await loadData();
      }
    } catch (error) {
      console.error('Failed to upload model:', error);
    }
  };

  const activateModel = async (modelName: string) => {
    try {
      const success = await botMLIntegrationService.activateModel(modelName);
      if (success) {
        await loadData(); // Refresh the models list
        console.log('Model activated:', modelName);
      }
    } catch (error) {
      console.error('Failed to activate model:', error);
    }
  };

  const deactivateModel = async (modelName: string) => {
    try {
      const success = await botMLIntegrationService.deactivateModel(modelName);
      if (success) {
        await loadData(); // Refresh the models list
        console.log('Model deactivated:', modelName);
      }
    } catch (error) {
      console.error('Failed to deactivate model:', error);
    }
  };


  const loadFeatureImportance = async (modelName?: string) => {
    try {
      const fi = await botModelLoaderService.getFeatureImportance();
      if (fi && fi.features && fi.features.length > 0) {
        const mapped = fi.features.map((name, idx) => ({
          name,
          importance: fi.importance[idx] ?? 0
        }));
        setFeatureImportance(mapped);
      } else {
        setFeatureImportance([]);
      }
    } catch (error) {
      console.error('Failed to load feature importance:', error);
      setFeatureImportance([]);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFileSize = (sizeInMB: number) => {
    if (sizeInMB < 1) return `${(sizeInMB * 1024).toFixed(0)} KB`;
    return `${sizeInMB.toFixed(1)} MB`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'deployed': return 'bg-blue-100 text-blue-800';
      case 'training': return 'bg-yellow-100 text-yellow-800';
      case 'retired': return 'bg-gray-100 text-gray-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="h-4 w-4" />;
      case 'deployed': return <Play className="h-4 w-4" />;
      case 'training': return <Activity className="h-4 w-4" />;
      case 'retired': return <Archive className="h-4 w-4" />;
      case 'error': return <XCircle className="h-4 w-4" />;
      default: return <XCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Enhanced Model Management</h1>
          <div className="flex items-center gap-2">
            <Button onClick={() => setShowUpload(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Model
            </Button>
            <Button onClick={handleRefresh} variant="outline" size="sm" disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground text-base">
          Advanced ML model management with real-time integration to the bot engine. Monitor performance, explainability, and model lifecycle.
        </p>
      </div>

      {/* Active Model Status */}
      {activeModel && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Target className="h-5 w-5" />
            Active Model Status
          </h2>
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <CheckCircle className="h-5 w-5" />
                {loaderActiveInfo?.name || activeModel.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Model Type</p>
                  <p className="font-semibold">{activeModel.type}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Features</p>
                  <p className="font-semibold">{activeModel.n_features}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Base Accuracy</p>
                  <p className="font-semibold">{(activeModel.performance_metrics.base_accuracy * 100).toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">High Confidence Accuracy</p>
                  <p className="font-semibold">{(activeModel.performance_metrics.high_confidence_accuracy * 100).toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Model Statistics */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Model Statistics
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Models</p>
                <p className="text-2xl font-bold">{models.length}</p>
              </div>
              <Database className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {models.filter(m => m.status === 'available').length} available
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Model</p>
                <p className="text-2xl font-bold">{activeModel ? '1' : '0'}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {loaderActiveInfo?.name || activeModel?.name || 'None'}
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Accuracy</p>
                <p className="text-2xl font-bold">
                  {models.length > 0 
                    ? `${(models.reduce((sum, model) => sum + model.performance_metrics.base_accuracy, 0) / models.length * 100).toFixed(1)}%`
                    : '0%'
                  }
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Base accuracy
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Feature Importance</p>
                <p className="text-2xl font-bold">
                  {models.filter(m => m.feature_importance_available).length}
                </p>
              </div>
              <Lightbulb className="h-8 w-8 text-orange-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Models with explainability
            </p>
          </Card>
        </div>
      </section>

      {/* Enhanced Model Management Tabs */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Brain className="h-5 w-5" />
          Model Management & Explainability
        </h2>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="models" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">Models</span>
            </TabsTrigger>
            <TabsTrigger value="explainability" className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              <span className="hidden sm:inline">Explainability</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Performance</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Model Status Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {models.map((model) => (
                      <div key={model.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${getStatusColor(model.status)}`}>
                            {getStatusIcon(model.status)}
                          </div>
                          <div>
                            <p className="font-medium">{model.name}</p>
                            <p className="text-sm text-muted-foreground">{model.type} • {model.n_features} features</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(model.status)}>
                            {model.status}
                          </Badge>
                          {model.id === activeModel?.id && (
                            <Badge variant="default">Active</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Model Health & Performance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeModel && (
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Base Accuracy</span>
                          <span className="text-sm text-muted-foreground">
                            {(activeModel.performance_metrics.base_accuracy * 100).toFixed(1)}%
                          </span>
                        </div>
                        <Progress 
                          value={activeModel.performance_metrics.base_accuracy * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">High Confidence Accuracy</span>
                          <span className="text-sm text-muted-foreground">
                            {(activeModel.performance_metrics.high_confidence_accuracy * 100).toFixed(1)}%
                          </span>
                        </div>
                        <Progress 
                          value={activeModel.performance_metrics.high_confidence_accuracy * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Coverage</span>
                          <span className="text-sm text-muted-foreground">
                            {(activeModel.performance_metrics.coverage * 100).toFixed(1)}%
                          </span>
                        </div>
                        <Progress 
                          value={activeModel.performance_metrics.coverage * 100} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="models" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  Available Models
                </CardTitle>
              </CardHeader>
              <CardContent>
                {models.length > 0 ? (
                  <div className="space-y-4">
                    {models.map((model) => (
                      <div key={model.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-lg">{model.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {model.type} • {model.n_features} features • {formatFileSize(model.file_size_mb)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(model.status)}>
                              {getStatusIcon(model.status)}
                              <span className="ml-1">{model.status}</span>
                            </Badge>
                            {model.id === activeModel?.id && (
                              <Badge variant="default">Active</Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-muted-foreground">Base Accuracy</p>
                            <p className="font-semibold">{(model.performance_metrics.base_accuracy * 100).toFixed(1)}%</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">High Confidence</p>
                            <p className="font-semibold">{(model.performance_metrics.high_confidence_accuracy * 100).toFixed(1)}%</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Coverage</p>
                            <p className="font-semibold">{(model.performance_metrics.coverage * 100).toFixed(1)}%</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">AUC</p>
                            <p className="font-semibold">{model.performance_metrics.auc.toFixed(3)}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-muted-foreground">
                            <p>Registered: {formatDate(model.registered_date)}</p>
                            <p>Confidence Threshold: {model.confidence_threshold}</p>
                            <p>Required Features: {model.required_features_count}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {model.id !== activeModel?.id ? (
                              <Button 
                                onClick={() => activateModel(model.name)} 
                                size="sm"
                                disabled={model.status !== 'available'}
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Activate
                              </Button>
                            ) : (
                              <Button 
                                onClick={() => deactivateModel(model.name)} 
                                variant="outline" 
                                size="sm"
                              >
                                <Pause className="h-4 w-4 mr-2" />
                                Deactivate
                              </Button>
                            )}
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => loadFeatureImportance(model.name)}
                            >
                              <Lightbulb className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Info className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No models available</p>
                    <p className="text-sm text-muted-foreground">Upload your first model to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="explainability" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Model Explainability & Feature Importance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {featureImportance.length > 0 ? (
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg bg-blue-50">
                      <div className="flex items-start gap-3">
                        <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-blue-900">Feature Importance Analysis</p>
                          <p className="text-sm text-blue-700 mt-1">
                            Understanding which features contribute most to model predictions. Higher importance values indicate stronger influence on the model&apos;s decisions.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {featureImportance.slice(0, 10).map((feature, index) => (
                        <div key={feature.name} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-semibold text-blue-600">{index + 1}</span>
                            </div>
                            <div>
                              <p className="font-medium">{feature.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {feature.value !== undefined ? `Value: ${feature.value}` : 'Feature importance'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{(feature.importance * 100).toFixed(1)}%</p>
                            <div className="w-20 h-2 bg-gray-200 rounded-full mt-1">
                              <div 
                                className="h-2 bg-blue-600 rounded-full" 
                                style={{ width: `${feature.importance * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Lightbulb className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">Feature importance: —</p>
                    <p className="text-sm text-muted-foreground">Data not loaded yet or unavailable</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Model History & Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                {modelHistory.length > 0 ? (
                  <div className="space-y-4">
                    {modelHistory.slice(0, 10).map((entry, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mt-1">
                          {entry.event === 'model_activated' && <Play className="h-4 w-4 text-green-600" />}
                          {entry.event === 'model_rollback' && <RotateCcw className="h-4 w-4 text-orange-600" />}
                          {entry.event === 'model_trained' && <Brain className="h-4 w-4 text-blue-600" />}
                          {entry.event === 'model_deployed' && <CheckCircle className="h-4 w-4 text-green-600" />}
                          {entry.event === 'model_retired' && <Archive className="h-4 w-4 text-gray-600" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium">{entry.event.replace('_', ' ').toUpperCase()}</p>
                            <Badge variant="outline">{entry.model_name}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{formatDate(entry.timestamp)}</p>
                          {entry.details.previous_model && (
                            <p className="text-sm text-muted-foreground mt-1">
                              Previous: {entry.details.previous_model}
                            </p>
                          )}
                          {entry.details.validation_passed !== undefined && (
                            <p className="text-sm text-muted-foreground">
                              Validation: {entry.details.validation_passed ? 'Passed' : 'Failed'}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No model history available</p>
                    <p className="text-sm text-muted-foreground">Model events will appear here as they occur</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Model Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeModel ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-green-600">
                          {(activeModel.performance_metrics.base_accuracy * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-muted-foreground">Base Accuracy</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">
                          {(activeModel.performance_metrics.high_confidence_accuracy * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-muted-foreground">High Confidence Accuracy</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">
                          {(activeModel.performance_metrics.coverage * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-muted-foreground">Coverage</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-orange-600">
                          {activeModel.performance_metrics.auc.toFixed(3)}
                        </p>
                        <p className="text-sm text-muted-foreground">AUC Score</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Model Configuration</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Model Type</p>
                          <p className="font-semibold">{activeModel.type}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Features</p>
                          <p className="font-semibold">{activeModel.n_features}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Estimators</p>
                          <p className="font-semibold">{activeModel.n_estimators}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Confidence Threshold</p>
                          <p className="font-semibold">{activeModel.confidence_threshold}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Objective</p>
                          <p className="font-semibold">{activeModel.objective}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">File Size</p>
                          <p className="font-semibold">{formatFileSize(activeModel.file_size_mb)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No active model</p>
                    <p className="text-sm text-muted-foreground">Activate a model to view performance metrics</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </section>

      {/* Upload Dialog */}
      {showUpload && (
        <ModelUploadDialog
          onUpload={handleModelUpload}
          onCancel={() => setShowUpload(false)}
        />
      )}
    </div>
  );
}
