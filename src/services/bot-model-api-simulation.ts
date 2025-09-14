"use client"

// This simulates the API endpoints that would be available in the bot engine
// In a real implementation, these would be actual HTTP endpoints in the bot

export interface ModelRegistryResponse {
  models: Record<string, any>;
  active_model: string | null;
  last_updated: string;
}

export interface ModelLoadResponse {
  model: any;
  confidence_threshold: number;
  required_features: string[];
  feature_importance?: number[];
  model_metadata?: any;
}

export interface PredictionResponse {
  prediction: number;
  confidence: number;
  high_confidence: boolean;
  probabilities: number[];
  classes: number[];
  feature_contributions?: number[];
}

export interface FeatureImportanceResponse {
  importance: number[];
}

export interface ExplainabilityResponse {
  signal_id: string;
  confidence: number;
  top_features: Array<{
    name: string;
    importance: number;
    value?: number;
    contribution?: number;
  }>;
  drift_score?: number;
  generated_at: string;
  prediction: number;
  model_type: string;
  inference_time_ms: number;
}

class BotModelAPISimulation {
  private static instance: BotModelAPISimulation;

  private constructor() {}

  public static getInstance(): BotModelAPISimulation {
    if (!BotModelAPISimulation.instance) {
      BotModelAPISimulation.instance = new BotModelAPISimulation();
    }
    return BotModelAPISimulation.instance;
  }

  // Simulate loading model registry - only .pkl format supported
  // This now returns the EXACT data from the actual model registry file
  public async getModelRegistry(): Promise<ModelRegistryResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return the exact data from the actual model registry
    return {
      models: {
        "live_trading_model_LightGBM_v1.2": {
          file: "live_trading_model_LightGBM_v1.2_20250904_133506.pkl",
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
          file_size_mb: 1.87
        }
      },
      active_model: "live_trading_model_LightGBM_v1.2",
      last_updated: "2025-09-04T22:45:34.597166"
    };
  }

  // Simulate loading actual model from .pkl file
  public async loadModel(modelNameOrFile: string): Promise<ModelLoadResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Determine a display/model identifier based on whether a filename was supplied
    const isFileName = modelNameOrFile.endsWith('.pkl');
    const modelIdentifier = isFileName ? modelNameOrFile.replace('.pkl', '') : modelNameOrFile;

    return {
      model: {
        // This would be the actual loaded model object from .pkl file
        type: "LGBMClassifier",
        loaded: true,
        model_path: isFileName ? `/models/${modelNameOrFile}` : `/models/${modelIdentifier}_20250904_133506.pkl`, // Only .pkl files
        file_format: "pkl",
        model_class: "LGBMClassifier",
        model_module: "lightgbm.sklearn"
      },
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
      feature_importance: [
        0.15, 0.12, 0.11, 0.10, 0.09, 0.08, 0.07, 0.06, 0.05, 0.04,
        ...Array(289).fill(0.001) // Fill remaining features with small values
      ],
      model_metadata: {
        training_date: "2025-09-04T13:35:06",
        model_version: "v1.2",
        feature_count: 299,
        training_samples: 50000,
        validation_samples: 10000,
        file_format: "pkl",
        model_class: "LGBMClassifier",
        model_module: "lightgbm.sklearn"
      }
    };
  }

  // Simulate making prediction
  public async makePrediction(features: number[]): Promise<PredictionResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Simulate prediction logic
    const prediction = Math.random() > 0.5 ? 1 : 0;
    const confidence = 0.6 + Math.random() * 0.3; // 0.6 to 0.9
    const probabilities = prediction === 1 ? [1 - confidence, confidence] : [confidence, 1 - confidence];
    
    return {
      prediction,
      confidence,
      high_confidence: confidence >= 0.6,
      probabilities,
      classes: [0, 1],
      feature_contributions: features.slice(0, 10).map(() => (Math.random() - 0.5) * 0.2)
    };
  }

  // Simulate getting feature importance
  public async getFeatureImportance(): Promise<FeatureImportanceResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      importance: [
        0.15, 0.12, 0.11, 0.10, 0.09, 0.08, 0.07, 0.06, 0.05, 0.04,
        ...Array(289).fill(0.001)
      ]
    };
  }

  // Simulate getting model explainability
  public async getModelExplainability(features: number[], modelName: string, signalId: string): Promise<ExplainabilityResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const prediction = Math.random() > 0.5 ? 1 : 0;
    const confidence = 0.6 + Math.random() * 0.3;
    
    return {
      signal_id: signalId,
      confidence,
      top_features: [
        { name: "confluence_score", importance: 0.15, value: features[0], contribution: 0.12 },
        { name: "momentum_score", importance: 0.12, value: features[1], contribution: 0.08 },
        { name: "liquidity_score", importance: 0.11, value: features[2], contribution: 0.07 },
        { name: "pattern_strength", importance: 0.10, value: features[3], contribution: 0.06 },
        { name: "market_structure", importance: 0.09, value: features[4], contribution: 0.05 }
      ],
      drift_score: Math.random() * 0.3,
      generated_at: new Date().toISOString(),
      prediction,
      model_type: "LightGBM",
      inference_time_ms: 15 + Math.random() * 10
    };
  }

  // Simulate model activation
  public async activateModel(modelName: string): Promise<{ success: boolean; message: string }> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log(`Activating model: ${modelName}`);
    return {
      success: true,
      message: `Model ${modelName} activated successfully`
    };
  }

  // Simulate model deactivation
  public async deactivateModel(modelName: string): Promise<{ success: boolean; message: string }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    console.log(`Deactivating model: ${modelName}`);
    return {
      success: true,
      message: `Model ${modelName} deactivated successfully`
    };
  }

  // Simulate model rollback
  public async rollbackModel(targetModel?: string): Promise<{ success: boolean; message: string }> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log(`Rolling back to model: ${targetModel || 'previous'}`);
    return {
      success: true,
      message: `Model rolled back to ${targetModel || 'previous version'}`
    };
  }
}

export const botModelAPISimulation = BotModelAPISimulation.getInstance();
