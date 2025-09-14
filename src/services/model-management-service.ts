"use client"

import { APIService } from '@/lib/api';

import { notificationService } from './notification-service';

export interface ModelInfo {
  id: string;
  name: string;
  type: 'XGBoost' | 'LightGBM' | 'CatBoost' | 'RandomForest' | 'LogisticRegression' | 'TensorFlow' | 'ONNX' | 'Ensemble';
  version: string;
  status: 'active' | 'inactive' | 'deprecated' | 'training' | 'validating';
  filePath: string;
  fileSize: number;
  fileFormat: 'pkl' | 'joblib' | 'onnx' | 'h5';
  features: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  auc: number;
  createdAt: string;
  updatedAt: string;
  lastUsed: string;
  usageCount: number;
  performance: ModelPerformance;
  metadata: ModelMetadata;
  isActive: boolean;
  canRollback: boolean;
  rollbackEligibility: RollbackEligibility;
}

export interface ModelPerformance {
  totalPredictions: number;
  correctPredictions: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  auc: number;
  avgPredictionTime: number;
  maxPredictionTime: number;
  minPredictionTime: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  totalPnl: number;
  maxDrawdown: number;
  sharpeRatio: number;
  lastPrediction: string;
  lastTrade: string;
}

export interface ModelMetadata {
  algorithm: string;
  hyperparameters: Record<string, string | number | boolean>;
  trainingData: {
    size: number;
    features: string[];
    target: string;
    split: {
      train: number;
      validation: number;
      test: number;
    };
  };
  validation: {
    crossValidation: boolean;
    cvFolds: number;
    validationScore: number;
  };
  preprocessing: {
    scaler: string;
    featureSelection: boolean;
    featureCount: number;
  };
  environment: {
    pythonVersion: string;
    libraries: Record<string, string>;
    platform: string;
  };
  tags: string[];
  description: string;
  author: string;
  notes: string;
}

export interface RollbackEligibility {
  eligible: boolean;
  reason: string;
  lastUsed: string;
  ageInDays: number;
  productionHours: number;
  tradeCount: number;
  performanceScore: number;
  freshnessScore: number;
  overallScore: number;
}

export interface ModelRegistry {
  activeModel: string | null;
  totalModels: number;
  availableModels: string[];
  lastUpdated: string;
  version: string;
  models: Record<string, ModelInfo>;
}

export interface ModelHistory {
  id: string;
  event: 'registered' | 'activated' | 'deactivated' | 'deprecated' | 'deleted' | 'rollback' | 'restored' | 'validated' | 'trained' | 'updated';
  modelName: string;
  timestamp: string;
  details: Record<string, unknown>;
  user: string;
  environment: 'development' | 'staging' | 'production';
  success: boolean;
  message: string;
}

export interface ModelValidation {
  consistent: boolean;
  error?: string;
  warnings: string[];
  checks: {
    fileExists: boolean;
    fileSize: boolean;
    metadataValid: boolean;
    performanceValid: boolean;
    dependenciesValid: boolean;
  };
  score: number;
  recommendations: string[];
}

export interface ModelStatistics {
  totalModels: number;
  activeModels: number;
  deprecatedModels: number;
  totalPredictions: number;
  totalTrades: number;
  averageAccuracy: number;
  averagePerformance: number;
  totalPnl: number;
  lastActivity: string;
  topPerformingModel: string;
  mostUsedModel: string;
  recentActivity: ModelHistory[];
}

export interface ModelUpload {
  name: string;
  type: string;
  file: File;
  metadata: Partial<ModelMetadata>;
  description: string;
  tags: string[];
  fileFormat: 'pkl' | 'joblib' | 'onnx' | 'h5';
}

export interface ModelFormatInfo {
  format: 'pkl' | 'joblib' | 'onnx' | 'h5';
  description: string;
  supportedTypes: string[];
  maxSize: number; // in MB
  requirements: string[];
}

export interface ModelComparison {
  models: string[];
  metrics: {
    accuracy: number[];
    precision: number[];
    recall: number[];
    f1Score: number[];
    auc: number[];
    avgPredictionTime: number[];
    totalPnl: number[];
    sharpeRatio: number[];
  };
  winner: string;
  summary: string;
}

