/**
 * Risk Management Dashboard Component
 * 
 * Comprehensive 6-tab dashboard for risk management including:
 * - Risk Assessment
 * - Position Sizing
 * - Stop Loss Management
 * - Portfolio Risk
 * - Risk Alerts
 * - Risk Configuration
 */

import React, { useState, useEffect, useCallback } from 'react';

import { 
  Shield, 
  AlertTriangle, 
  BarChart3, 
  Settings, 
  Bell,
  Activity,
  Target,
  Zap
} from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { PortfolioRisk } from '@/services/risk-management-service';
import { PortfolioPosition } from '@/services/portfolio-service';


// Risk assessment will be loaded from bot engine
const defaultRiskAssessment = {
  overallRisk: 'Unknown',
  riskScore: 0,
  maxDrawdown: 0,
  var95: 0,
  var99: 0,
  sharpeRatio: 0,
  sortinoRatio: 0,
  calmarRatio: 0,
  winRate: 0,
  profitFactor: 0,
  maxConsecutiveLosses: 0,
  averageWin: 0,
  averageLoss: 0,
  riskPerTrade: 0,
  maxRiskPerDay: 0,
  correlationRisk: 0,
  volatilityRisk: 0,
  liquidityRisk: 'Unknown',
  marketRisk: 'Unknown',
  creditRisk: 'Unknown',
  operationalRisk: 'Unknown',
  allowed: false,
  severity: 'unknown',
  risk_score: 0,
  message: 'No data available',
  recommended_risk: 0
};

const mockPortfolioRisk = {
  totalValue: 100000,
  totalRisk: 5000,
  riskPercentage: 5.0,
  maxDrawdown: 8500,
  currentDrawdown: 1200,
  var95: -2500,
  var99: -4500,
  expectedShortfall: -3200,
  sharpeRatio: 1.2,
  sortinoRatio: 1.8,
  calmarRatio: 0.9,
  maxDrawdownDuration: 45,
  recoveryTime: 12,
  riskAdjustedReturn: 8.5,
  volatility: 12.5,
  beta: 0.85,
  correlation: 0.35,
  diversificationRatio: 1.8,
  concentrationRisk: 'Medium',
  liquidityRisk: 'Low',
  marketRisk: 'Medium',
  creditRisk: 'Low',
  operationalRisk: 'Low',
  total_equity: 100000,
  unrealized_pnl: 1500,
  risk_utilization: 0.25,
  used_margin: 15000,
  free_margin: 85000,
  open_positions: 2,
  total_pnl: 1500
};

const mockAlerts = [
  {
    id: 1,
    type: 'risk',
    severity: 'high',
    message: 'Portfolio risk exceeds 5% threshold',
    timestamp: new Date('2024-01-15T10:30:00Z'),
    acknowledged: false,
    action: 'Reduce position sizes'
  },
  {
    id: 2,
    type: 'drawdown',
    severity: 'medium',
    message: 'Current drawdown approaching 10% limit',
    timestamp: new Date('2024-01-15T09:15:00Z'),
    acknowledged: true,
    action: 'Monitor closely'
  },
  {
    id: 3,
    type: 'correlation',
    severity: 'low',
    message: 'High correlation detected between Volatility 75 Index and Volatility 100 Index',
    timestamp: new Date('2024-01-15T08:45:00Z'),
    acknowledged: false,
    action: 'Review position sizing'
  }
];

const mockPositions = [
  {
    id: 1,
    symbol: 'Volatility 75 Index',
    side: 'LONG',
    size: 100000,
    entryPrice: 1.1000,
    currentPrice: 1.1050,
    pnl: 500,
    pnlPercentage: 0.45,
    margin: 1000,
    marginPercentage: 1.0,
    risk: 250,
    riskPercentage: 0.25,
    stopLoss: 1.0950,
    takeProfit: 1.1100,
    timeInPosition: '2h 15m',
    openTime: new Date('2024-01-15T08:00:00Z')
  },
  {
    id: 2,
    symbol: 'Volatility 100 Index',
    side: 'SHORT',
    size: 50000,
    entryPrice: 1.2750,
    currentPrice: 1.2720,
    pnl: 150,
    pnlPercentage: 0.12,
    margin: 500,
    marginPercentage: 1.0,
    risk: 125,
    riskPercentage: 0.25,
    stopLoss: 1.2800,
    takeProfit: 1.2650,
    timeInPosition: '1h 30m',
    openTime: new Date('2024-01-15T09:30:00Z')
  }
];

