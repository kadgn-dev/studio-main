"use client"

import { APIService } from '@/lib/api';

// Types based on the actual bot model structure - only .pkl format supported
export interface BotModelData {
  model: unknown; // The actual ML model object (loaded from .pkl file)
  confidence_threshold: number;
  required_features: string[];
  feature_importance?: number[];
  model_metadata?: {
    model_class: string;
    model_module: string;
    objective: string;
    classes: number[];
    file_path: string;
    file_size_mb: number;
  };
}

export interface ModelPredictionResult {
  prediction: number;
  confidence: number;
  high_confidence: boolean;
  probabilities: number[];
  classes: number[];
  feature_contributions?: number[];
  inference_time_ms: number;
}

export interface ModelInfo {
  name: string;
  type: string;
  file_path: string; // Only .pkl files supported
  file_size_mb: number;
  n_features: number;
  n_estimators: number;
  confidence_threshold: number;
  required_features: string[];
  performance_metrics: {
    base_accuracy: number;
    high_confidence_accuracy: number;
    coverage: number;
    auc: number;
  };
  status: string;
  registered_date: string;
  feature_importance_available: boolean;
  model_class: string; // e.g., "LGBMClassifier"
  model_module: string; // e.g., "lightgbm.sklearn"
  objective: string; // e.g., "binary"
  classes: number[]; // e.g., [0, 1]
}

class BotModelLoaderService {
  private static instance: BotModelLoaderService;
  private currentModel: BotModelData | null = null;
  private modelInfo: ModelInfo | null = null;
  private subscribers: Map<string, Function[]> = new Map();

  private constructor() {}

  public static getInstance(): BotModelLoaderService {
    if (!BotModelLoaderService.instance) {
      BotModelLoaderService.instance = new BotModelLoaderService();
    }
    return BotModelLoaderService.instance;
  }

  // Load model from bot engine - uses live registry API
  public async loadCurrentModel(): Promise<{ model: BotModelData; info: ModelInfo } | null> {
    try {
      // Fetch live registry from bot engine
      const registry = await APIService.get<any>('/ml/models/registry');
      
      if (!registry.active_model) {
        console.warn('No active model found in registry');
        return null;
      }

      const activeModelName = registry.active_model;
      const modelInfo = registry.models[activeModelName];

      console.log('Loading model from bot engine:', {
        modelName: activeModelName,
        fileName: modelInfo.file,
        type: modelInfo.type,
        features: modelInfo.n_features
      });

      // For web: we don't deserialize the .pkl in browser. Keep metadata;
      // inference/explain/importance will hit live endpoints.
      const modelData: BotModelData = {
        model: null,
        confidence_threshold: modelInfo.confidence_threshold,
        required_features: modelInfo.required_features,
        model_metadata: {
          model_class: modelInfo.model_class,
          model_module: modelInfo.model_module,
          objective: modelInfo.objective,
          classes: modelInfo.classes,
          file_path: modelInfo.file,
          file_size_mb: modelInfo.file_size_mb
        }
      };

      this.currentModel = modelData;
      this.modelInfo = {
        // Use the actual file name as the model name for auditability
        name: modelInfo.file,
        type: modelInfo.type,
        file_path: modelInfo.file, // Exact .pkl file path from model folder
        file_size_mb: modelInfo.file_size_mb,
        n_features: modelInfo.n_features,
        n_estimators: modelInfo.n_estimators,
        confidence_threshold: modelInfo.confidence_threshold,
        required_features: modelInfo.required_features,
        performance_metrics: modelInfo.performance_metrics,
        status: modelInfo.status,
        registered_date: modelInfo.registered_date,
        feature_importance_available: modelInfo.feature_importance_available,
        model_class: modelInfo.model_class,
        model_module: modelInfo.model_module,
        objective: modelInfo.objective,
        classes: modelInfo.classes
      };

      this.notifySubscribers('model_loaded', { model: modelData, info: this.modelInfo });
      console.log('Model loaded successfully from bot engine:', activeModelName);
      
      return { model: modelData, info: this.modelInfo };
    } catch (error) {
      console.error('Failed to load model from bot engine:', error);
      return this.loadMockModel();
    }
  }

