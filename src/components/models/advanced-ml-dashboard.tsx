"use client"

import React, { useState, useEffect } from 'react';

import { 
  Brain, 
  Upload, 
  Play, 
  BarChart3,
  Activity,
  CheckCircle,
  XCircle,
  AlertCircle,
  Target,
  RefreshCw,
  TestTube,
  GitCompare,
  Layers,
  Clock
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useAppState } from '@/hooks/use-app-state';
import { advancedMLService } from '@/services/advanced-ml-service';

import type { MLModel, ModelPerformance, ABTest, BenchmarkResult, Feature, ModelDeployment, MLHealth } from '@/services/advanced-ml-service';

export default function AdvancedMLDashboard() {
  const { state } = useAppState();
  const { analytics } = state;

  // State management
  const [models, setModels] = useState<MLModel[]>([]);
  const [performance, setPerformance] = useState<ModelPerformance[]>([]);
  const [abTests, setABTests] = useState<ABTest[]>([]);
  const [benchmarks, setBenchmarks] = useState<BenchmarkResult[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [deployments, setDeployments] = useState<ModelDeployment[]>([]);
  const [health, setHealth] = useState<MLHealth | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showModelDialog, setShowModelDialog] = useState(false);
  const [showABTestDialog, setShowABTestDialog] = useState(false);
  const [showFeatureDialog, setShowFeatureDialog] = useState(false);

  // Form states
  const [newModel, setNewModel] = useState({
    model_type: 'xgboost',
    model_name: '',
    description: '',
    tags: [] as string[],
    hyperparameters: {} as Record<string, any>
  });

  const [newABTest, setNewABTest] = useState({
    model_a_id: '',
    model_b_id: '',
    test_name: '',
    test_type: 'comprehensive',
    traffic_split: 0.5,
    min_sample_size: 1000,
    max_duration_hours: 24
  });

  const [newFeature, setNewFeature] = useState({
    feature_name: '',
    feature_type: 'numerical',
    description: '',
    data_type: 'float',
    tags: [] as string[],
    dependencies: [] as string[]
  });

  console.log('AdvancedMLDashboard mounted, analytics:', analytics);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribeModels = advancedMLService.subscribe('models_updated', setModels);
    const unsubscribePerformance = advancedMLService.subscribe('performance_updated', setPerformance);
    const unsubscribeABTests = advancedMLService.subscribe('ab_tests_updated', setABTests);
    const unsubscribeBenchmarks = advancedMLService.subscribe('benchmarks_updated', setBenchmarks);
    const unsubscribeFeatures = advancedMLService.subscribe('features_updated', setFeatures);
    const unsubscribeDeployments = advancedMLService.subscribe('deployments_updated', setDeployments);
    const unsubscribeHealth = advancedMLService.subscribe('health_updated', setHealth);

    return () => {
      unsubscribeModels();
      unsubscribePerformance();
      unsubscribeABTests();
      unsubscribeBenchmarks();
      unsubscribeFeatures();
      unsubscribeDeployments();
      unsubscribeHealth();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        advancedMLService.getModels(),
        advancedMLService.getFeatures(),
        advancedMLService.getDeployments(),
        advancedMLService.getMLHealth()
      ]);
    } catch (error) {
      console.error('Failed to load ML data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const handleRegisterModel = async () => {
    try {
      setLoading(true);
      await advancedMLService.registerModel(newModel);
      setShowModelDialog(false);
      setNewModel({
        model_type: 'xgboost',
        model_name: '',
        description: '',
        tags: [],
        hyperparameters: {}
      });
    } catch (error) {
      console.error('Failed to register model:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrainModel = async (modelId: string) => {
    try {
      setLoading(true);
      await advancedMLService.trainModel(modelId);
    } catch (error) {
      console.error('Failed to train model:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBenchmarkModels = async (modelIds: string[]) => {
    try {
      setLoading(true);
      await advancedMLService.benchmarkModels(modelIds);
    } catch (error) {
      console.error('Failed to benchmark models:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateABTest = async () => {
    try {
      setLoading(true);
      await advancedMLService.createABTest(newABTest);
      setShowABTestDialog(false);
      setNewABTest({
        model_a_id: '',
        model_b_id: '',
        test_name: '',
        test_type: 'comprehensive',
        traffic_split: 0.5,
        min_sample_size: 1000,
        max_duration_hours: 24
      });
    } catch (error) {
      console.error('Failed to create A/B test:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterFeature = async () => {
    try {
      setLoading(true);
      await advancedMLService.registerFeature(newFeature);
      setShowFeatureDialog(false);
      setNewFeature({
        feature_name: '',
        feature_type: 'numerical',
        description: '',
        data_type: 'float',
        tags: [],
        dependencies: []
      });
    } catch (error) {
      console.error('Failed to register feature:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeployModel = async (modelId: string) => {
    try {
      setLoading(true);
      await advancedMLService.deployModel(modelId);
    } catch (error) {
      console.error('Failed to deploy model:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSelectModel = async () => {
    try {
      setLoading(true);
      const result = await advancedMLService.autoSelectModel();
      console.log('Auto-selected model:', result);
    } catch (error) {
      console.error('Failed to auto-select model:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'trained':
      case 'deployed':
      case 'healthy':
        return 'bg-green-500';
      case 'training':
      case 'evaluating':
        return 'bg-yellow-500';
      case 'error':
      case 'critical':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'trained':
      case 'deployed':
      case 'healthy':
        return <CheckCircle className="h-4 w-4" />;
      case 'training':
      case 'evaluating':
        return <Clock className="h-4 w-4" />;
      case 'error':
      case 'critical':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Advanced ML Management</h1>
          <p className="text-muted-foreground">
            Comprehensive ML model management, benchmarking, and A/B testing
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleAutoSelectModel} disabled={loading}>
            <Target className="h-4 w-4 mr-2" />
            Auto-Select Best Model
          </Button>
        </div>
      </div>

      {/* Health Status */}
      {health && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              ML System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{health.metrics.total_models}</div>
                <div className="text-sm text-muted-foreground">Total Models</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{health.metrics.trained_models}</div>
                <div className="text-sm text-muted-foreground">Trained Models</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{health.metrics.deployed_models}</div>
                <div className="text-sm text-muted-foreground">Deployed Models</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{health.metrics.total_features}</div>
                <div className="text-sm text-muted-foreground">Features</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="benchmarking">Benchmarking</TabsTrigger>
          <TabsTrigger value="ab-testing">A/B Testing</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="deployments">Deployments</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Models Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  Models
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Models</span>
                    <span className="font-bold">{models.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Trained</span>
                    <span className="font-bold">{models.filter(m => m.status === 'trained').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Deployed</span>
                    <span className="font-bold">{models.filter(m => m.status === 'deployed').length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Avg Accuracy</span>
                    <span className="font-bold">
                      {performance.length > 0 
                        ? (performance.reduce((sum, p) => sum + p.accuracy, 0) / performance.length).toFixed(3)
                        : 'N/A'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Latency</span>
                    <span className="font-bold">
                      {performance.length > 0 
                        ? (performance.reduce((sum, p) => sum + p.latency_p95, 0) / performance.length).toFixed(1) + 'ms'
                        : 'N/A'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Healthy Models</span>
                    <span className="font-bold">
                      {performance.filter(p => p.health_status === 'healthy').length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* A/B Tests Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TestTube className="h-5 w-5 mr-2" />
                  A/B Tests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Tests</span>
                    <span className="font-bold">{abTests.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Running</span>
                    <span className="font-bold">{abTests.filter(t => t.status === 'running').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Completed</span>
                    <span className="font-bold">{abTests.filter(t => t.status === 'completed').length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Models Tab */}
        <TabsContent value="models" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">ML Models</h2>
            <Button onClick={() => setShowModelDialog(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Register New Model
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {models.map((model) => (
              <Card key={model.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <Badge className={getStatusColor(model.status)}>
                      {getStatusIcon(model.status)}
                      <span className="ml-1">{model.status}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="font-medium">{model.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Accuracy:</span>
                      <span className="font-medium">{(model.accuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>F1 Score:</span>
                      <span className="font-medium">{model.f1_score.toFixed(3)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Latency:</span>
                      <span className="font-medium">{model.latency_p95.toFixed(1)}ms</span>
                    </div>
                    <div className="flex space-x-2 mt-4">
                      <Button 
                        size="sm" 
                        onClick={() => handleTrainModel(model.id)}
                        disabled={loading}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Train
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDeployModel(model.id)}
                        disabled={loading || model.status !== 'trained'}
                      >
                        <Upload className="h-3 w-3 mr-1" />
                        Deploy
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Benchmarking Tab */}
        <TabsContent value="benchmarking" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Model Benchmarking</h2>
            <Button 
              onClick={() => handleBenchmarkModels(models.map(m => m.id))}
              disabled={loading || models.length < 2}
            >
              <GitCompare className="h-4 w-4 mr-2" />
              Benchmark All Models
            </Button>
          </div>

          <div className="space-y-4">
            {benchmarks.map((benchmark) => (
              <Card key={benchmark.benchmark_id}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Benchmark Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Winner:</span>
                      <Badge className="bg-green-500">{benchmark.winner}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Models Compared:</span>
                      <span>{benchmark.models_compared.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Completed:</span>
                      <span>{benchmark.completed ? 'Yes' : 'No'}</span>
                    </div>
                    {benchmark.recommendations.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Recommendations:</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {benchmark.recommendations.map((rec, index) => (
                            <li key={index} className="text-sm text-muted-foreground">{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* A/B Testing Tab */}
        <TabsContent value="ab-testing" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">A/B Testing</h2>
            <Button onClick={() => setShowABTestDialog(true)}>
              <TestTube className="h-4 w-4 mr-2" />
              Create A/B Test
            </Button>
          </div>

          <div className="space-y-4">
            {abTests.map((test) => (
              <Card key={test.test_id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{test.test_name}</CardTitle>
                    <Badge className={getStatusColor(test.status)}>
                      {getStatusIcon(test.status)}
                      <span className="ml-1">{test.status}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Model A:</span>
                      <span className="font-medium">{test.model_a}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Model B:</span>
                      <span className="font-medium">{test.model_b}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Progress:</span>
                      <span className="font-medium">{test.progress_percentage.toFixed(1)}%</span>
                    </div>
                    <Progress value={test.progress_percentage} className="w-full" />
                    {test.winner && (
                      <div className="flex justify-between">
                        <span>Winner:</span>
                        <Badge className="bg-green-500">{test.winner}</Badge>
                      </div>
                    )}
                    {test.is_significant !== undefined && (
                      <div className="flex justify-between">
                        <span>Significant:</span>
                        <span className={test.is_significant ? 'text-green-600' : 'text-red-600'}>
                          {test.is_significant ? 'Yes' : 'No'}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Feature Store</h2>
            <Button onClick={() => setShowFeatureDialog(true)}>
              <Layers className="h-4 w-4 mr-2" />
              Register Feature
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => (
              <Card key={feature.feature_id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{feature.feature_name}</CardTitle>
                    <Badge className={getStatusColor(feature.status)}>
                      {feature.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="font-medium">{feature.feature_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Data Type:</span>
                      <span className="font-medium">{feature.data_type}</span>
                    </div>
                    {feature.quality_score && (
                      <div className="flex justify-between">
                        <span>Quality:</span>
                        <span className="font-medium">{(feature.quality_score * 100).toFixed(1)}%</span>
                      </div>
                    )}
                    <div className="text-sm text-muted-foreground">
                      {feature.description}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Deployments Tab */}
        <TabsContent value="deployments" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Model Deployments</h2>
          </div>

          <div className="space-y-4">
            {deployments.map((deployment) => (
              <Card key={deployment.deployment_id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{deployment.model_name}</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(deployment.status)}>
                        {getStatusIcon(deployment.status)}
                        <span className="ml-1">{deployment.status}</span>
                      </Badge>
                      <Badge variant="outline">
                        {deployment.traffic_percentage}% traffic
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Model ID:</span>
                      <span className="font-medium">{deployment.model_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Health Status:</span>
                      <Badge className={getStatusColor(deployment.health_status)}>
                        {deployment.health_status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Deployed At:</span>
                      <span className="font-medium">
                        {new Date(deployment.deployed_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Model Registration Dialog */}
      {showModelDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Register New Model</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="model-type">Model Type</Label>
                <Select value={newModel.model_type} onValueChange={(value) => setNewModel({...newModel, model_type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="xgboost">XGBoost</SelectItem>
                    <SelectItem value="lightgbm">LightGBM</SelectItem>
                    <SelectItem value="catboost">CatBoost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="model-name">Model Name</Label>
                <Input
                  id="model-name"
                  value={newModel.model_name}
                  onChange={(e) => setNewModel({...newModel, model_name: e.target.value})}
                  placeholder="Enter model name"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newModel.description}
                  onChange={(e) => setNewModel({...newModel, description: e.target.value})}
                  placeholder="Enter model description"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowModelDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleRegisterModel} disabled={loading}>
                  Register Model
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* A/B Test Creation Dialog */}
      {showABTestDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create A/B Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="test-name">Test Name</Label>
                <Input
                  id="test-name"
                  value={newABTest.test_name}
                  onChange={(e) => setNewABTest({...newABTest, test_name: e.target.value})}
                  placeholder="Enter test name"
                />
              </div>
              <div>
                <Label htmlFor="model-a">Model A</Label>
                <Select value={newABTest.model_a_id} onValueChange={(value) => setNewABTest({...newABTest, model_a_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Model A" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((model) => (
                      <SelectItem key={model.id} value={model.id}>{model.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="model-b">Model B</Label>
                <Select value={newABTest.model_b_id} onValueChange={(value) => setNewABTest({...newABTest, model_b_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Model B" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((model) => (
                      <SelectItem key={model.id} value={model.id}>{model.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="traffic-split">Traffic Split</Label>
                <div className="flex items-center space-x-2">
                  <Slider
                    value={[newABTest.traffic_split * 100]}
                    onValueChange={([value]) => setNewABTest({...newABTest, traffic_split: value / 100})}
                    max={100}
                    step={1}
                    className="flex-1"
                  />
                  <span className="text-sm text-muted-foreground w-12">
                    {Math.round(newABTest.traffic_split * 100)}%
                  </span>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowABTestDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateABTest} disabled={loading}>
                  Create A/B Test
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Feature Registration Dialog */}
      {showFeatureDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Register Feature</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="feature-name">Feature Name</Label>
                <Input
                  id="feature-name"
                  value={newFeature.feature_name}
                  onChange={(e) => setNewFeature({...newFeature, feature_name: e.target.value})}
                  placeholder="Enter feature name"
                />
              </div>
              <div>
                <Label htmlFor="feature-type">Feature Type</Label>
                <Select value={newFeature.feature_type} onValueChange={(value) => setNewFeature({...newFeature, feature_type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="numerical">Numerical</SelectItem>
                    <SelectItem value="categorical">Categorical</SelectItem>
                    <SelectItem value="text">Text</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="data-type">Data Type</Label>
                <Select value={newFeature.data_type} onValueChange={(value) => setNewFeature({...newFeature, data_type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="float">Float</SelectItem>
                    <SelectItem value="int">Integer</SelectItem>
                    <SelectItem value="str">String</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="feature-description">Description</Label>
                <Textarea
                  id="feature-description"
                  value={newFeature.description}
                  onChange={(e) => setNewFeature({...newFeature, description: e.target.value})}
                  placeholder="Enter feature description"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowFeatureDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleRegisterFeature} disabled={loading}>
                  Register Feature
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
