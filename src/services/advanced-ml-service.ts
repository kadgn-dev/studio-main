/**
 * Advanced ML Service
 * NeuraTradic Bot Engine - Studio
 * 
 * This service provides comprehensive integration with the advanced ML components
 * including model management, benchmarking, A/B testing, and feature store operations.
 */

import { BehaviorSubject } from 'rxjs';

// Types for ML components
export interface MLModel {
  id: string;
  name: string;
  type: string;
  version: string;
  status: 'training' | 'trained' | 'deployed' | 'evaluating' | 'retired' | 'error';
  accuracy: number;
  f1_score: number;
  latency_p95: number;
  memory_usage_mb: number;
  created_at: string;
  updated_at: string;
  hyperparameters: Record<string, any>;
  feature_names: string[];
  performance_metrics: Record<string, number>;
}

export interface ModelPerformance {
  model_id: string;
  model_name: string;
  accuracy: number;
  f1_score: number;
  latency_p95: number;
  memory_usage_mb: number;
  health_status: string;
  performance_trend: string;
  last_updated: string;
}

export interface ABTest {
  test_id: string;
  test_name: string;
  model_a: string;
  model_b: string;
  status: 'draft' | 'running' | 'completed' | 'paused' | 'cancelled';
  winner?: string;
  is_significant?: boolean;
  progress_percentage: number;
  samples_processed: number;
  created_at: string;
  completed_at?: string;
}

export interface BenchmarkResult {
  benchmark_id: string;
  models_compared: string[];
  winner: string;
  performance_differences: Record<string, Record<string, number>>;
  statistical_significance: Record<string, boolean>;
  recommendations: string[];
  completed: boolean;
  timestamp: string;
}

export interface Feature {
  feature_id: string;
  feature_name: string;
  feature_type: string;
  description: string;
  data_type: string;
  status: 'active' | 'deprecated' | 'experimental' | 'archived';
  created_at: string;
  updated_at: string;
  tags: string[];
  quality_score?: number;
}

export interface ModelDeployment {
  deployment_id: string;
  model_id: string;
  model_name: string;
  status: string;
  traffic_percentage: number;
  health_status: string;
  deployed_at: string;
}

export interface MLHealth {
  overall_status: string;
  components: Record<string, string>;
  metrics: {
    total_models: number;
    trained_models: number;
    deployed_models: number;
    total_features: number;
  };
  timestamp: string;
}

class AdvancedMLService {
  private baseUrl = process.env.NEXT_PUBLIC_ML_SERVICE_URL || 'http://localhost:8000/api/ml';
  private wsUrl = process.env.NEXT_PUBLIC_ML_WEBSOCKET_URL || 'ws://localhost:8000/ws/ml';
  
  // Observables for real-time updates
  private modelsSubject = new BehaviorSubject<MLModel[]>([]);
  private performanceSubject = new BehaviorSubject<ModelPerformance[]>([]);
  private abTestsSubject = new BehaviorSubject<ABTest[]>([]);
  private benchmarksSubject = new BehaviorSubject<BenchmarkResult[]>([]);
  private featuresSubject = new BehaviorSubject<Feature[]>([]);
  private deploymentsSubject = new BehaviorSubject<ModelDeployment[]>([]);
  private healthSubject = new BehaviorSubject<MLHealth | null>(null);
  
  // WebSocket connections
  private wsConnections: Map<string, WebSocket> = new Map();
  
  // Public observables
  public models$ = this.modelsSubject.asObservable();
  public performance$ = this.performanceSubject.asObservable();
  public abTests$ = this.abTestsSubject.asObservable();
  public benchmarks$ = this.benchmarksSubject.asObservable();
  public features$ = this.featuresSubject.asObservable();
  public deployments$ = this.deploymentsSubject.asObservable();
  public health$ = this.healthSubject.asObservable();

  constructor() {
    this.initializeWebSocketConnections();
  }

  private async initializeWebSocketConnections() {
    // Connect to all ML WebSocket channels
    const channels = ['performance', 'ab-tests', 'benchmarking', 'feature-store', 'health', 'deployments'];
    
    for (const channel of channels) {
      this.connectWebSocket(channel);
    }
  }

  private connectWebSocket(channel: string) {
    const ws = new WebSocket(`${this.wsUrl}/${channel}`);
    
    ws.onopen = () => {
      console.log(`Connected to ML WebSocket: ${channel}`);
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleWebSocketMessage(channel, data);
      } catch (error) {
        console.error(`Error parsing WebSocket message for ${channel}:`, error);
      }
    };
    
    ws.onclose = () => {
      console.log(`Disconnected from ML WebSocket: ${channel}`);
      // Reconnect after 5 seconds
      setTimeout(() => this.connectWebSocket(channel), 5000);
    };
    
    ws.onerror = (error) => {
      console.error(`WebSocket error for ${channel}:`, error);
    };
    