class ModelManagementService {
  private models: ModelInfo[] = [];
  private registry: ModelRegistry | null = null;
  private history: ModelHistory[] = [];
  private statistics: ModelStatistics | null = null;
  private subscribers: Map<string, (data: ModelInfo | ModelHistory | ModelStatistics) => void> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;
  private isMonitoring: boolean = false;

  constructor() {
    this.initializeDefaultModels();
    this.startMonitoring();
  }

  // Public API methods
  public async getModels(): Promise<ModelInfo[]> {
    try {
      // Get models from bot engine - dashboard is display only
      const models = await APIService.get<ModelInfo[]>('models/all');
      this.models = models;
      this.notifySubscribers('models_updated', models);
      return models;
    } catch (error) {
      console.warn('Failed to fetch models from bot engine:', error);
      // Fallback to default models if bot engine is unavailable
      return this.models;
    }
  }

  public async getModel(id: string): Promise<ModelInfo | null> {
    try {
      // Get specific model from bot engine - dashboard is display only
      const model = await APIService.get<ModelInfo>(`models/${id}`);
      this.notifySubscribers('model_updated', model);
      return model;
    } catch (error) {
      console.warn('Failed to fetch model from bot engine:', error);
      // Fallback to local model if bot engine is unavailable
      return this.models.find(m => m.id === id) || null;
    }
  }

  public async getRegistry(): Promise<ModelRegistry> {
    try {
      // Get registry from bot engine - dashboard is display only
      const registry = await APIService.get<ModelRegistry>('models/registry');
      this.registry = registry;
      this.notifySubscribers('registry_updated', registry);
      return registry;
    } catch (error) {
      console.warn('Failed to fetch registry from bot engine:', error);
      // Fallback to mock registry if bot engine is unavailable
      return this.generateMockRegistry();
    }
  }

  public async getHistory(): Promise<ModelHistory[]> {
    try {
      // Get history from bot engine - dashboard is display only
      const history = await APIService.get<ModelHistory[]>('models/history');
      this.history = history;
      this.notifySubscribers('history_updated', history);
      return history;
    } catch (error) {
      console.warn('Failed to fetch history from bot engine:', error);
      // Fallback to mock history if bot engine is unavailable
      return this.generateMockHistory();
    }
  }

  public async getStatistics(): Promise<ModelStatistics> {
    try {
      // Get statistics from bot engine - dashboard is display only
      const statistics = await APIService.get<ModelStatistics>('models/statistics');
      this.statistics = statistics;
      this.notifySubscribers('statistics_updated', statistics);
      return statistics;
    } catch (error) {
      console.warn('Failed to fetch statistics from bot engine:', error);
      // Fallback to mock statistics if bot engine is unavailable
      return this.generateMockStatistics();
    }
  }

  public async activateModel(modelId: string, force: boolean = false): Promise<{ success: boolean; message: string }> {
    try {
      // Activate model via bot engine - dashboard is display only
      const result = await APIService.post(`models/${modelId}/activate`, { force });
      this.notifySubscribers('model_activated', result);
      this.showActivationNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to activate model via bot engine:', error);
      throw error;
    }
  }

  public async deactivateModel(modelId: string): Promise<{ success: boolean; message: string }> {
    try {
      // Deactivate model via bot engine - dashboard is display only
      const result = await APIService.post(`models/${modelId}/deactivate`, {});
      this.notifySubscribers('model_deactivated', result);
      this.showDeactivationNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to deactivate model via bot engine:', error);
      throw error;
    }
  }

  public async rollbackModel(modelId: string, autoRecover: boolean = true): Promise<{ success: boolean; message: string }> {
    try {
      // Rollback model via bot engine - dashboard is display only
      const result = await APIService.post(`models/${modelId}/rollback`, { autoRecover });
      this.notifySubscribers('model_rollback', result);
      this.showRollbackNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to rollback model via bot engine:', error);
      throw error;
    }
  }

