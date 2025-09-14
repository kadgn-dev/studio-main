"use client"

import React, { useState, useEffect } from 'react';

import { 
  Brain, 
  Upload, 
  Play, 
  Pause, 
  BarChart3,
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Shield,
  Target,
  Database,
  RefreshCw,
  Settings,
  Info
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';
import { simpleModelService } from '@/services/simple-model-service';

import ModelUploadDialog from './model-upload-dialog';

interface ModelInfo {
  id: string;
  name: string;
  type: string;
  version: string;
  status: 'active' | 'inactive' | 'training' | 'validating';
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  createdAt: string;
  lastUsed: string;
  usageCount: number;
  fileSize: number;
  fileFormat?: 'pkl' | 'joblib' | 'onnx' | 'h5';
  isActive: boolean;
}

export default function ModelManagementDashboard() {
  const { state } = useAppState();
  const { analytics } = state;
  
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showUpload, setShowUpload] = useState(false);

  console.log('ModelManagementDashboard mounted, analytics:', analytics);

  useEffect(() => {
    loadModels();
    
    // Subscribe to real-time updates
    const unsubscribeModels = simpleModelService.subscribe('models_updated', (data: ModelInfo[]) => {
      setModels(data);
    });

    return () => {
      unsubscribeModels();
    };
  }, []);

  const loadModels = async () => {
    setLoading(true);
    try {
      const modelsData = await simpleModelService.getModels();
      setModels(modelsData);
      console.log('Models loaded:', modelsData.length);
    } catch (error) {
      console.error('Failed to load models:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadModels();
  };

  const handleModelUpload = async (uploadData: any) => {
    try {
      const newModel = await simpleModelService.uploadModel({
        name: uploadData.name,
        type: uploadData.type,
        version: uploadData.version,
        fileSize: uploadData.fileSize / (1024 * 1024) // Convert to MB
      });
      
      setModels(prev => [newModel, ...prev]);
      setShowUpload(false);
      console.log('New model uploaded:', newModel);
    } catch (error) {
      console.error('Failed to upload model:', error);
    }
  };

  const activateModel = async (modelId: string) => {
    try {
      const success = await simpleModelService.activateModel(modelId);
      if (success) {
        await loadModels(); // Refresh the models list
        console.log('Model activated:', modelId);
      }
    } catch (error) {
      console.error('Failed to activate model:', error);
    }
  };

  const deactivateModel = async (modelId: string) => {
    try {
      const success = await simpleModelService.deactivateModel(modelId);
      if (success) {
        await loadModels(); // Refresh the models list
        console.log('Model deactivated:', modelId);
      }
    } catch (error) {
      console.error('Failed to deactivate model:', error);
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
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'training': return 'bg-blue-100 text-blue-800';
      case 'validating': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'inactive': return <XCircle className="h-4 w-4" />;
      case 'training': return <Activity className="h-4 w-4" />;
      case 'validating': return <AlertTriangle className="h-4 w-4" />;
      default: return <XCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Model Management</h1>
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
          Manage ML models, versions, and lifecycle operations. Upload, activate, and monitor model performance.
        </p>
      </div>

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
              {models.filter(m => m.status === 'active').length} active
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Models</p>
                <p className="text-2xl font-bold">{models.filter(m => m.isActive).length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Currently running
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Predictions</p>
                <p className="text-2xl font-bold">
                  {models.reduce((sum, model) => sum + model.usageCount, 0).toLocaleString()}
                </p>
              </div>
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              All time usage
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Accuracy</p>
                <p className="text-2xl font-bold">
                  {models.length > 0 
                    ? `${(models.reduce((sum, model) => sum + model.accuracy, 0) / models.length * 100).toFixed(1)}%`
                    : '0%'
                  }
                </p>
              </div>
              <Target className="h-8 w-8 text-orange-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Across all models
            </p>
          </Card>
        </div>
      </section>

      {/* Model Management Tabs */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Brain className="h-5 w-5" />
          Model Management
        </h2>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
              <span className="sm:hidden">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="models" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">Models</span>
              <span className="sm:hidden">Models</span>
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Performance</span>
              <span className="sm:hidden">Perf</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
              <span className="sm:hidden">Settings</span>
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
                            <p className="text-sm text-muted-foreground">{model.type} v{model.version}</p>
                          </div>
                        </div>
                        <Badge variant={model.isActive ? "default" : "secondary"}>
                          {model.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Model Health
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {models.filter(m => m.isActive).map((model) => (
                      <div key={model.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{model.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {model.accuracy ? `${(model.accuracy * 100).toFixed(1)}%` : 'N/A'}
                          </span>
                        </div>
                        <Progress 
                          value={model.accuracy ? model.accuracy * 100 : 0} 
                          className="h-2"
                        />
                      </div>
                    ))}
                  </div>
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
                              {model.type} • Version {model.version} • {formatFileSize(model.fileSize)}
                              {model.fileFormat && ` • ${model.fileFormat.toUpperCase()}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(model.status)}>
                              {getStatusIcon(model.status)}
                              <span className="ml-1">{model.status}</span>
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-muted-foreground">Accuracy</p>
                            <p className="font-semibold">{model.accuracy ? `${(model.accuracy * 100).toFixed(1)}%` : 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Precision</p>
                            <p className="font-semibold">{model.precision ? `${(model.precision * 100).toFixed(1)}%` : 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Recall</p>
                            <p className="font-semibold">{model.recall ? `${(model.recall * 100).toFixed(1)}%` : 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">F1 Score</p>
                            <p className="font-semibold">{model.f1Score ? `${(model.f1Score * 100).toFixed(1)}%` : 'N/A'}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-muted-foreground">
                            <p>Created: {formatDate(model.createdAt)}</p>
                            <p>Last used: {model.lastUsed === 'Never' ? 'Never' : formatDate(model.lastUsed)}</p>
                            <p>Usage count: {model.usageCount.toLocaleString()}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {model.isActive ? (
                              <Button 
                                onClick={() => deactivateModel(model.id)} 
                                variant="outline" 
                                size="sm"
                              >
                                <Pause className="h-4 w-4 mr-2" />
                                Deactivate
                              </Button>
                            ) : (
                              <Button 
                                onClick={() => activateModel(model.id)} 
                                size="sm"
                                disabled={model.status === 'training'}
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Activate
                              </Button>
                            )}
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

          <TabsContent value="performance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Model Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {models.filter(m => m.usageCount > 0).map((model) => (
                    <div key={model.id} className="border rounded-lg p-4">
                      <h3 className="font-semibold mb-3">{model.name}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">
                            {model.accuracy ? `${(model.accuracy * 100).toFixed(1)}%` : 'N/A'}
                          </p>
                          <p className="text-sm text-muted-foreground">Accuracy</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-600">
                            {model.precision ? `${(model.precision * 100).toFixed(1)}%` : 'N/A'}
                          </p>
                          <p className="text-sm text-muted-foreground">Precision</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-600">
                            {model.recall ? `${(model.recall * 100).toFixed(1)}%` : 'N/A'}
                          </p>
                          <p className="text-sm text-muted-foreground">Recall</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-orange-600">
                            {model.f1Score ? `${(model.f1Score * 100).toFixed(1)}%` : 'N/A'}
                          </p>
                          <p className="text-sm text-muted-foreground">F1 Score</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Model Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-blue-50">
                    <div className="flex items-start gap-3">
                      <Settings className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-blue-900">Model Configuration</p>
                        <p className="text-sm text-blue-700 mt-1">
                          Configure model parameters, training settings, and deployment options.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg bg-green-50">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-900">Auto-Update</p>
                        <p className="text-sm text-green-700 mt-1">
                          Models are automatically updated when new versions are available.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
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