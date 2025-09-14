"use client"

import React, { useState, useEffect } from 'react';

import { 
  Lightbulb, 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Info, 
  Brain, 
  Target,
  Zap,
  Shield,
  AlertTriangle,
  CheckCircle,
  Activity,
  RefreshCw
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  botModelLoaderService
} from '@/services/bot-model-loader-service';

interface ModelExplainabilityWidgetProps {
  modelName?: string;
  signalId?: string;
  className?: string;
}

export default function ModelExplainabilityWidget({ 
  modelName, 
  signalId, 
  className 
}: ModelExplainabilityWidgetProps) {
  const [featureImportance, setFeatureImportance] = useState<{ features: string[]; importance: number[] } | null>(null);
  const [modelExplanation, setModelExplanation] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (modelName) {
      loadFeatureImportance(modelName);
    }
    if (signalId) {
      loadModelExplanation(signalId);
    }
  }, [modelName, signalId]);

  const loadFeatureImportance = async (model: string) => {
    setLoading(true);
    try {
      console.log('Loading feature importance for model:', model);
      const importance = await botModelLoaderService.getFeatureImportance();
      console.log('Feature importance loaded:', importance);
      setFeatureImportance(importance);
    } catch (error) {
      console.error('Failed to load feature importance:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadModelExplanation = async (signal: string) => {
    setLoading(true);
    try {
      // Generate test features for explanation
      const testFeatures = Array.from({ length: 299 }, () => Math.random());
      const explanation = await botModelLoaderService.getModelExplainability(testFeatures, signal);
      setModelExplanation(explanation);
    } catch (error) {
      console.error('Failed to load model explanation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (modelName) loadFeatureImportance(modelName);
    if (signalId) loadModelExplanation(signalId);
  };

  const getFeatureIcon = (featureName: string) => {
    if (featureName.includes('confluence')) return <Target className="h-4 w-4" />;
    if (featureName.includes('momentum')) return <TrendingUp className="h-4 w-4" />;
    if (featureName.includes('liquidity')) return <Zap className="h-4 w-4" />;
    if (featureName.includes('pattern')) return <Brain className="h-4 w-4" />;
    if (featureName.includes('structure')) return <Shield className="h-4 w-4" />;
    if (featureName.includes('rsi')) return <Activity className="h-4 w-4" />;
    if (featureName.includes('atr')) return <BarChart3 className="h-4 w-4" />;
    return <Info className="h-4 w-4" />;
  };

  const getContributionColor = (contribution: number) => {
    if (contribution > 0) return 'text-green-600';
    if (contribution < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getContributionIcon = (contribution: number) => {
    if (contribution > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (contribution < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Model Explainability
          </h2>
          <p className="text-sm text-muted-foreground">
            Understanding model decisions through feature importance and SHAP analysis
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline" size="sm" disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Model Explanation Summary */}
      {modelExplanation && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <Brain className="h-5 w-5" />
              Prediction Explanation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Prediction</p>
                <p className="text-lg font-bold">{modelExplanation.prediction}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Confidence</p>
                <p className="text-lg font-bold">{(modelExplanation.confidence * 100).toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Model Type</p>
                <p className="text-lg font-bold">{modelExplanation.model_type}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Inference Time</p>
                <p className="text-lg font-bold">{modelExplanation.inference_time_ms.toFixed(1)}ms</p>
              </div>
            </div>
            {modelExplanation.drift_score && (
              <div className="mt-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium">Drift Score</span>
                  <Badge variant={modelExplanation.drift_score > 0.5 ? "destructive" : "secondary"}>
                    {modelExplanation.drift_score.toFixed(3)}
                  </Badge>
                </div>
                <Progress value={modelExplanation.drift_score * 100} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Feature Importance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Feature Importance Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          {featureImportance && featureImportance.features.length > 0 ? (
            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-green-50">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900">Feature Importance Insights</p>
                    <p className="text-sm text-green-700 mt-1">
                      The model uses {featureImportance.features.length} features to make predictions. 
                      Higher importance values indicate stronger influence on model decisions.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                {featureImportance.features.slice(0, 15).map((featureName, index) => (
                  <div key={featureName} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-sm font-semibold text-blue-600">{index + 1}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {getFeatureIcon(featureName)}
                        <div>
                          <p className="font-medium">{featureName.replace(/_/g, ' ').toUpperCase()}</p>
                          <p className="text-sm text-muted-foreground">Feature importance</p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{(featureImportance.importance[index] * 100).toFixed(1)}%</p>
                      <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                        <div 
                          className="h-2 bg-blue-600 rounded-full transition-all duration-300" 
                          style={{ width: `${Math.min(featureImportance.importance[index] * 100, 100)}%` }}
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

      {/* Top Contributing Features */}
      {modelExplanation?.top_features && modelExplanation.top_features.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Top Contributing Features for This Prediction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {modelExplanation.top_features.slice(0, 10).map((feature: any, index: number) => (
                <div key={feature.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                      <span className="text-sm font-semibold text-purple-600">{index + 1}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getFeatureIcon(feature.name)}
                      <div>
                        <p className="font-medium">{feature.name.replace(/_/g, ' ').toUpperCase()}</p>
                        <p className="text-sm text-muted-foreground">
                          {feature.value !== undefined ? `Value: ${feature.value}` : 'Contribution to prediction'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {feature.contribution !== undefined && (
                      <div className="flex items-center gap-1">
                        {getContributionIcon(feature.contribution)}
                        <span className={`text-sm font-medium ${getContributionColor(feature.contribution)}`}>
                          {feature.contribution > 0 ? '+' : ''}{feature.contribution.toFixed(3)}
                        </span>
                      </div>
                    )}
                    <div className="text-right">
                      <p className="font-semibold">{(feature.importance * 100).toFixed(1)}%</p>
                      <div className="w-20 h-2 bg-gray-200 rounded-full mt-1">
                        <div 
                          className="h-2 bg-purple-600 rounded-full" 
                          style={{ width: `${Math.min(feature.importance * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Explainability Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Explainability Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg bg-blue-50">
              <div className="flex items-start gap-3">
                <Brain className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900">Model Transparency</p>
                  <p className="text-sm text-blue-700 mt-1">
                    This model provides full explainability through feature importance analysis, 
                    allowing you to understand exactly which factors influence trading decisions.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg bg-green-50">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-900">Risk Management</p>
                  <p className="text-sm text-green-700 mt-1">
                    Feature importance helps identify which market conditions the model relies on most, 
                    enabling better risk assessment and model validation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