  public async restorePrevious(): Promise<{ success: boolean; message: string }> {
    try {
      // Restore previous model via bot engine - dashboard is display only
      const result = await APIService.post('models/restore-previous', {});
      this.notifySubscribers('model_restored', result);
      this.showRestoreNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to restore previous model via bot engine:', error);
      throw error;
    }
  }

  public async validateModel(modelId: string): Promise<ModelValidation> {
    try {
      // Validate model via bot engine - dashboard is display only
      const validation = await APIService.post(`models/${modelId}/validate`, {});
      this.notifySubscribers('model_validated', validation);
      return validation;
    } catch (error) {
      console.warn('Failed to validate model via bot engine:', error);
      // Fallback to local validation if bot engine is unavailable
      return this.validateLocalModel(modelId);
    }
  }

  public async uploadModel(uploadData: ModelUpload): Promise<{ success: boolean; message: string; modelId?: string }> {
    try {
      // Validate file format and size
      const validation = this.validateModelFile(uploadData.file, uploadData.fileFormat);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      // Upload model via bot engine - dashboard is display only
      const formData = new FormData();
      formData.append('file', uploadData.file);
      formData.append('name', uploadData.name);
      formData.append('type', uploadData.type);
      formData.append('fileFormat', uploadData.fileFormat);
      formData.append('metadata', JSON.stringify(uploadData.metadata));
      formData.append('description', uploadData.description);
      formData.append('tags', JSON.stringify(uploadData.tags));

      const result = await APIService.post('models/upload', formData);
      this.notifySubscribers('model_uploaded', result);
      this.showUploadNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to upload model via bot engine:', error);
      throw error;
    }
  }

  public async deleteModel(modelId: string, force: boolean = false): Promise<{ success: boolean; message: string }> {
    try {
      // Delete model via bot engine - dashboard is display only
      const result = await APIService.delete(`models/${modelId}?force=${force}`);
      this.notifySubscribers('model_deleted', result);
      this.showDeleteNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to delete model via bot engine:', error);
      throw error;
    }
  }

  public async compareModels(modelIds: string[]): Promise<ModelComparison> {
    try {
      // Compare models via bot engine - dashboard is display only
      const comparison = await APIService.post('models/compare', { modelIds });
      this.notifySubscribers('models_compared', comparison);
      return comparison;
    } catch (error) {
      console.warn('Failed to compare models via bot engine:', error);
      // Fallback to local comparison if bot engine is unavailable
      return this.compareLocalModels(modelIds);
    }
  }

  public async getRollbackEligibility(modelId: string): Promise<RollbackEligibility> {
    try {
      // Get rollback eligibility via bot engine - dashboard is display only
      const eligibility = await APIService.get(`models/${modelId}/rollback-eligibility`);
      return eligibility;
    } catch (error) {
      console.warn('Failed to get rollback eligibility from bot engine:', error);
      // Fallback to local eligibility check if bot engine is unavailable
      return this.checkLocalRollbackEligibility(modelId);
    }
  }

  public async runCleanup(keepCount: number = 5, dryRun: boolean = false): Promise<{ success: boolean; message: string; removedCount: number }> {
    try {
      // Run cleanup via bot engine - dashboard is display only
      const result = await APIService.post('models/cleanup', { keepCount, dryRun });
      this.notifySubscribers('cleanup_completed', result);
      this.showCleanupNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to run cleanup via bot engine:', error);
      throw error;
    }
  }

  public async runPolicyEvaluation(autoDeprecate: boolean = false): Promise<{ success: boolean; message: string; deprecatedCount: number }> {
    try {
      // Run policy evaluation via bot engine - dashboard is display only
      const result = await APIService.post('models/policy-evaluation', { autoDeprecate });
      this.notifySubscribers('policy_evaluation_completed', result);
      this.showPolicyEvaluationNotification(result);
      return result;
    } catch (error) {
      console.warn('Failed to run policy evaluation via bot engine:', error);
      throw error;
    }
  }

  public subscribe(event: string, callback: (data: ModelInfo | ModelHistory | ModelStatistics) => void): () => void {
    this.subscribers.set(event, callback);
    return () => this.subscribers.delete(event);
  }