  // Make prediction using loaded model
  public async makePrediction(features: number[]): Promise<ModelPredictionResult | null> {
    if (!this.currentModel || !this.modelInfo) {
      console.warn('No model loaded. Call loadCurrentModel() first.');
      return null;
    }

    try {
      const startTime = performance.now();
      
      const response = await APIService.post<any>('/ml/models/predict', {
        features,
        model_name: this.modelInfo.name
      });

      const endTime = performance.now();
      const inferenceTime = endTime - startTime;

      const result: ModelPredictionResult = {
        prediction: response.prediction,
        confidence: response.confidence,
        high_confidence: response.high_confidence,
        probabilities: response.probabilities,
        classes: response.classes,
        feature_contributions: response.feature_contributions,
        inference_time_ms: inferenceTime
      };

      this.notifySubscribers('prediction_made', result);
      return result;
    } catch (error) {
      console.error('Failed to make prediction:', error);
      return null;
    }
  }

  // Get feature importance from loaded model (live)
  public async getFeatureImportance(): Promise<{ features: string[]; importance: number[] } | null> {
    if (!this.modelInfo) {
      console.warn('No model info available');
      return null;
    }

    try {
      const response = await APIService.get<any>(`/ml/models/${this.modelInfo.name}/feature-importance`);
      const importance = Array.isArray(response?.importance) ? response.importance : [];
      return {
        features: this.modelInfo.required_features,
        importance
      };
    } catch (error) {
      console.error('Failed to get feature importance (live):', error);
      return null;
    }
  }

  // Get model explainability for a specific prediction
  public async getModelExplainability(features: number[], signalId?: string): Promise<any> {
    if (!this.modelInfo) {
      console.warn('No model info available');
      return null;
    }

    try {
      const response = await APIService.post<any>('/ml/models/explain', {
        features,
        model_name: this.modelInfo.name,
        signal_id: signalId || `signal_${Date.now()}`
      });
      return response;
    } catch (error) {
      console.error('Failed to get model explainability (live):', error);
      return null;
    }
  }

  // Get current model info
  public getCurrentModelInfo(): ModelInfo | null {
    return this.modelInfo;
  }

  // Get current model data
  public getCurrentModel(): BotModelData | null {
    return this.currentModel;
  }

  // Check if model is loaded
  public isModelLoaded(): boolean {
    return this.currentModel !== null && this.modelInfo !== null;
  }

  // Get model statistics
  public getModelStatistics(): Record<string, unknown> | null {
    if (!this.modelInfo) return null;

    return {
      name: this.modelInfo.name,
      type: this.modelInfo.type,
      features: this.modelInfo.n_features,
      estimators: this.modelInfo.n_estimators,
      confidence_threshold: this.modelInfo.confidence_threshold,
      file_size_mb: this.modelInfo.file_size_mb,
      performance: this.modelInfo.performance_metrics,
      status: this.modelInfo.status,
      registered_date: this.modelInfo.registered_date
    };
  }

  // Subscription management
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

  // Mock model for development/fallback - only .pkl format
  private loadMockModel(): { model: BotModelData; info: ModelInfo } {
    const mockModel: BotModelData = {
      model: null, // Would be the actual model object loaded from .pkl file
      confidence_threshold: 0.6,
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
      feature_importance: [0.15, 0.12, 0.11, 0.10, 0.09, 0.08, 0.07, 0.06, 0.05, 0.04],
      model_metadata: {
        model_class: "LGBMClassifier",
        model_module: "lightgbm.sklearn",
        objective: "binary",
        classes: [0, 1],
        file_path: "live_trading_model_LightGBM_v1.2_20250904_133506.pkl",
        file_size_mb: 1.87
      }
    };

    const mockInfo: ModelInfo = {
      name: "live_trading_model_LightGBM_v1.2", // Exact name from model registry
      type: "LightGBM",
      file_path: "live_trading_model_LightGBM_v1.2_20250904_133506.pkl", // Exact file from model folder
      file_size_mb: 1.87,
      n_features: 299,
      n_estimators: 300,
      confidence_threshold: 0.6,
      required_features: mockModel.required_features,
      performance_metrics: {
        base_accuracy: 0.6223,
        high_confidence_accuracy: 0.7339,
        coverage: 0.3048,
        auc: 0.6714
      },
      status: "available",
      registered_date: "2025-09-04T15:37:35.615947",
      feature_importance_available: true,
      model_class: "LGBMClassifier",
      model_module: "lightgbm.sklearn",
      objective: "binary",
      classes: [0, 1]
    };

    this.currentModel = mockModel;
    this.modelInfo = mockInfo;

    console.log('Mock .pkl model loaded for development');
    return { model: mockModel, info: mockInfo };
  }
}

export const botModelLoaderService = BotModelLoaderService.getInstance();