export default function RiskManagementDashboard() {
  const [activeTab, setActiveTab] = useState('assessment');
  const [riskAssessment, setRiskAssessment] = useState(defaultRiskAssessment);
  const [portfolioRisk, setPortfolioRisk] = useState<PortfolioRisk | null>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [positions, setPositions] = useState<PortfolioPosition[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  // Risk Assessment Form
  const [assessmentForm, setAssessmentForm] = useState({
    symbol: 'Volatility 75 Index',
    direction: 'LONG',
    entry_price: 4500,
    risk_amount: 100,
    confidence: 0.8
  });

  // Position Sizing Form
  const [positionForm, setPositionForm] = useState({
    symbol: 'Volatility 75 Index',
    direction: 'LONG',
    entry_price: 4500,
    risk_amount: 100,
    method: 'fixed_percent'
  });

  // Stop Loss Form
  const [stopLossForm, setStopLossForm] = useState({
    symbol: 'Volatility 75 Index',
    direction: 'LONG',
    entry_price: 4500,
    method: 'basic'
  });

  // Risk Configuration
  const [riskConfig, setRiskConfig] = useState({
    max_risk_per_trade: 0.02,
    max_portfolio_risk: 0.1,
    max_drawdown: 0.15,
    enable_circuit_breaker: true,
    alert_thresholds: {
      LOW: 0.5,
      MEDIUM: 0.7,
      HIGH: 0.8,
      CRITICAL: 0.9
    }
  });

  // Load data from bot engine
  useEffect(() => {
    loadRiskData();
    
    // Set up real-time updates
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      loadRiskData();
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const loadRiskData = async () => {
    try {
      setLoading(true);
      
      // Load risk assessment data from bot engine
      const riskData = await fetch('/api/risk-management/assessment');
      if (riskData.ok) {
        const risk = await riskData.json();
        setRiskAssessment(risk);
      }
      
      // Load portfolio risk data from bot engine
      const portfolioData = await fetch('/api/risk-management/portfolio/default');
      if (portfolioData.ok) {
        const portfolio = await portfolioData.json();
        setPortfolioRisk(portfolio);
      }
      
      // Load risk alerts from bot engine
      const alertsData = await fetch('/api/risk-management/alerts');
      if (alertsData.ok) {
        const alerts = await alertsData.json();
        setAlerts(alerts);
      }
      
      // Load positions from bot engine
      const positionsData = await fetch('/api/portfolio/positions');
      if (positionsData.ok) {
        const positions = await positionsData.json();
        setPositions(positions.positions || []);
      }
      
      setIsConnected(true);
    } catch (error) {
      console.error('Failed to load risk data:', error);
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const handleRiskAssessment = useCallback(() => {
    // Simulate risk assessment
    const riskScore = Math.random();
    const allowed = riskScore < 0.7;
    const severity = riskScore < 0.3 ? 'LOW' : riskScore < 0.6 ? 'MEDIUM' : 'HIGH';
    
    setRiskAssessment(prev => ({
      ...prev,
      allowed,
      severity,
      risk_score: riskScore,
      message: allowed ? 'Trade approved' : 'Trade rejected due to high risk',
      recommended_risk: allowed ? 0.02 : 0.01
    }));
  }, []);

  const handlePositionSizeCalculation = useCallback(() => {
    // Simulate position size calculation
    const lots = assessmentForm.risk_amount / 1000; // Simplified calculation
    console.log('Calculated position size:', lots);
  }, [assessmentForm]);

  const handleStopLossCalculation = useCallback(() => {
    // Simulate stop loss calculation
    const stopLossPrice = stopLossForm.direction === 'LONG' 
      ? stopLossForm.entry_price * 0.99 
      : stopLossForm.entry_price * 1.01;
    console.log('Calculated stop loss:', stopLossPrice);
  }, [stopLossForm]);

  const handleAcknowledgeAlert = useCallback((alertId: number) => {     
    setAlerts(prev => prev.map(alert =>
      alert.id === alertId ? { ...alert, acknowledged: true } : alert   
    ));
  }, []);

  const handleResolveAlert = useCallback((alertId: number) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  }, []);

  const handleConfigUpdate = useCallback(() => {
    console.log('Risk configuration updated:', riskConfig);
  }, [riskConfig]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold">Risk Management Dashboard</h1>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-spin" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">Loading Risk Data</h3>
            <p className="text-sm text-muted-foreground">Connecting to bot engine...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Shield className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Risk Management Dashboard</h1>
        </div>
        <div className="flex items-center space-x-4">
          <Badge variant={isConnected ? "default" : "secondary"}>
            <Activity className="h-4 w-4 mr-1" />
            {isConnected ? 'Connected' : 'Disconnected'}
          </Badge>
          <span className="text-sm text-gray-500">
            Last update: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="assessment" className="flex items-center space-x-2">
            <Shield className="h-4 w-4" />
            <span>Assessment</span>
          </TabsTrigger>
          <TabsTrigger value="position-sizing" className="flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <span>Position Sizing</span>
          </TabsTrigger>
          <TabsTrigger value="stop-loss" className="flex items-center space-x-2">
            <Zap className="h-4 w-4" />
            <span>Stop Loss</span>
          </TabsTrigger>
          <TabsTrigger value="portfolio" className="flex items-center space-x-2">
            <BarChart3 className="h-4 w-4" />
            <span>Portfolio</span>
          </TabsTrigger>
          <TabsTrigger value="alerts" className="flex items-center space-x-2">
            <Bell className="h-4 w-4" />
            <span>Alerts</span>
          </TabsTrigger>
          <TabsTrigger value="config" className="flex items-center space-x-2">
            <Settings className="h-4 w-4" />
            <span>Config</span>
          </TabsTrigger>
        </TabsList>

        {/* Risk Assessment Tab */}
        <TabsContent value="assessment" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Risk Assessment</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="symbol">Symbol</Label>
                    <Input
                      id="symbol"
                      value={assessmentForm.symbol}
                      onChange={(e) => setAssessmentForm(prev => ({ ...prev, symbol: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="direction">Direction</Label>
                    <Select
                      value={assessmentForm.direction}
                      onValueChange={(value) => setAssessmentForm(prev => ({ ...prev, direction: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LONG">LONG</SelectItem>
                        <SelectItem value="SHORT">SHORT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="entry_price">Entry Price</Label>
                    <Input
                      id="entry_price"
                      type="number"
                      step="0.0001"
                      value={assessmentForm.entry_price}
                      onChange={(e) => setAssessmentForm(prev => ({ ...prev, entry_price: parseFloat(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="risk_amount">Risk Amount</Label>
                    <Input
                      id="risk_amount"
                      type="number"
                      value={assessmentForm.risk_amount}
                      onChange={(e) => setAssessmentForm(prev => ({ ...prev, risk_amount: parseFloat(e.target.value) }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="confidence">Confidence Level</Label>
                  <Input
                    id="confidence"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={assessmentForm.confidence}
                    onChange={(e) => setAssessmentForm(prev => ({ ...prev, confidence: parseFloat(e.target.value) }))}
                  />
                </div>
                <Button onClick={handleRiskAssessment} className="w-full">
                  Assess Risk
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assessment Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Status:</span>
                  <Badge className={getSeverityColor(riskAssessment.severity)}>
                    {riskAssessment.allowed ? 'APPROVED' : 'REJECTED'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Severity:</span>
                  <Badge className={getSeverityColor(riskAssessment.severity)}>
                    {riskAssessment.severity}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Risk Score:</span>
                  <span className="font-mono">{(riskAssessment.risk_score * 100).toFixed(1)}%</span>
                </div>
                <div className="space-y-2">
                  <span className="font-medium">Message:</span>
                  <p className="text-sm text-gray-600">{riskAssessment.message}</p>
                </div>
                <div className="space-y-2">
                  <span className="font-medium">Recommended Risk:</span>
                  <p className="text-sm text-gray-600">{(riskAssessment.recommended_risk * 100).toFixed(1)}%</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Position Sizing Tab */}
        <TabsContent value="position-sizing" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>Position Sizing</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pos_symbol">Symbol</Label>
                    <Input
                      id="pos_symbol"
                      value={positionForm.symbol}
                      onChange={(e) => setPositionForm(prev => ({ ...prev, symbol: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pos_direction">Direction</Label>
                    <Select
                      value={positionForm.direction}
                      onValueChange={(value) => setPositionForm(prev => ({ ...prev, direction: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LONG">LONG</SelectItem>
                        <SelectItem value="SHORT">SHORT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pos_entry_price">Entry Price</Label>
                    <Input
                      id="pos_entry_price"
                      type="number"
                      step="0.0001"
                      value={positionForm.entry_price}
                      onChange={(e) => setPositionForm(prev => ({ ...prev, entry_price: parseFloat(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pos_risk_amount">Risk Amount</Label>
                    <Input
                      id="pos_risk_amount"
                      type="number"
                      value={positionForm.risk_amount}
                      onChange={(e) => setPositionForm(prev => ({ ...prev, risk_amount: parseFloat(e.target.value) }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="pos_method">Method</Label>
                  <Select
                    value={positionForm.method}
                    onValueChange={(value) => setPositionForm(prev => ({ ...prev, method: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fixed_percent">Fixed Percentage</SelectItem>
                      <SelectItem value="atr">ATR-based</SelectItem>
                      <SelectItem value="volatility">Volatility-adjusted</SelectItem>
                      <SelectItem value="portfolio_constrained">Portfolio Constrained</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handlePositionSizeCalculation} className="w-full">
                  Calculate Position Size
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Position Sizing Methods</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Fixed Percentage</h4>
                    <p className="text-sm text-gray-600">Fixed percentage of account balance</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">ATR-based</h4>
                    <p className="text-sm text-gray-600">Position size based on Average True Range</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Volatility-adjusted</h4>
                    <p className="text-sm text-gray-600">Position size adjusted for market volatility</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Portfolio Constrained</h4>
                    <p className="text-sm text-gray-600">Position size considering portfolio constraints</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Stop Loss Tab */}
        <TabsContent value="stop-loss" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>Stop Loss Management</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sl_symbol">Symbol</Label>
                    <Input
                      id="sl_symbol"
                      value={stopLossForm.symbol}
                      onChange={(e) => setStopLossForm(prev => ({ ...prev, symbol: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="sl_direction">Direction</Label>
                    <Select
                      value={stopLossForm.direction}
                      onValueChange={(value) => setStopLossForm(prev => ({ ...prev, direction: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LONG">LONG</SelectItem>
                        <SelectItem value="SHORT">SHORT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="sl_entry_price">Entry Price</Label>
                  <Input
                    id="sl_entry_price"
                    type="number"
                    step="0.0001"
                    value={stopLossForm.entry_price}
                    onChange={(e) => setStopLossForm(prev => ({ ...prev, entry_price: parseFloat(e.target.value) }))}
                  />
                </div>
                <div>
                  <Label htmlFor="sl_method">Method</Label>
                  <Select
                    value={stopLossForm.method}
                    onValueChange={(value) => setStopLossForm(prev => ({ ...prev, method: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic Stop Loss</SelectItem>
                      <SelectItem value="atr">ATR-based Stop Loss</SelectItem>
                      <SelectItem value="volatility">Volatility-adjusted</SelectItem>
                      <SelectItem value="trailing">Trailing Stop Loss</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleStopLossCalculation} className="w-full">
                  Calculate Stop Loss
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stop Loss Methods</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Basic Stop Loss</h4>
                    <p className="text-sm text-gray-600">Fixed percentage stop loss</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">ATR-based Stop Loss</h4>
                    <p className="text-sm text-gray-600">Stop loss based on Average True Range</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Volatility-adjusted</h4>
                    <p className="text-sm text-gray-600">Stop loss adjusted for market volatility</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Trailing Stop Loss</h4>
                    <p className="text-sm text-gray-600">Dynamic trailing stop loss</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Portfolio Risk Tab */}
        <TabsContent value="portfolio" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Portfolio Overview</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Total Equity</span>
                    <span className="font-mono">${portfolioRisk?.total_equity?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Used Margin</span>
                    <span className="font-mono">${portfolioRisk?.used_margin?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Free Margin</span>
                    <span className="font-mono">${portfolioRisk?.free_margin?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Open Positions</span>
                    <span className="font-mono">{portfolioRisk?.open_positions || 0}</span>
                  </div>
                </div>
                <Separator />
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Total P&L</span>
                    <span className={`font-mono ${(portfolioRisk?.total_pnl || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${(portfolioRisk?.total_pnl || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Unrealized P&L</span>
                    <span className={`font-mono ${(portfolioRisk?.unrealized_pnl || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${(portfolioRisk?.unrealized_pnl || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">Risk Utilization</span>
                      <span className="text-sm">{((portfolioRisk?.risk_utilization || 0) * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={(portfolioRisk?.risk_utilization || 0) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">Current Drawdown</span>
                      <span className="text-sm">{((portfolioRisk?.current_drawdown || 0) * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={(portfolioRisk?.current_drawdown || 0) * 100} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">VaR (95%)</span>
                      <span className="font-mono">${portfolioRisk?.var_95 || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">VaR (99%)</span>
                      <span className="font-mono">${portfolioRisk?.var_99 || 0}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Open Positions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {positions.map((position, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-medium">{position.symbol}</span>
                          <Badge variant={position.side === 'long' ? 'default' : 'secondary'} className="ml-2">
                            {position.side}
                          </Badge>
                        </div>
                        <span className={`text-sm font-mono ${position.unrealizedPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ${position.unrealizedPnL.toFixed(2)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                        <div>Size: {position.lotSize}</div>
                        <div>Entry: {position.entryPrice}</div>
                        <div>Current: {position.currentPrice}</div>
                        <div>Risk: {((position.riskAmount / position.margin) * 100).toFixed(2)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Risk Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Risk Alerts</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <Alert key={alert.id} className={getSeverityColor(alert.severity)}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium">{alert.type}</span>
                            <Badge className={getSeverityColor(alert.severity)}>
                              {alert.severity}
                            </Badge>
                            {alert.type && (
                              <Badge variant="outline">{alert.type}</Badge>
                            )}
                          </div>
                          <p className="text-sm">{alert.message}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {alert.message}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          {!alert.acknowledged && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAcknowledgeAlert(alert.id)}
                            >
                              Acknowledge
                            </Button>
                          )}
                          {!alert.acknowledged && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleResolveAlert(alert.id)}
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Risk Configuration Tab */}
        <TabsContent value="config" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>Risk Configuration</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="max_risk_per_trade">Max Risk Per Trade (%)</Label>
                    <Input
                      id="max_risk_per_trade"
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={riskConfig.max_risk_per_trade}
                      onChange={(e) => setRiskConfig(prev => ({ 
                        ...prev, 
                        max_risk_per_trade: parseFloat(e.target.value) 
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="max_portfolio_risk">Max Portfolio Risk (%)</Label>
                    <Input
                      id="max_portfolio_risk"
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={riskConfig.max_portfolio_risk}
                      onChange={(e) => setRiskConfig(prev => ({ 
                        ...prev, 
                        max_portfolio_risk: parseFloat(e.target.value) 
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="max_drawdown">Max Drawdown (%)</Label>
                    <Input
                      id="max_drawdown"
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={riskConfig.max_drawdown}
                      onChange={(e) => setRiskConfig(prev => ({ 
                        ...prev, 
                        max_drawdown: parseFloat(e.target.value) 
                      }))}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enable_circuit_breaker"
                      checked={riskConfig.enable_circuit_breaker}
                      onChange={(e) => setRiskConfig(prev => ({ 
                        ...prev, 
                        enable_circuit_breaker: e.target.checked 
                      }))}
                    />
                    <Label htmlFor="enable_circuit_breaker">Enable Circuit Breaker</Label>
                  </div>
                </div>
                <Button onClick={handleConfigUpdate} className="w-full">
                  Update Configuration
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alert Thresholds</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {Object.entries(riskConfig.alert_thresholds).map(([severity, threshold]) => (
                    <div key={severity} className="flex justify-between items-center">
                      <span className="font-medium">{severity}</span>
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          min="0"
                          max="1"
                          step="0.01"
                          value={threshold}
                          onChange={(e) => setRiskConfig(prev => ({
                            ...prev,
                            alert_thresholds: {
                              ...prev.alert_thresholds,
                              [severity]: parseFloat(e.target.value)
                            }
                          }))}
                          className="w-20"
                        />
                        <span className="text-sm text-gray-500">%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