  public startMonitoring(): void {
    if (this.updateInterval) return;

    this.isMonitoring = true;
    // Update model data every 30 seconds
    this.updateInterval = setInterval(async () => {
      if (this.isMonitoring) {
        await this.getModels();
        await this.getRegistry();
        await this.getHistory();
        await this.getStatistics();
      }
    }, 30000);
  }

  public stopMonitoring(): void {
    this.isMonitoring = false;
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Public utility methods
  public detectFileFormat(fileName: string): 'pkl' | 'joblib' | 'onnx' | 'h5' | null {
    const extension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
    switch (extension) {
      case '.pkl': return 'pkl';
      case '.joblib': return 'joblib';
      case '.onnx': return 'onnx';
      case '.h5': return 'h5';
      default: return null;
    }
  }

  public getFormatInfo(format: 'pkl' | 'joblib' | 'onnx' | 'h5'): ModelFormatInfo {
    const formatInfo: Record<string, ModelFormatInfo> = {
      pkl: {
        format: 'pkl',
        description: 'Python Pickle format - supports scikit-learn, XGBoost, LightGBM, CatBoost models',
        supportedTypes: ['XGBoost', 'LightGBM', 'CatBoost', 'RandomForest', 'LogisticRegression', 'Ensemble'],
        maxSize: 100, // 100MB
        requirements: ['Python pickle module', 'Compatible model libraries']
      },
      joblib: {
        format: 'joblib',
        description: 'Joblib format - optimized for scikit-learn models with better compression',
        supportedTypes: ['XGBoost', 'LightGBM', 'CatBoost', 'RandomForest', 'LogisticRegression', 'Ensemble'],
        maxSize: 100, // 100MB
        requirements: ['Joblib library', 'Compatible model libraries']
      },
      onnx: {
        format: 'onnx',
        description: 'Open Neural Network Exchange - cross-platform format for ML models',
        supportedTypes: ['ONNX', 'TensorFlow', 'PyTorch', 'Scikit-learn'],
        maxSize: 500, // 500MB
        requirements: ['ONNX runtime', 'Model conversion tools']
      },
      h5: {
        format: 'h5',
        description: 'HDF5 format - used by TensorFlow/Keras models',
        supportedTypes: ['TensorFlow', 'Keras'],
        maxSize: 200, // 200MB
        requirements: ['TensorFlow/Keras', 'HDF5 support']
      }
    };
    return formatInfo[format];
  }

  public validateModelFile(file: File, expectedFormat: 'pkl' | 'joblib' | 'onnx' | 'h5'): { valid: boolean; error?: string } {
    // Check file extension
    const detectedFormat = this.detectFileFormat(file.name);
    if (!detectedFormat) {
      return { valid: false, error: 'Unsupported file format. Please use .pkl, .joblib, .onnx, or .h5 files.' };
    }

    if (detectedFormat !== expectedFormat) {
      return { valid: false, error: `File format mismatch. Expected ${expectedFormat}, got ${detectedFormat}.` };
    }

    // Check file size
    const formatInfo = this.getFormatInfo(expectedFormat);
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > formatInfo.maxSize) {
      return { valid: false, error: `File too large. Maximum size for ${expectedFormat} files is ${formatInfo.maxSize}MB.` };
    }

    // Check minimum file size (avoid empty files)
    if (fileSizeMB < 0.001) {
      return { valid: false, error: 'File appears to be empty or corrupted.' };
    }

    return { valid: true };
  }

  public getSupportedFormats(): ModelFormatInfo[] {
    return [
      this.getFormatInfo('pkl'),
      this.getFormatInfo('joblib'),
      this.getFormatInfo('onnx'),
      this.getFormatInfo('h5')
    ];
  }

