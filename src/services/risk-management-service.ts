import { APIService } from '@/lib/api';
import { websocketManager, connectRiskWebSocket } from '@/lib/websocket-manager';

export interface OrderRequest {
  symbol: string;
  direction: 'LONG' | 'SHORT';
  entry_price: number;
  risk_amount?: number;
  size?: number;
  confidence: number;
  metadata: Record<string, any>;
}

export interface RiskAssessment {
  allowed: boolean;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  risk_score: number;
  message?: string;
}

export interface PortfolioRisk {
  account_id: string;
  total_equity: number;
  used_margin: number;
  free_margin: number;
  risk_utilization: number;
  max_drawdown: number;
  current_drawdown: number;
  var_95: number;
  var_99: number;
  open_positions: number;
  total_pnl: number;
  unrealized_pnl: number;
  last_updated: string;
}

export interface RiskAlert {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  symbol?: string;
  message: string;
  value: number;
  threshold: number;
  timestamp: string;
  acknowledged: boolean;
  resolved: boolean;
}

export class RiskManagementService {
  private connectionId: string = 'risk-management';
  private unsubscribeFunctions: Map<string, () => void> = new Map();

  constructor() {
    // APIService is an object, not a class
  }

  async assessTradeRisk(order: OrderRequest, features: any, account: any, market: any) {
    try {
      const response = await APIService.post('/risk-management/assess', {
        order, features, account, market
      });
      return response.data;
    } catch (error) {
      console.error('Failed to assess trade risk:', error);
      throw error;
    }
  }

  async getPortfolioRisk(accountId: string): Promise<PortfolioRisk> {
    try {
      const response = await APIService.get(`/risk-management/portfolio/${accountId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get portfolio risk:', error);
      throw error;
    }
  }

  async getRiskAlerts(severity?: string, activeOnly: boolean = true) {
    try {
      const params: Record<string, any> = { active_only: activeOnly };
      if (severity) params.severity = severity;

      const response = await APIService.get('/risk-management/alerts', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get risk alerts:', error);
      throw error;
    }
  }

  async acknowledgeAlert(alertId: string): Promise<boolean> {
    try {
      const response = await APIService.post(`/risk-management/alerts/${alertId}/acknowledge`);
      return response.success;
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
      throw error;
    }
  }

  async connectWebSocket(clientId: string = 'dashboard'): Promise<void> {
    try {
      const connectionId = `${this.connectionId}-${clientId}`;
      await connectRiskWebSocket(clientId);
      console.log('Risk Management WebSocket connected via centralized manager');
    } catch (error) {
      console.error('Failed to connect Risk Management WebSocket:', error);
    }
  }

  subscribe(eventType: string, callback: (data: any) => void): () => void {
    const connectionId = `${this.connectionId}-dashboard`;
    const unsubscribe = websocketManager.subscribe(connectionId, eventType, callback);
    this.unsubscribeFunctions.set(eventType, unsubscribe);
    return unsubscribe;
  }

  disconnect(): void {
    // Unsubscribe from all events
    for (const unsubscribe of this.unsubscribeFunctions.values()) {
      unsubscribe();
    }
    this.unsubscribeFunctions.clear();
    
    // Disconnect the WebSocket
    const connectionId = `${this.connectionId}-dashboard`;
    websocketManager.disconnect(connectionId);
  }

  isConnected(): boolean {
    const connectionId = `${this.connectionId}-dashboard`;
    const status = websocketManager.getConnectionStatus(connectionId);
    return status?.isConnected || false;
  }
}

export const riskManagementService = new RiskManagementService();