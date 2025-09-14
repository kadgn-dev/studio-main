"use client"

// Simple model service for demonstration purposes
// In a real implementation, this would interface with the bot engine

export interface SimpleModelInfo {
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
  isActive: boolean;
  filePath?: string;
}

class SimpleModelService {
  private static instance: SimpleModelService;
  private models: SimpleModelInfo[] = [];
  private subscribers: Map<string, ((data: any) => void)[]> = new Map();

  private constructor() {
    this.initializeMockModels();
  }

  public static getInstance(): SimpleModelService {
    if (!SimpleModelService.instance) {
      SimpleModelService.instance = new SimpleModelService();
    }
    return SimpleModelService.instance;
  }

  private initializeMockModels(): void {
    this.models = [
      {
        id: '1',
        name: 'Vol75_ICT_Model_v2.1',
        type: 'XGBoost',
        version: '2.1.0',
        status: 'active',
        accuracy: 0.847,
        precision: 0.823,
        recall: 0.856,
        f1Score: 0.839,
        createdAt: '2024-01-15T10:30:00Z',
        lastUsed: '2024-01-20T14:22:00Z',
        usageCount: 1247,
        fileSize: 2.4,
        isActive: true,
        filePath: '/models/vol75_ict_v2.1.pkl'
      },
      {
        id: '2',
        name: 'Vol75_SMC_Model_v1.8',
        type: 'LightGBM',
        version: '1.8.0',
        status: 'inactive',
        accuracy: 0.812,
        precision: 0.798,
        recall: 0.821,
        f1Score: 0.809,
        createdAt: '2024-01-10T09:15:00Z',
        lastUsed: '2024-01-18T11:45:00Z',
        usageCount: 892,
        fileSize: 1.8,
        isActive: false,
        filePath: '/models/vol75_smc_v1.8.pkl'
      },
      {
        id: '3',
        name: 'Vol75_Confluence_Model_v3.0',
        type: 'CatBoost',
        version: '3.0.0',
        status: 'training',
        accuracy: 0.0,
        precision: 0.0,
        recall: 0.0,
        f1Score: 0.0,
        createdAt: '2024-01-20T16:00:00Z',
        lastUsed: 'Never',
        usageCount: 0,
        fileSize: 0,
        isActive: false
      }
    ];
  }

  public async getModels(): Promise<SimpleModelInfo[]> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...this.models];
  }

  public async loadModel(modelId: string): Promise<SimpleModelInfo | null> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const model = this.models.find(m => m.id === modelId);
    if (model) {
      // Simulate model loading
      console.log(`Loading model: ${model.name} from ${model.filePath}`);
      return model;
    }
    return null;
  }

  public async activateModel(modelId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const modelIndex = this.models.findIndex(m => m.id === modelId);
    if (modelIndex === -1) return false;

    // Deactivate all other models
    this.models.forEach(model => {
      if (model.id !== modelId) {
        model.isActive = false;
        model.status = 'inactive';
      }
    });

    // Activate the selected model
    this.models[modelIndex].isActive = true;
    this.models[modelIndex].status = 'active';
    this.models[modelIndex].lastUsed = new Date().toISOString();

    this.notifySubscribers('models_updated', this.models);
    console.log(`Model activated: ${this.models[modelIndex].name}`);
    return true;
  }

  public async deactivateModel(modelId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const modelIndex = this.models.findIndex(m => m.id === modelId);
    if (modelIndex === -1) return false;

    this.models[modelIndex].isActive = false;
    this.models[modelIndex].status = 'inactive';

    this.notifySubscribers('models_updated', this.models);
    console.log(`Model deactivated: ${this.models[modelIndex].name}`);
    return true;
  }

  public async uploadModel(modelData: Partial<SimpleModelInfo>): Promise<SimpleModelInfo> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newModel: SimpleModelInfo = {
      id: Date.now().toString(),
      name: modelData.name || 'New Model',
      type: modelData.type || 'XGBoost',
      version: modelData.version || '1.0.0',
      status: 'validating',
      accuracy: 0,
      precision: 0,
      recall: 0,
      f1Score: 0,
      createdAt: new Date().toISOString(),
      lastUsed: 'Never',
      usageCount: 0,
      fileSize: modelData.fileSize || 0,
      isActive: false,
      filePath: `/models/${modelData.name?.toLowerCase().replace(/\s+/g, '_')}.pkl`
    };

    this.models.unshift(newModel);
    this.notifySubscribers('models_updated', this.models);
    console.log(`Model uploaded: ${newModel.name}`);
    return newModel;
  }

  public async deleteModel(modelId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const modelIndex = this.models.findIndex(m => m.id === modelId);
    if (modelIndex === -1) return false;

    const deletedModel = this.models.splice(modelIndex, 1)[0];
    this.notifySubscribers('models_updated', this.models);
    console.log(`Model deleted: ${deletedModel.name}`);
    return true;
  }

  public subscribe(event: string, callback: (data: any) => void): () => void {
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

  public async validateModel(modelId: string): Promise<{ valid: boolean; errors: string[] }> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const model = this.models.find(m => m.id === modelId);
    if (!model) {
      return { valid: false, errors: ['Model not found'] };
    }

    // Simulate validation
    const errors: string[] = [];
    
    if (model.accuracy < 0.7) {
      errors.push('Accuracy below minimum threshold (70%)');
    }
    
    if (model.fileSize === 0) {
      errors.push('Model file is empty or corrupted');
    }

    if (model.type === 'Unknown') {
      errors.push('Unsupported model type');
    }

    const valid = errors.length === 0;
    
    if (valid) {
      // Update model status to active if validation passes
      model.status = 'active';
      this.notifySubscribers('models_updated', this.models);
    }

    return { valid, errors };
  }
}

export const simpleModelService = SimpleModelService.getInstance();