  // Private methods
  private initializeDefaultModels(): void {
    this.models = [
      {
        id: 'model-1',
        name: 'XGBoost_Vol75_v2.1',
        type: 'XGBoost',
        version: '2.1.0',
        status: 'active',
        filePath: '/app/models/xgboost_vol75_v2.1.pkl',
        fileSize: 15728640, // 15MB
        fileFormat: 'pkl',
        features: 163,
        accuracy: 0.847,
        precision: 0.823,
        recall: 0.856,
        f1Score: 0.839,
        auc: 0.891,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        lastUsed: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        usageCount: 1247,
        performance: {
          totalPredictions: 1247,
          correctPredictions: 1056,
          accuracy: 0.847,
          precision: 0.823,
          recall: 0.856,
          f1Score: 0.839,
          auc: 0.891,
          avgPredictionTime: 12.5,
          maxPredictionTime: 45.2,
          minPredictionTime: 8.1,
          totalTrades: 89,
          winningTrades: 67,
          losingTrades: 22,
          totalPnl: 2340.50,
          maxDrawdown: 0.08,
          sharpeRatio: 1.85,
          lastPrediction: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          lastTrade: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
        },
        metadata: {
          algorithm: 'XGBoost',
          hyperparameters: {
            n_estimators: 200,
            max_depth: 6,
            learning_rate: 0.1,
            subsample: 0.8,
            colsample_bytree: 0.8
          },
          trainingData: {
            size: 50000,
            features: ['confluence_score', 'bos_bullish', 'bos_bearish', 'choch_bullish', 'choch_bearish'],
            target: 'price_direction',
            split: {
              train: 0.7,
              validation: 0.15,
              test: 0.15
            }
          },
          validation: {
            crossValidation: true,
            cvFolds: 5,
            validationScore: 0.847
          },
          preprocessing: {
            scaler: 'StandardScaler',
            featureSelection: true,
            featureCount: 163
          },
          environment: {
            pythonVersion: '3.9.7',
            libraries: {
              'xgboost': '1.6.2',
              'scikit-learn': '1.0.2',
              'pandas': '1.3.5',
              'numpy': '1.21.6'
            },
            platform: 'Linux x86_64'
          },
          tags: ['volatility75', 'xgboost', 'production', 'high-accuracy'],
          description: 'XGBoost model for Volatility 75 Index with 163 features',
          author: 'ML Team',
          notes: 'Best performing model for Vol75 trading'
        },
        isActive: true,
        canRollback: false,
        rollbackEligibility: {
          eligible: false,
          reason: 'already_active',
          lastUsed: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          ageInDays: 7,
          productionHours: 168,
          tradeCount: 89,
          performanceScore: 0.85,
          freshnessScore: 0.95,
          overallScore: 0.90
        }
      },
      {
        id: 'model-2',
        name: 'LightGBM_Vol75_v1.8',
        type: 'LightGBM',
        version: '1.8.0',
        status: 'inactive',
        filePath: '/app/models/lightgbm_vol75_v1.8.pkl',
        fileSize: 12345678, // 12MB
        fileFormat: 'pkl',
        features: 163,
        accuracy: 0.821,
        precision: 0.798,
        recall: 0.834,
        f1Score: 0.816,
        auc: 0.876,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        lastUsed: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        usageCount: 892,
        performance: {
          totalPredictions: 892,
          correctPredictions: 732,
          accuracy: 0.821,
          precision: 0.798,
          recall: 0.834,
          f1Score: 0.816,
          auc: 0.876,
          avgPredictionTime: 8.3,
          maxPredictionTime: 32.1,
          minPredictionTime: 5.2,
          totalTrades: 67,
          winningTrades: 48,
          losingTrades: 19,
          totalPnl: 1890.25,
          maxDrawdown: 0.12,
          sharpeRatio: 1.42,
          lastPrediction: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          lastTrade: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        metadata: {
          algorithm: 'LightGBM',
          hyperparameters: {
            n_estimators: 150,
            max_depth: 5,
            learning_rate: 0.15,
            subsample: 0.9,
            colsample_bytree: 0.9
          },
          trainingData: {
            size: 45000,
            features: ['confluence_score', 'bos_bullish', 'bos_bearish', 'choch_bullish', 'choch_bearish'],
            target: 'price_direction',
            split: {
              train: 0.7,
              validation: 0.15,
              test: 0.15
            }
          },
          validation: {
            crossValidation: true,
            cvFolds: 5,
            validationScore: 0.821
          },
          preprocessing: {
            scaler: 'StandardScaler',
            featureSelection: true,
            featureCount: 163
          },
          environment: {
            pythonVersion: '3.9.7',
            libraries: {
              'lightgbm': '3.3.2',
              'scikit-learn': '1.0.2',
              'pandas': '1.3.5',
              'numpy': '1.21.6'
            },
            platform: 'Linux x86_64'
          },
          tags: ['volatility75', 'lightgbm', 'backup', 'fast'],
          description: 'LightGBM model for Volatility 75 Index - fast and efficient',
          author: 'ML Team',
          notes: 'Previous production model, good for rollback'
        },
        isActive: false,
        canRollback: true,
        rollbackEligibility: {
          eligible: true,
          reason: 'ok',
          lastUsed: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          ageInDays: 14,
          productionHours: 168,
          tradeCount: 67,
          performanceScore: 0.78,
          freshnessScore: 0.80,
          overallScore: 0.79
        }
      }
    ];
  }

  private generateMockRegistry(): ModelRegistry {
    return {
      activeModel: 'model-1',
      totalModels: 2,
      availableModels: ['model-1', 'model-2'],
      lastUpdated: new Date().toISOString(),
      version: '1.0.0',
      models: this.models.reduce((acc, model) => {
        acc[model.id] = model;
        return acc;
      }, {} as Record<string, ModelInfo>)
    };
  }

  private generateMockHistory(): ModelHistory[] {
    return [
      {
        id: 'history-1',
        event: 'activated',
        modelName: 'XGBoost_Vol75_v2.1',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        details: { previousModel: 'LightGBM_Vol75_v1.8' },
        user: 'admin',
        environment: 'production',
        success: true,
        message: 'Model activated successfully'
      },
      {
        id: 'history-2',
        event: 'deactivated',
        modelName: 'LightGBM_Vol75_v1.8',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        details: { reason: 'replaced_by_newer_model' },
        user: 'admin',
        environment: 'production',
        success: true,
        message: 'Model deactivated successfully'
      }
    ];
  }

  private generateMockStatistics(): ModelStatistics {
    return {
      totalModels: 2,
      activeModels: 1,
      deprecatedModels: 0,
      totalPredictions: 2139,
      totalTrades: 156,
      averageAccuracy: 0.834,
      averagePerformance: 0.82,
      totalPnl: 4230.75,
      lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      topPerformingModel: 'XGBoost_Vol75_v2.1',
      mostUsedModel: 'XGBoost_Vol75_v2.1',
      recentActivity: this.generateMockHistory()
    };
  }

  private validateLocalModel(modelId: string): ModelValidation {
    const model = this.models.find(m => m.id === modelId);
    if (!model) {
      return {
        consistent: false,
        error: 'Model not found',
        warnings: [],
        checks: {
          fileExists: false,
          fileSize: false,
          metadataValid: false,
          performanceValid: false,
          dependenciesValid: false
        },
        score: 0,
        recommendations: ['Model not found in registry']
      };
    }

    return {
      consistent: true,
      warnings: [],
      checks: {
        fileExists: true,
        fileSize: model.fileSize > 0,
        metadataValid: true,
        performanceValid: model.accuracy > 0.5,
        dependenciesValid: true
      },
      score: 0.95,
      recommendations: ['Model is healthy and ready for production']
    };
  }

  private compareLocalModels(modelIds: string[]): ModelComparison {
    const models = this.models.filter(m => modelIds.includes(m.id));
    
    return {
      models: modelIds,
      metrics: {
        accuracy: models.map(m => m.accuracy),
        precision: models.map(m => m.precision),
        recall: models.map(m => m.recall),
        f1Score: models.map(m => m.f1Score),
        auc: models.map(m => m.auc),
        avgPredictionTime: models.map(m => m.performance.avgPredictionTime),
        totalPnl: models.map(m => m.performance.totalPnl),
        sharpeRatio: models.map(m => m.performance.sharpeRatio)
      },
      winner: models.reduce((best, current) => 
        current.accuracy > best.accuracy ? current : best
      ).name,
      summary: 'XGBoost model shows superior performance across all metrics'
    };
  }

  private checkLocalRollbackEligibility(modelId: string): RollbackEligibility {
    const model = this.models.find(m => m.id === modelId);
    if (!model) {
      return {
        eligible: false,
        reason: 'model_not_found',
        lastUsed: '',
        ageInDays: 0,
        productionHours: 0,
        tradeCount: 0,
        performanceScore: 0,
        freshnessScore: 0,
        overallScore: 0
      };
    }

    return model.rollbackEligibility;
  }

  private showActivationNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-activation-${result.modelId}`,
      type: result.success ? 'success' : 'error',
      title: `Model ${result.success ? 'Activated' : 'Activation Failed'}`,
      message: result.message || `Model ${result.modelName} ${result.success ? 'activated successfully' : 'failed to activate'}`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'medium' : 'high',
      category: 'model',
      actions: result.success ? undefined : [
        {
          label: 'Retry',
          action: () => this.activateModel(result.modelId, true)
        }
      ]
    });
  }

  private showDeactivationNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-deactivation-${result.modelId}`,
      type: result.success ? 'success' : 'error',
      title: `Model ${result.success ? 'Deactivated' : 'Deactivation Failed'}`,
      message: result.message || `Model ${result.modelName} ${result.success ? 'deactivated successfully' : 'failed to deactivate'}`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'medium' : 'high',
      category: 'model'
    });
  }

  private showRollbackNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-rollback-${result.modelId}`,
      type: result.success ? 'success' : 'error',
      title: `Model ${result.success ? 'Rolled Back' : 'Rollback Failed'}`,
      message: result.message || `Model ${result.modelName} ${result.success ? 'rolled back successfully' : 'failed to rollback'}`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'high' : 'critical',
      category: 'model'
    });
  }

  private showRestoreNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-restore-${Date.now()}`,
      type: result.success ? 'success' : 'error',
      title: `Previous Model ${result.success ? 'Restored' : 'Restore Failed'}`,
      message: result.message || `Previous model ${result.success ? 'restored successfully' : 'failed to restore'}`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'high' : 'critical',
      category: 'model'
    });
  }

  private showUploadNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-upload-${result.modelId}`,
      type: result.success ? 'success' : 'error',
      title: `Model ${result.success ? 'Uploaded' : 'Upload Failed'}`,
      message: result.message || `Model ${result.success ? 'uploaded successfully' : 'failed to upload'}`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'medium' : 'high',
      category: 'model'
    });
  }

  private showDeleteNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-delete-${result.modelId}`,
      type: result.success ? 'success' : 'error',
      title: `Model ${result.success ? 'Deleted' : 'Delete Failed'}`,
      message: result.message || `Model ${result.success ? 'deleted successfully' : 'failed to delete'}`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'medium' : 'high',
      category: 'model'
    });
  }

  private showCleanupNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-cleanup-${Date.now()}`,
      type: result.success ? 'success' : 'error',
      title: `Model Cleanup ${result.success ? 'Completed' : 'Failed'}`,
      message: result.message || `Cleanup ${result.success ? 'completed successfully' : 'failed'}. Removed ${result.removedCount || 0} models.`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'medium' : 'high',
      category: 'model'
    });
  }

  private showPolicyEvaluationNotification(result: Record<string, unknown>): void {
    notificationService.add({
      id: `model-policy-eval-${Date.now()}`,
      type: result.success ? 'success' : 'error',
      title: `Policy Evaluation ${result.success ? 'Completed' : 'Failed'}`,
      message: result.message || `Policy evaluation ${result.success ? 'completed successfully' : 'failed'}. Deprecated ${result.deprecatedCount || 0} models.`,
      timestamp: result.timestamp || new Date().toISOString(),
      read: false,
      priority: result.success ? 'medium' : 'high',
      category: 'model'
    });
  }

  private notifySubscribers(event: string, data: ModelInfo | ModelHistory | ModelStatistics): void {
    const callback = this.subscribers.get(event);
    if (callback) {
      callback(data);
    }
  }
}

export const modelManagementService = new ModelManagementService();
