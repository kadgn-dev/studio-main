"use client"

import { APIService } from '@/lib/api';

// Types based on the bot's ML system
export interface BotModelInfo {
  id: string;
  name: string;
  type: 'LightGBM' | 'XGBoost' | 'CatBoost' | 'RandomForest' | 'LogisticRegression' | 'Ensemble';
  model_class: string;
  model_module: string;
  n_features: number;
  n_estimators: number;
  objective: string;
  classes: number[];
  confidence_threshold: number;
  required_features_count: number;
  required_features: string[];
  performance_metrics: {
    base_accuracy: number;
    high_confidence_accuracy: number;
    coverage: number;
    auc: number;
  };
  feature_importance_available: boolean;
  status: 'available' | 'training' | 'deployed' | 'retired' | 'error';
  registered_date: string;
  file_size_mb: number;
  file_path?: string;
}

export interface PerformanceMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  auc: number;
  coverage: number;
}

export interface ModelHistoryEntry {
  timestamp: string;
  event: 'model_activated' | 'model_rollback' | 'model_trained' | 'model_deployed' | 'model_retired';
  model_name: string;
  details: {
    previous_model?: string;
    force?: boolean;
    validation_passed?: boolean;
    rollback_type?: string;
    target_model?: string;
    performance_metrics?: PerformanceMetrics;
  };
}

export interface FeatureContribution {
  name: string;
  importance: number;
  value?: number;
  contribution?: number;
}

export interface ModelExplanation {
  signal_id: string;
  confidence: number;
  top_features: FeatureContribution[];
  drift_score?: number;
  generated_at: string;
  prediction: number;
  model_type: string;
  inference_time_ms: number;
}

export interface ModelRegistry {
  models: Record<string, BotModelInfo>;
  active_model: string | null;
  last_updated: string;
}

export interface MLInferenceResult {
  success: boolean;
  prediction: number;
  confidence: number;
  model_type: string;
  inference_time_ms: number;
  drift_score: number;
  explainability: ModelExplanation | null;
  error_message?: string;
  metadata?: Record<string, unknown>;
}

class BotMLIntegrationService {
  private static instance: BotMLIntegrationService;
  private subscribers: Map<string, ((data: unknown) => void)[]> = new Map();
  private cache: Map<string, { data: unknown; timestamp: number }> = new Map();
  private readonly CACHE_TTL = 30000; // 30 seconds
  // Local mock registry to support dynamic uploads in dev/demo
  private mockRegistryState: ModelRegistry | null = null;

  private constructor() {}

  public static getInstance(): BotMLIntegrationService {
    if (!BotMLIntegrationService.instance) {
      BotMLIntegrationService.instance = new BotMLIntegrationService();
    }
    return BotMLIntegrationService.instance;
  }

