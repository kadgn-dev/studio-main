"use client"

import React, { useState, useEffect } from 'react';

import { 
  Brain, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  Target, 
  Zap, 
  BarChart3,
  Play
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  botModelLoaderService 
} from '@/services/bot-model-loader-service';

import ModelExplainabilityWidget from './model-explainability-widget';

import type { 
  ModelInfo, 
  ModelPredictionResult 
} from '@/services/bot-model-loader-service';


export default function CurrentModelDisplay() {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [lastPrediction, setLastPrediction] = useState<ModelPredictionResult | null>(null);
  const [featureImportance, setFeatureImportance] = useState<{ features: string[]; importance: number[] } | null>(null);

  useEffect(() => {
    loadCurrentModel();
    
    // Subscribe to model events
    const unsubscribeModelLoaded = botModelLoaderService.subscribe('model_loaded', (data: any) => {
      setModelInfo(data.info);
      setIsModelLoaded(true);
      loadFeatureImportance();
    });

    const unsubscribePrediction = botModelLoaderService.subscribe('prediction_made', (result: ModelPredictionResult) => {
      setLastPrediction(result);
    });

    return () => {
      unsubscribeModelLoaded();
      unsubscribePrediction();
    };
  }, []);

  const loadCurrentModel = async () => {
    setIsLoading(true);
    try {
      const result = await botModelLoaderService.loadCurrentModel();
      if (result) {
        setModelInfo(result.info);
        setIsModelLoaded(true);
        // Load feature importance immediately after model is loaded
        const importance = await botModelLoaderService.getFeatureImportance();
        setFeatureImportance(importance);
        console.log('Model and feature importance loaded:', { model: result.info.name, importance: importance ? 'Yes' : 'No' });
      }
    } catch (error) {
      console.error('Failed to load current model:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFeatureImportance = async () => {
    try {
      const importance = await botModelLoaderService.getFeatureImportance();
      setFeatureImportance(importance);
    } catch (error) {
      console.error('Failed to load feature importance:', error);
    }
  };

  const makeTestPrediction = async () => {
    if (!modelInfo) return;
    
    try {
      // Generate random features for testing
      const testFeatures = Array.from({ length: modelInfo.n_features }, () => Math.random());
      const result = await botModelLoaderService.makePrediction(testFeatures);
      if (result) {
        setLastPrediction(result);
      }
    } catch (error) {
      console.error('Failed to make test prediction:', error);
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
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'training': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Current Model Status</h1>
          <p className="text-muted-foreground text-base">
            Real-time model information loaded from the bot engine
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={makeTestPrediction} disabled={!isModelLoaded} variant="outline">
            <Play className="h-4 w-4 mr-2" />
            Test Prediction
          </Button>
          <Button onClick={loadCurrentModel} variant="outline" size="sm" disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Reload Model
          </Button>
        </div>
      </div>

      {/* Model Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className={`${isModelLoaded ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isModelLoaded ? <CheckCircle className="h-5 w-5 text-green-600" /> : <AlertTriangle className="h-5 w-5 text-red-600" />}
              Model Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Loaded</span>
                <Badge variant={isModelLoaded ? "default" : "destructive"}>
                  {isModelLoaded ? "Yes" : "No"}
                </Badge>
              </div>
              {modelInfo && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge className={getStatusColor(modelInfo.status)}>
                      {modelInfo.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Type</span>
                    <span className="font-semibold">{modelInfo.type}</span>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Model Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            {modelInfo ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Name</span>
                  <span className="font-semibold text-sm">{modelInfo.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Features</span>
                  <span className="font-semibold">{modelInfo.n_features}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Estimators</span>
                  <span className="font-semibold">{modelInfo.n_estimators}</span>
                </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">File Size</span>
                    <span className="font-semibold">{formatFileSize(modelInfo.file_size_mb)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Format</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      .pkl
                    </Badge>
                  </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No model information available</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {modelInfo ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Base Accuracy</span>
                  <span className="font-semibold">{(modelInfo.performance_metrics.base_accuracy * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">High Confidence</span>
                  <span className="font-semibold">{(modelInfo.performance_metrics.high_confidence_accuracy * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Coverage</span>
                  <span className="font-semibold">{(modelInfo.performance_metrics.coverage * 100).toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">AUC</span>
                  <span className="font-semibold">{modelInfo.performance_metrics.auc.toFixed(3)}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No performance data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Model Details */}
      {modelInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Model Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Configuration</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Confidence Threshold</span>
                      <span className="font-semibold">{modelInfo.confidence_threshold}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Registered Date</span>
                      <span className="font-semibold">{formatDate(modelInfo.registered_date)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">File Path</span>
                      <span className="font-semibold text-sm">{modelInfo.file_path}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Model Class</span>
                      <span className="font-semibold text-sm">{modelInfo.model_class}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Objective</span>
                      <span className="font-semibold text-sm">{modelInfo.objective}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Required Features</h3>
                  <div className="max-h-32 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-1">
                      {modelInfo.required_features.slice(0, 10).map((feature, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                      {modelInfo.required_features.length > 10 && (
                        <Badge variant="outline" className="text-xs">
                          +{modelInfo.required_features.length - 10} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feature Importance */}
      {featureImportance && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Top Feature Importance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {featureImportance.features.slice(0, 10).map((feature, index) => (
                <div key={feature} className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-600">
                      {index + 1}
                    </span>
                    <span className="font-medium text-sm">{feature}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{(featureImportance.importance[index] * 100).toFixed(1)}%</span>
                    <div className="w-16 h-2 bg-gray-200 rounded-full">
                      <div 
                        className="h-2 bg-blue-600 rounded-full" 
                        style={{ width: `${Math.min(featureImportance.importance[index] * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Last Prediction */}
      {lastPrediction && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Last Test Prediction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 border rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{lastPrediction.prediction}</p>
                <p className="text-sm text-muted-foreground">Prediction</p>
              </div>
              <div className="text-center p-3 border rounded-lg">
                <p className="text-2xl font-bold text-green-600">{(lastPrediction.confidence * 100).toFixed(1)}%</p>
                <p className="text-sm text-muted-foreground">Confidence</p>
              </div>
              <div className="text-center p-3 border rounded-lg">
                <p className="text-2xl font-bold text-purple-600">
                  {lastPrediction.high_confidence ? 'Yes' : 'No'}
                </p>
                <p className="text-sm text-muted-foreground">High Confidence</p>
              </div>
              <div className="text-center p-3 border rounded-lg">
                <p className="text-2xl font-bold text-orange-600">{lastPrediction.inference_time_ms.toFixed(1)}ms</p>
                <p className="text-sm text-muted-foreground">Inference Time</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Model Explainability */}
      {modelInfo && (
        <ModelExplainabilityWidget 
          modelName={modelInfo.name}
          signalId={lastPrediction ? `signal_${Date.now()}` : undefined}
          className="mt-6"
        />
      )}
    </div>
  );
}
