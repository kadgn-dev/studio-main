import { APIService } from '@/lib/api';
import { API_CONFIG } from '@/lib/api-config';

interface PollingConfig {
  interval: number;
  enabled: boolean;
  priority: 'high' | 'medium' | 'low';
}

interface PollingTask {
  id: string;
  name: string;
  config: PollingConfig;
  handler: () => Promise<void>;
  lastRun: number;
  errorCount: number;
}

class CentralizedPollingService {
  private static instance: CentralizedPollingService;
  private tasks: Map<string, PollingTask> = new Map();
  private mainInterval: NodeJS.Timeout | null = null;
  private isRunning = false;
  private subscribers: Map<string, Set<(data: unknown) => void>> = new Map();

  private constructor() {
    this.initializeDefaultTasks();
  }

  public static getInstance(): CentralizedPollingService {
    if (!CentralizedPollingService.instance) {
      CentralizedPollingService.instance = new CentralizedPollingService();
    }
    return CentralizedPollingService.instance;
  }

  private initializeDefaultTasks() {
    // High priority tasks (every 8 seconds - reduced to prevent performance violations)
    this.addTask('bot-status', {
      interval: API_CONFIG.HIGH_PRIORITY_POLL_INTERVAL,
      enabled: true,
      priority: 'high'
    }, async () => {
      try {
        const status = await APIService.get('bot/status');
        this.notifySubscribers('bot-status', status);
      } catch (error) {
        console.warn('Bot status polling failed:', error);
      }
    });

    // Medium priority tasks (every 15 seconds)
    this.addTask('risk-metrics', {
      interval: 15000,
      enabled: true,
      priority: 'medium'
    }, async () => {
      try {
        const metrics = await APIService.get('risk/metrics');
        this.notifySubscribers('risk-metrics', metrics);
      } catch (error) {
        console.warn('Risk metrics polling failed:', error);
      }
    });

    this.addTask('risk-alerts', {
      interval: 15000,
      enabled: true,
      priority: 'medium'
    }, async () => {
      try {
        const alerts = await APIService.get('risk/alerts');
        this.notifySubscribers('risk-alerts', alerts);
      } catch (error) {
        console.warn('Risk alerts polling failed:', error);
      }
    });

    this.addTask('portfolio-risk', {
      interval: 15000,
      enabled: true,
      priority: 'medium'
    }, async () => {
      try {
        const portfolio = await APIService.get('risk/portfolio');
        this.notifySubscribers('portfolio-risk', portfolio);
      } catch (error) {
        console.warn('Portfolio risk polling failed:', error);
      }
    });

    // Low priority tasks (every 30 seconds)
    this.addTask('market-data', {
      interval: 30000,
      enabled: true,
      priority: 'low'
    }, async () => {
      try {
        const marketData = await APIService.get('market-data/live?symbols=Volatility%2075%20Index,Volatility%20100%20Index,Volatility%20150%20Index,Boom%20500%20Index,Crash%201000%20Index');
        this.notifySubscribers('market-data', marketData);
      } catch (error) {
        console.warn('Market data polling failed:', error);
      }
    });

    this.addTask('analytics', {
      interval: 30000,
      enabled: true,
      priority: 'low'
    }, async () => {
      try {
        const analytics = await APIService.get('analytics');
        this.notifySubscribers('analytics', analytics);
      } catch (error) {
        console.warn('Analytics polling failed:', error);
      }
    });

    this.addTask('insights', {
      interval: 30000,
      enabled: true,
      priority: 'low'
    }, async () => {
      try {
        const insights = await APIService.get('insights');
        this.notifySubscribers('insights', insights);
      } catch (error) {
        console.warn('Insights polling failed:', error);
      }
    });

    this.addTask('market-analysis', {
      interval: 30000,
      enabled: true,
      priority: 'low'
    }, async () => {
      try {
        const analysis = await APIService.get('market-analysis');
        this.notifySubscribers('market-analysis', analysis);
      } catch (error) {
        console.warn('Market analysis polling failed:', error);
      }
    });

    this.addTask('predictions', {
      interval: 30000,
      enabled: true,
      priority: 'low'
    }, async () => {
      try {
        const predictions = await APIService.get('predictions');
        this.notifySubscribers('predictions', predictions);
      } catch (error) {
        console.warn('Predictions polling failed:', error);
      }
    });
  }

  public addTask(id: string, config: PollingConfig, handler: () => Promise<void>) {
    this.tasks.set(id, {
      id,
      name: id,
      config,
      handler,
      lastRun: 0,
      errorCount: 0
    });
  }

  public removeTask(id: string) {
    this.tasks.delete(id);
  }

  public start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.mainInterval = setInterval(() => {
      this.runTasks();
    }, 5000); // Check every 5 seconds to reduce CPU usage and prevent violations

    console.log('Centralized polling service started');
  }

  public stop() {
    if (this.mainInterval) {
      clearInterval(this.mainInterval);
      this.mainInterval = null;
    }
    this.isRunning = false;
    console.log('Centralized polling service stopped');
  }

  private async runTasks() {
    const now = Date.now();
    
    for (const [id, task] of this.tasks) {
      if (!task.config.enabled) continue;
      
      const timeSinceLastRun = now - task.lastRun;
      if (timeSinceLastRun >= task.config.interval) {
        try {
          await task.handler();
          task.lastRun = now;
          task.errorCount = 0;
        } catch (error) {
          task.errorCount++;
          console.error(`Task ${id} failed (${task.errorCount} times):`, error);
          
          // Disable task if it fails too many times
          if (task.errorCount >= 5) {
            task.config.enabled = false;
            console.warn(`Task ${id} disabled due to repeated failures`);
          }
        }
      }
    }
  }

  public subscribe(event: string, callback: (data: unknown) => void) {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set());
    }
    this.subscribers.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      const subscribers = this.subscribers.get(event);
      if (subscribers) {
        subscribers.delete(callback);
        if (subscribers.size === 0) {
          this.subscribers.delete(event);
        }
      }
    };
  }

  private notifySubscribers(event: string, data: unknown) {
    const subscribers = this.subscribers.get(event);
    if (subscribers) {
      subscribers.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Subscriber callback failed for ${event}:`, error);
        }
      });
    }
  }

  public getStatus() {
    return {
      isRunning: this.isRunning,
      taskCount: this.tasks.size,
      enabledTasks: Array.from(this.tasks.values()).filter(t => t.config.enabled).length,
      tasks: Array.from(this.tasks.values()).map(task => ({
        id: task.id,
        name: task.name,
        enabled: task.config.enabled,
        interval: task.config.interval,
        priority: task.config.priority,
        lastRun: task.lastRun,
        errorCount: task.errorCount
      }))
    };
  }
}

export const centralizedPollingService = CentralizedPollingService.getInstance();