    this.wsConnections.set(channel, ws);
  }

  private handleWebSocketMessage(channel: string, data: any) {
    switch (channel) {
      case 'performance':
        this.handlePerformanceUpdate(data);
        break;
      case 'ab-tests':
        this.handleABTestUpdate(data);
        break;
      case 'benchmarking':
        this.handleBenchmarkUpdate(data);
        break;
      case 'feature-store':
        this.handleFeatureStoreUpdate(data);
        break;
      case 'health':
        this.handleHealthUpdate(data);
        break;
      case 'deployments':
        this.handleDeploymentUpdate(data);
        break;
    }
  }

  private handlePerformanceUpdate(data: any) {
    if (data.type === 'model_performance') {
      const performance = data.data as ModelPerformance;
      const currentPerformance = this.performanceSubject.value;
      const updatedPerformance = currentPerformance.filter(p => p.model_id !== performance.model_id);
      updatedPerformance.push(performance);
      this.performanceSubject.next(updatedPerformance);
    }
  }

  private handleABTestUpdate(data: any) {
    if (data.type === 'ab_test_update') {
      const abTest = data.data as ABTest;
      const currentTests = this.abTestsSubject.value;
      const updatedTests = currentTests.filter(t => t.test_id !== abTest.test_id);
      updatedTests.push(abTest);
      this.abTestsSubject.next(updatedTests);
    }
  }

  private handleBenchmarkUpdate(data: any) {
    if (data.type === 'benchmark_update') {
      const benchmark = data.data as BenchmarkResult;
      const currentBenchmarks = this.benchmarksSubject.value;
      const updatedBenchmarks = currentBenchmarks.filter(b => b.benchmark_id !== benchmark.benchmark_id);
      updatedBenchmarks.push(benchmark);
      this.benchmarksSubject.next(updatedBenchmarks);
    }
  }

  private handleFeatureStoreUpdate(data: any) {
    if (data.type === 'feature_store_update') {
      // Refresh features list
      this.getFeatures();
    }
  }

  private handleHealthUpdate(data: any) {
    if (data.type === 'model_health') {
      // Update model health in performance data
      const health = data.data;
      const currentPerformance = this.performanceSubject.value;
      const updatedPerformance = currentPerformance.map(p => 
        p.model_id === health.model_id 
          ? { ...p, health_status: health.health_status, performance_trend: health.performance_trend }
          : p
      );
      this.performanceSubject.next(updatedPerformance);
    }
  }

  private handleDeploymentUpdate(data: any) {
    if (data.type === 'deployment_update') {
      const deployment = data.data as ModelDeployment;
      const currentDeployments = this.deploymentsSubject.value;
      const updatedDeployments = currentDeployments.filter(d => d.deployment_id !== deployment.deployment_id);
      updatedDeployments.push(deployment);
      this.deploymentsSubject.next(updatedDeployments);
    }
  }

  // API Methods
  async getModels(): Promise<MLModel[]> {
    try {
      const response = await fetch(`${this.baseUrl}/models`);
      const result = await response.json();
      
      if (result.success) {
        const models = result.data.models || [];
        this.modelsSubject.next(models);
        return models;
      }
      
      throw new Error(result.message || 'Failed to fetch models');
    } catch (error) {
      console.error('Error fetching models:', error);
      throw error;
    }
  }

  async registerModel(modelData: {
    model_type: string;
    model_name: string;
    description?: string;
    tags?: string[];
    hyperparameters?: Record<string, any>;
  }): Promise<{ model_id: string; model_name: string; model_type: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/models/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(modelData)
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh models list
        await this.getModels();
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to register model');
    } catch (error) {
      console.error('Error registering model:', error);
      throw error;
    }
  }

  async trainModel(modelId: string, hyperparameters?: Record<string, any>): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/models/${modelId}/train`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hyperparameters })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh models list
        await this.getModels();
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to train model');
    } catch (error) {
      console.error('Error training model:', error);
      throw error;
    }
  }

  async benchmarkModels(modelIds: string[], testDataSize?: number): Promise<BenchmarkResult> {
    try {
      const response = await fetch(`${this.baseUrl}/models/benchmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          model_ids: modelIds,
          test_data_size: testDataSize || 1000
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        const benchmark = result.data as BenchmarkResult;
        const currentBenchmarks = this.benchmarksSubject.value;
        this.benchmarksSubject.next([...currentBenchmarks, benchmark]);
        return benchmark;
      }
      
      throw new Error(result.message || 'Failed to benchmark models');
    } catch (error) {
      console.error('Error benchmarking models:', error);
      throw error;
    }
  }

  async createABTest(testData: {
    model_a_id: string;
    model_b_id: string;
    test_name: string;
    test_type?: string;
    traffic_split?: number;
    min_sample_size?: number;
    max_duration_hours?: number;
  }): Promise<{ test_id: string; test_name: string; model_a: string; model_b: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/ab-tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData)
      });
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to create A/B test');
    } catch (error) {
      console.error('Error creating A/B test:', error);
      throw error;
    }
  }

  async runABTest(testId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/ab-tests/${testId}/run`, {
        method: 'POST'
      });
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to run A/B test');
    } catch (error) {
      console.error('Error running A/B test:', error);
      throw error;
    }
  }

  async getABTestStatus(testId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/ab-tests/${testId}/status`);
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to get A/B test status');
    } catch (error) {
      console.error('Error getting A/B test status:', error);
      throw error;
    }
  }

  async getFeatures(): Promise<Feature[]> {
    try {
      const response = await fetch(`${this.baseUrl}/features`);
      const result = await response.json();
      
      if (result.success) {
        // Note: This would need to be implemented in the backend
        // For now, return empty array
        const features: Feature[] = [];
        this.featuresSubject.next(features);
        return features;
      }
      
      throw new Error(result.message || 'Failed to fetch features');
    } catch (error) {
      console.error('Error fetching features:', error);
      throw error;
    }
  }

  async registerFeature(featureData: {
    feature_name: string;
    feature_type: string;
    description: string;
    data_type: string;
    tags?: string[];
    dependencies?: string[];
  }): Promise<{ feature_id: string; feature_name: string; feature_type: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/features/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(featureData)
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh features list
        await this.getFeatures();
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to register feature');
    } catch (error) {
      console.error('Error registering feature:', error);
      throw error;
    }
  }

  async validateConfiguration(config: Record<string, any>, modelType: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/config/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, model_type: modelType })
      });
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to validate configuration');
    } catch (error) {
      console.error('Error validating configuration:', error);
      throw error;
    }
  }

  async getModelPerformance(modelId: string): Promise<ModelPerformance> {
    try {
      const response = await fetch(`${this.baseUrl}/models/${modelId}/performance`);
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to get model performance');
    } catch (error) {
      console.error('Error getting model performance:', error);
      throw error;
    }
  }

  async autoSelectModel(): Promise<{ best_model_id: string; selection_timestamp: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/models/auto-select`, {
        method: 'POST'
      });
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to auto-select model');
    } catch (error) {
      console.error('Error auto-selecting model:', error);
      throw error;
    }
  }

  async getDeployments(): Promise<ModelDeployment[]> {
    try {
      const response = await fetch(`${this.baseUrl}/deployments`);
      const result = await response.json();
      
      if (result.success) {
        const deployments = result.data.deployments || [];
        this.deploymentsSubject.next(deployments);
        return deployments;
      }
      
      throw new Error(result.message || 'Failed to fetch deployments');
    } catch (error) {
      console.error('Error fetching deployments:', error);
      throw error;
    }
  }

  async deployModel(modelId: string, trafficPercentage: number = 100): Promise<{
    deployment_id: string;
    model_id: string;
    traffic_percentage: number;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/models/${modelId}/deploy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ traffic_percentage: trafficPercentage })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Refresh deployments list
        await this.getDeployments();
        return result.data;
      }
      
      throw new Error(result.message || 'Failed to deploy model');
    } catch (error) {
      console.error('Error deploying model:', error);
      throw error;
    }
  }

  async getMLHealth(): Promise<MLHealth> {
    try {
      const response = await fetch(`${this.baseUrl}/health`);
      const result = await response.json();
      
      if (result.success) {
        const health = result.data as MLHealth;
        this.healthSubject.next(health);
        return health;
      }
      
      throw new Error(result.message || 'Failed to get ML health');
    } catch (error) {
      console.error('Error getting ML health:', error);
      throw error;
    }
  }

  // Subscription methods for real-time updates
  subscribe(event: string, callback: (data: any) => void): () => void {
    let subscription: any;
    
    switch (event) {
      case 'models_updated':
        subscription = this.models$.subscribe(callback);
        break;
      case 'performance_updated':
        subscription = this.performance$.subscribe(callback);
        break;
      case 'ab_tests_updated':
        subscription = this.abTests$.subscribe(callback);
        break;
      case 'benchmarks_updated':
        subscription = this.benchmarks$.subscribe(callback);
        break;
      case 'features_updated':
        subscription = this.features$.subscribe(callback);
        break;
      case 'deployments_updated':
        subscription = this.deployments$.subscribe(callback);
        break;
      case 'health_updated':
        subscription = this.health$.subscribe(callback);
        break;
      default:
        console.warn(`Unknown event: ${event}`);
        return () => {};
    }
    
    return () => subscription?.unsubscribe();
  }

  // Cleanup method
  destroy() {
    this.wsConnections.forEach(ws => ws.close());
    this.wsConnections.clear();
  }
}

// Export singleton instance
export const advancedMLService = new AdvancedMLService();
export default advancedMLService;