  // Model Registry Management
  public async getModelRegistry(): Promise<ModelRegistry> {
    const cacheKey = 'model_registry';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await APIService.get<ModelRegistry>('/ml/models/registry');
      this.setCachedData(cacheKey, response);
      this.notifySubscribers('model_registry_updated', response);
      return response;
    } catch (error) {
      console.warn('Failed to fetch model registry from bot engine:', error);
      const registry = this.getOrInitMockRegistry();
      this.setCachedData(cacheKey, registry);
      this.notifySubscribers('model_registry_updated', registry);
      return registry;
    }
  }

  public async getModels(): Promise<BotModelInfo[]> {
    const registry = await this.getModelRegistry();
    return Object.values(registry.models);
  }

  public async getActiveModel(): Promise<BotModelInfo | null> {
    const registry = await this.getModelRegistry();
    if (!registry.active_model) return null;
    return registry.models[registry.active_model] || null;
  }

  // Model History
  public async getModelHistory(): Promise<ModelHistoryEntry[]> {
    const cacheKey = 'model_history';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await APIService.get<ModelHistoryEntry[]>('/ml/models/history');
      this.setCachedData(cacheKey, response);
      this.notifySubscribers('model_history_updated', response);
      return response;
    } catch (error) {
      console.warn('Failed to fetch model history from bot engine:', error);
      return this.getMockModelHistory();
    }
  }

  // Model Operations
  public async uploadModel(uploadData: FormData | Record<string, unknown>): Promise<boolean> {
    try {
      // In production this would POST the file/form-data to the bot API
      // For local/demo, update the mock registry so UI refresh picks it up
      const registry = this.getOrInitMockRegistry();
      const fileName: string = uploadData.file?.name || `${uploadData.name}.pkl`;
      const modelKey = fileName.replace(/\.pkl$/i, '');
      const nowIso = new Date().toISOString();

      const newModel: BotModelInfo = {
        id: modelKey,
        name: modelKey,
        type: (uploadData.type || 'LightGBM') as BotModelInfo['type'],
        model_class: uploadData.algorithm || 'LGBMClassifier',
        model_module: 'lightgbm.sklearn',
        n_features: 299,
        n_estimators: 300,
        objective: 'binary',
        classes: [0, 1],
        confidence_threshold: 0.6,
        required_features_count: 299,
        required_features: [
          'order_block_count','market_structure','liquidity_score','fair_value_gap_strength','swing_high_low',
          'confluence_score','momentum_score','pattern_strength','rsi','atr'
        ],
        performance_metrics: {
          base_accuracy: 0.6223,
          high_confidence_accuracy: 0.7339,
          coverage: 0.3048,
          auc: 0.6714
        },
        feature_importance_available: true,
        status: 'available',
        registered_date: nowIso,
        file_size_mb: (uploadData.fileSize || (uploadData.file?.size || 0) / 1024 / 1024) || 1.0,
        file_path: `/models/${fileName}`
      };

      registry.models[newModel.name] = newModel;
      registry.last_updated = nowIso;

      // Clear caches and notify
      this.clearCache('model_registry');
      this.notifySubscribers('model_registry_updated', registry);
      return true;
    } catch (error) {
      console.error('Failed to upload model (mock path):', error);
      return false;
    }
  }
  public async activateModel(modelName: string): Promise<boolean> {
    try {
      const response = await APIService.post('/ml/models/activate', { model_name: modelName });
      this.clearCache('model_registry');
      this.notifySubscribers('model_activated', { modelName, response });
      return true;
    } catch (error) {
      console.error('Failed to activate model:', error);
      return false;
    }
  }

  public async deactivateModel(modelName: string): Promise<boolean> {
    try {
      const response = await APIService.post('/ml/models/deactivate', { model_name: modelName });
      this.clearCache('model_registry');
      this.notifySubscribers('model_deactivated', { modelName, response });
      return true;
    } catch (error) {
      console.error('Failed to deactivate model:', error);
      return false;
    }
  }

  public async rollbackModel(targetModel?: string): Promise<boolean> {
    try {
      const response = await APIService.post('/ml/models/rollback', { target_model: targetModel });
      this.clearCache('model_registry');
      this.notifySubscribers('model_rollback', { targetModel, response });
      return true;
    } catch (error) {
      console.error('Failed to rollback model:', error);
      return false;
    }
  }

  // Model Inference and Explainability
  public async getModelInference(features: Record<string, number>): Promise<MLInferenceResult> {
    try {
      const response = await APIService.post<MLInferenceResult>('/ml/inference', { features });
      this.notifySubscribers('inference_completed', response);
      return response;
    } catch (error) {
      console.error('Failed to get model inference:', error);
      return {
        success: false,
        prediction: 0,
        confidence: 0,
        model_type: 'unknown',
        inference_time_ms: 0,
        drift_score: 0,
        explainability: null,
        error_message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  public async getModelExplainability(signalId: string): Promise<ModelExplanation | null> {
    const cacheKey = `explainability_${signalId}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await APIService.get<ModelExplanation>(`/ml/explainability/${signalId}`);
      this.setCachedData(cacheKey, response);
      this.notifySubscribers('explainability_updated', response);
      return response;
    } catch (error) {
      console.warn('Failed to fetch model explainability:', error);
      return null;
    }
  }

  public async getFeatureImportance(modelName: string): Promise<FeatureContribution[]> {
    const cacheKey = `feature_importance_${modelName}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await APIService.get<FeatureContribution[]>(`/ml/models/${modelName}/feature-importance`);
      this.setCachedData(cacheKey, response);
      this.notifySubscribers('feature_importance_updated', response);
      return response;
    } catch (error) {
      console.warn('Failed to fetch feature importance:', error);
      return this.getMockFeatureImportance();
    }
  }

  // Model Performance
  public async getModelPerformance(modelName: string): Promise<PerformanceMetrics | null> {
    const cacheKey = `model_performance_${modelName}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await APIService.get(`/ml/models/${modelName}/performance`);
      this.setCachedData(cacheKey, response);
      this.notifySubscribers('model_performance_updated', response);
      return response;
    } catch (error) {
      console.warn('Failed to fetch model performance:', error);
      return null;
    }
  }

  // Model Training Status
  public async getTrainingStatus(): Promise<{ status: string; progress: number; message: string } | null> {
    try {
      const response = await APIService.get('/ml/training/status');
      this.notifySubscribers('training_status_updated', response);
      return response;
    } catch (error) {
      console.warn('Failed to fetch training status:', error);
      return null;
    }
  }

  // Subscription Management
  public subscribe(event: string, callback: Function): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, []);
    }
    this.subscribers.get(event)!.push(callback);

    return () => {
      const callbacks = this.subscribers.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  private notifySubscribers(event: string, data: unknown): void {
    const callbacks = this.subscribers.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  // Cache Management
  private getCachedData(key: string): unknown | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data;
    }
    return null;
  }

  private setCachedData(key: string, data: unknown): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private clearCache(key?: string): void {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }

  // Mock Data for Development
  private getOrInitMockRegistry(): ModelRegistry {
    if (this.mockRegistryState) return this.mockRegistryState;
    this.mockRegistryState = {
      models: {
        "live_trading_model_LightGBM_v1.2": {
          id: "live_trading_model_LightGBM_v1.2",
          name: "live_trading_model_LightGBM_v1.2",
          type: "LightGBM",
          model_class: "LGBMClassifier",
          model_module: "lightgbm.sklearn",
          n_features: 299,
          n_estimators: 300,
          objective: "binary",
          classes: [0, 1],
          confidence_threshold: 0.6,
          required_features_count: 299,
          required_features: [
            "order_block_count",
            "market_structure",
            "liquidity_score",
            "fair_value_gap_strength",
            "swing_high_low",
            "confluence_score",
            "momentum_score",
            "pattern_strength",
            "rsi",
            "atr"
          ],
          performance_metrics: {
            base_accuracy: 0.6223,
            high_confidence_accuracy: 0.7339,
            coverage: 0.3048,
            auc: 0.6714
          },
          feature_importance_available: true,
          status: "available",
          registered_date: "2025-09-04T15:37:35.615947",
          file_size_mb: 1.87,
          file_path: "/models/live_trading_model_LightGBM_v1.2_20250904_133506.pkl"
        }
      },
      active_model: "live_trading_model_LightGBM_v1.2",
      last_updated: "2025-09-04T22:45:34.597166"
    };
    return this.mockRegistryState;
  }

  private getMockModelHistory(): ModelHistoryEntry[] {
    return [
      {
        timestamp: "2025-09-04T21:30:07.505977",
        event: "model_activated",
        model_name: "live_trading_model_LightGBM_v1.2",
        details: {
          previous_model: "live_trading_model",
          force: true,
          validation_passed: false
        }
      },
      {
        timestamp: "2025-09-04T21:30:53.135209",
        event: "model_rollback",
        model_name: "live_trading_model_LightGBM_v1.2",
        details: {
          rollback_type: "specific_model",
          target_model: "live_trading_model_LightGBM_v1.2"
        }
      }
    ];
  }

  private getMockFeatureImportance(): FeatureContribution[] {
    return [
      { name: "confluence_score", importance: 0.15, value: 0.8, contribution: 0.12 },
      { name: "momentum_score", importance: 0.12, value: 0.6, contribution: 0.072 },
      { name: "liquidity_score", importance: 0.11, value: 0.7, contribution: 0.077 },
      { name: "pattern_strength", importance: 0.10, value: 0.9, contribution: 0.09 },
      { name: "market_structure", importance: 0.09, value: 0.5, contribution: 0.045 },
      { name: "fair_value_gap_strength", importance: 0.08, value: 0.4, contribution: 0.032 },
      { name: "order_block_count", importance: 0.07, value: 3, contribution: 0.21 },
      { name: "swing_high_low", importance: 0.06, value: 0.3, contribution: 0.018 },
      { name: "rsi", importance: 0.05, value: 65, contribution: 3.25 },
      { name: "atr", importance: 0.04, value: 0.02, contribution: 0.0008 }
    ];
  }
}

export const botMLIntegrationService = BotMLIntegrationService.getInstance();
