"use client"

import React, { useState, useEffect } from 'react';

import { 
  Brain, 
  Zap, 
  Target, 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Settings,
  Play,
  RefreshCw,
  Shield,
  Eye,
  Search,
  Bot,
  Cpu,
  Database,
  Layers,
  Sparkles,
  Lightbulb,
  Gauge,
  Timer,
  Star,
  ExternalLink,
  AlertTriangle
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  aiTradingAutomationService,
  AIModelType,
  AISignalConfidence,
  AITradingMode,
} from '@/services/ai-trading-automation-service';

import type {
  AIModelInfo,
  AITradingSignal,
  AIOrderOptimization,
  AIMarketAnalysis,
  AIPerformanceAnalytics,
  AIConfiguration} from '@/services/ai-trading-automation-service';

export default function AITradingAutomationDashboard() {
  const [models, setModels] = useState<AIModelInfo[]>([]);
  const [signals, setSignals] = useState<AITradingSignal[]>([]);
  const [optimizations, setOptimizations] = useState<AIOrderOptimization[]>([]);
  const [marketAnalysis, setMarketAnalysis] = useState<AIMarketAnalysis[]>([]);
  const [performance, setPerformance] = useState<AIPerformanceAnalytics | null>(null);
  const [config, setConfig] = useState<AIConfiguration | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [confidenceFilter, setConfidenceFilter] = useState<string>('all');
  const [symbolFilter, setSymbolFilter] = useState<string>('all');
  const [modelFilter, setModelFilter] = useState<string>('all');

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribeModels = aiTradingAutomationService.subscribe('models_updated', setModels);
    const unsubscribeSignals = aiTradingAutomationService.subscribe('signals_updated', setSignals);
    const unsubscribeOptimizations = aiTradingAutomationService.subscribe('optimizations_updated', setOptimizations);
    const unsubscribeMarketAnalysis = aiTradingAutomationService.subscribe('market_analysis_updated', setMarketAnalysis);
    const unsubscribePerformance = aiTradingAutomationService.subscribe('performance_updated', setPerformance);
    const unsubscribeConfig = aiTradingAutomationService.subscribe('config_updated', setConfig);

    return () => {
      unsubscribeModels();
      unsubscribeSignals();
      unsubscribeOptimizations();
      unsubscribeMarketAnalysis();
      unsubscribePerformance();
      unsubscribeConfig();
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        modelsData,
        signalsData,
        optimizationsData,
        marketAnalysisData,
        performanceData,
        configData
      ] = await Promise.all([
        aiTradingAutomationService.getModels(),
        aiTradingAutomationService.getSignals(),
        aiTradingAutomationService.getOptimizations(),
        aiTradingAutomationService.getMarketAnalysis(),
        aiTradingAutomationService.getPerformance(),
        aiTradingAutomationService.getConfiguration()
      ]);
      
      setModels(modelsData);
      setSignals(signalsData);
      setOptimizations(optimizationsData);
      setMarketAnalysis(marketAnalysisData);
      setPerformance(performanceData);
      setConfig(configData);
    } catch (error) {
      console.error('Failed to load AI trading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModelTypeIcon = (type: AIModelType) => {
    switch (type) {
      case AIModelType.LIGHTGBM:
        return <Cpu className="h-4 w-4 text-blue-600" />;
      case AIModelType.XGBOOST:
        return <Database className="h-4 w-4 text-green-600" />;
      case AIModelType.CATBOOST:
        return <Layers className="h-4 w-4 text-purple-600" />;
      case AIModelType.NEURAL_NETWORK:
        return <Brain className="h-4 w-4 text-orange-600" />;
      case AIModelType.ENSEMBLE:
        return <Sparkles className="h-4 w-4 text-yellow-600" />;
      case AIModelType.ADAPTIVE:
        return <Zap className="h-4 w-4 text-red-600" />;
      default:
        return <Bot className="h-4 w-4 text-gray-600" />;
    }
  };

  const getModelTypeColor = (type: AIModelType) => {
    switch (type) {
      case AIModelType.LIGHTGBM:
        return 'bg-blue-100 text-blue-800';
      case AIModelType.XGBOOST:
        return 'bg-green-100 text-green-800';
      case AIModelType.CATBOOST:
        return 'bg-purple-100 text-purple-800';
      case AIModelType.NEURAL_NETWORK:
        return 'bg-orange-100 text-orange-800';
      case AIModelType.ENSEMBLE:
        return 'bg-yellow-100 text-yellow-800';
      case AIModelType.ADAPTIVE:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = (confidence: AISignalConfidence) => {
    switch (confidence) {
      case AISignalConfidence.LOW:
        return 'bg-red-100 text-red-800';
      case AISignalConfidence.MEDIUM:
        return 'bg-yellow-100 text-yellow-800';
      case AISignalConfidence.HIGH:
        return 'bg-green-100 text-green-800';
      case AISignalConfidence.VERY_HIGH:
        return 'bg-emerald-100 text-emerald-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTradingModeColor = (mode: AITradingMode) => {
    switch (mode) {
      case AITradingMode.CONSERVATIVE:
        return 'bg-green-100 text-green-800';
      case AITradingMode.MODERATE:
        return 'bg-blue-100 text-blue-800';
      case AITradingMode.AGGRESSIVE:
        return 'bg-orange-100 text-orange-800';
      case AITradingMode.ADAPTIVE:
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatNumber = (value: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return formatNumber(value * 100, 1) + '%';
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredSignals = signals.filter(signal => {
    const matchesSearch = signal.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         signal.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         signal.reasoning.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesConfidence = confidenceFilter === 'all' || signal.confidence === confidenceFilter;
    const matchesSymbol = symbolFilter === 'all' || signal.symbol === symbolFilter;
    const matchesModel = modelFilter === 'all' || signal.modelId === modelFilter;
    
    return matchesSearch && matchesConfidence && matchesSymbol && matchesModel;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>AI Trading Automation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading AI models...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center space-x-2">
            <Brain className="h-6 w-6 text-blue-600" />
            <span>AI Trading Automation</span>
          </h2>
          <p className="text-muted-foreground">
            Machine learning-powered order optimization and trading signals
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => aiTradingAutomationService.generateSignal('V100')}>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Signal
          </Button>
          <Button variant="outline" onClick={() => aiTradingAutomationService.analyzeMarket('V100')}>
            <Lightbulb className="h-4 w-4 mr-2" />
            Analyze Market
          </Button>
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
            <AlertTriangle className="h-4 w-4" />
            <span className="font-medium">Error</span>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
        </div>
      )}

      {/* AI Models Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {models.map((model) => (
          <Card key={model.id} className={`${model.isActive ? 'ring-2 ring-blue-500' : ''}`}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getModelTypeIcon(model.type)}
                  <CardTitle className="text-lg">{model.name}</CardTitle>
                </div>
                <Badge className={model.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                  {model.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <CardDescription>
                <Badge className={getModelTypeColor(model.type)}>
                  {model.type.toUpperCase()}
                </Badge>
                <span className="ml-2 text-sm">v{model.version}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Accuracy</span>
                    <div className="font-medium">{formatPercentage(model.performance.accuracy)}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Sharpe Ratio</span>
                    <div className="font-medium">{formatNumber(model.performance.sharpeRatio)}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Win Rate</span>
                    <div className="font-medium">{formatPercentage(model.performance.winRate)}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Max DD</span>
                    <div className="font-medium text-red-600">{formatPercentage(model.performance.maxDrawdown)}</div>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Colab Training</span>
                    <a 
                      href={model.colabTrainingInfo.notebookUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center space-x-1 hover:text-blue-600"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>View</span>
                    </a>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {model.colabTrainingInfo.trainingDuration}min • {model.colabTrainingInfo.datasetSize.toLocaleString()} samples
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Summary */}
      {performance && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Signals</p>
                  <p className="text-2xl font-bold">{performance.totalSignals}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatPercentage(performance.accuracy)} accuracy
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Return</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatPercentage(performance.totalReturn)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatPercentage(performance.winRate)} win rate
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Gauge className="h-4 w-4 text-purple-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                  <p className="text-2xl font-bold">{formatNumber(performance.sharpeRatio)}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatPercentage(performance.maxDrawdown)} max DD
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Timer className="h-4 w-4 text-orange-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Avg Hold Time</p>
                  <p className="text-2xl font-bold">{formatNumber(performance.averageHoldingTime)}h</p>
                  <p className="text-xs text-muted-foreground">
                    {performance.successfulSignals} successful
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Configuration Status */}
      {config && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>AI Configuration</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Trading Mode</Label>
                <Badge className={getTradingModeColor(config.tradingMode)}>
                  {config.tradingMode.toUpperCase()}
                </Badge>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Optimization Target</Label>
                <div className="text-sm font-medium">
                  {config.optimizationTarget.replace('_', ' ').toUpperCase()}
                </div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Risk Tolerance</Label>
                <div className="text-sm font-medium">{formatPercentage(config.riskTolerance)}</div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Primary Model</Label>
                <div className="text-sm font-medium">{config.modelSettings.primaryModel}</div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Min Confidence</Label>
                <div className="text-sm font-medium">{formatPercentage(config.signalThresholds.minimumConfidence)}</div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Max Slippage</Label>
                <div className="text-sm font-medium">{formatPercentage(config.executionSettings.maxSlippage)}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue="signals" className="space-y-4">
        <TabsList>
          <TabsTrigger value="signals">AI Signals</TabsTrigger>
          <TabsTrigger value="optimizations">Order Optimizations</TabsTrigger>
          <TabsTrigger value="market-analysis">Market Analysis</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* AI Signals Tab */}
        <TabsContent value="signals" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <Label htmlFor="search">Search Signals</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Search by symbol, ID, or reasoning..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="confidence-filter">Confidence</Label>
                  <Select value={confidenceFilter} onValueChange={setConfidenceFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Confidence</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="very_high">Very High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="symbol-filter">Symbol</Label>
                  <Select value={symbolFilter} onValueChange={setSymbolFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Symbols</SelectItem>
                      <SelectItem value="V100">V100</SelectItem>
                      <SelectItem value="V75">V75</SelectItem>
                      <SelectItem value="B500">B500</SelectItem>
                      <SelectItem value="C500">C500</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="model-filter">Model</Label>
                  <Select value={modelFilter} onValueChange={setModelFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Models</SelectItem>
                      {models.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Signals Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5" />
                <span>AI Trading Signals</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredSignals.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-lg font-medium">No AI signals found</p>
                  <p className="text-sm">Try adjusting your search or filter criteria</p>
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Signal</TableHead>
                        <TableHead>Side</TableHead>
                        <TableHead>Confidence</TableHead>
                        <TableHead>Probability</TableHead>
                        <TableHead>Expected Return</TableHead>
                        <TableHead>Risk Score</TableHead>
                        <TableHead>Time Horizon</TableHead>
                        <TableHead>Model</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSignals.map((signal) => (
                        <TableRow key={signal.id} className="hover:bg-muted/50">
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <Target className="h-4 w-4" />
                                <span className="font-medium">{signal.symbol}</span>
                              </div>
                              <p className="text-sm text-muted-foreground">ID: {signal.id}</p>
                              <p className="text-xs text-muted-foreground">{signal.reasoning}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={signal.side === 'buy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                              {signal.side.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getConfidenceColor(signal.confidence)}>
                              {signal.confidence.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <span className="font-medium">{formatPercentage(signal.probability)}</span>
                              <Progress value={signal.probability * 100} className="h-2" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`font-medium ${signal.expectedReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {signal.expectedReturn >= 0 ? '+' : ''}{formatPercentage(signal.expectedReturn)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <span className="font-medium">{formatNumber(signal.riskScore)}</span>
                              <Progress value={signal.riskScore * 100} className="h-2" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{signal.timeHorizon}m</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {getModelTypeIcon(models.find(m => m.id === signal.modelId)?.type || AIModelType.ADAPTIVE)}
                              <span className="text-sm">{signal.modelVersion}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-muted-foreground">
                              {formatDateTime(signal.timestamp)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Play className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Order Optimizations Tab */}
        <TabsContent value="optimizations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>AI Order Optimizations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {optimizations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Zap className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-lg font-medium">No order optimizations found</p>
                  <p className="text-sm">AI will optimize orders as they are created</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {optimizations.map((optimization) => (
                    <Card key={optimization.orderId}>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-medium mb-2">Original Order</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Symbol:</span>
                                <span>{optimization.originalOrder.side.toUpperCase()} {optimization.symbol}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Quantity:</span>
                                <span>{formatNumber(optimization.originalOrder.quantity)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Price:</span>
                                <span>{optimization.originalOrder.price ? formatNumber(optimization.originalOrder.price) : 'Market'}</span>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">AI Optimized Order</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Quantity:</span>
                                <span className="text-green-600">{formatNumber(optimization.optimizedOrder.quantity)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Price:</span>
                                <span className="text-green-600">{optimization.optimizedOrder.price ? formatNumber(optimization.optimizedOrder.price) : 'Market'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Strategy:</span>
                                <span className="text-blue-600">{optimization.optimizedOrder.executionStrategy.toUpperCase()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Expected Slippage:</span>
                              <div className="font-medium">{formatPercentage(optimization.optimizationMetrics.expectedSlippage)}</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Execution Probability:</span>
                              <div className="font-medium">{formatPercentage(optimization.optimizationMetrics.executionProbability)}</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Risk-Adjusted Return:</span>
                              <div className="font-medium text-green-600">{formatPercentage(optimization.optimizationMetrics.riskAdjustedReturn)}</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">AI Confidence:</span>
                              <div className="font-medium">{formatPercentage(optimization.confidence)}</div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Market Analysis Tab */}
        <TabsContent value="market-analysis" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {marketAnalysis.map((analysis) => (
              <Card key={analysis.symbol}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Lightbulb className="h-5 w-5" />
                    <span>{analysis.symbol} Market Analysis</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Market Regime</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Trend:</span>
                          <Badge className={analysis.marketRegime.trend === 'bullish' ? 'bg-green-100 text-green-800' : analysis.marketRegime.trend === 'bearish' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}>
                            {analysis.marketRegime.trend.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Volatility:</span>
                          <Badge className={
                            analysis.marketRegime.volatility === 'low' ? 'bg-green-100 text-green-800' :
                            analysis.marketRegime.volatility === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            analysis.marketRegime.volatility === 'high' ? 'bg-orange-100 text-orange-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {analysis.marketRegime.volatility.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Momentum:</span>
                          <span className="font-medium">{analysis.marketRegime.momentum}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Liquidity:</span>
                          <span className="font-medium">{analysis.marketRegime.liquidity}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">AI Price Predictions</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Short Term (1-4h):</span>
                          <span className={`font-medium ${analysis.aiInsights.pricePrediction.shortTerm >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {analysis.aiInsights.pricePrediction.shortTerm >= 0 ? '+' : ''}{formatPercentage(analysis.aiInsights.pricePrediction.shortTerm)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Medium Term (4-24h):</span>
                          <span className={`font-medium ${analysis.aiInsights.pricePrediction.mediumTerm >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {analysis.aiInsights.pricePrediction.mediumTerm >= 0 ? '+' : ''}{formatPercentage(analysis.aiInsights.pricePrediction.mediumTerm)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Long Term (1-7d):</span>
                          <span className={`font-medium ${analysis.aiInsights.pricePrediction.longTerm >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {analysis.aiInsights.pricePrediction.longTerm >= 0 ? '+' : ''}{formatPercentage(analysis.aiInsights.pricePrediction.longTerm)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Confidence:</span>
                          <span className="font-medium">{formatPercentage(analysis.aiInsights.pricePrediction.confidence)}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Optimal Trading Windows</h4>
                      {analysis.aiInsights.optimalTradingWindows.map((window, _index) => (
                        <div key={_index} className="text-sm p-2 bg-blue-50 rounded">
                          <div className="font-medium">{window.reason}</div>
                          <div className="text-muted-foreground">
                            {formatDateTime(window.startTime)} - {formatDateTime(window.endTime)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Confidence: {formatPercentage(window.confidence)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          {performance && (
            <div className="space-y-4">
              {/* Performance by Model */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Performance by Model</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(performance.byModel).map(([modelId, modelPerf]) => (
                      <div key={modelId} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{modelId}</h4>
                          <Badge>{modelPerf.signals} signals</Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Accuracy:</span>
                            <div className="font-medium">{formatPercentage(modelPerf.accuracy)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Return:</span>
                            <div className="font-medium text-green-600">{formatPercentage(modelPerf.return)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Sharpe Ratio:</span>
                            <div className="font-medium">{formatNumber(modelPerf.sharpeRatio)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Performance:</span>
                            <div className="flex items-center space-x-1">
                              <Star className="h-4 w-4 text-yellow-500" />
                              <span className="font-medium">
                                {modelPerf.sharpeRatio > 2.5 ? 'Excellent' : 
                                 modelPerf.sharpeRatio > 2.0 ? 'Good' : 
                                 modelPerf.sharpeRatio > 1.5 ? 'Fair' : 'Poor'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Performance by Symbol */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5" />
                    <span>Performance by Symbol</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(performance.bySymbol).map(([symbol, symbolPerf]) => (
                      <div key={symbol} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{symbol}</h4>
                          <Badge>{symbolPerf.signals} signals</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Accuracy:</span>
                            <div className="font-medium">{formatPercentage(symbolPerf.accuracy)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Return:</span>
                            <div className="font-medium text-green-600">{formatPercentage(symbolPerf.return)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Volatility:</span>
                            <div className="font-medium">{formatPercentage(symbolPerf.volatility)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Risk-Adjusted:</span>
                            <div className="font-medium">{formatNumber(symbolPerf.return / symbolPerf.volatility)}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Risk Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5" />
                    <span>Risk Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">VaR 95%:</span>
                      <div className="font-medium text-red-600">{formatPercentage(performance.riskMetrics.var95)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">VaR 99%:</span>
                      <div className="font-medium text-red-600">{formatPercentage(performance.riskMetrics.var99)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Expected Shortfall:</span>
                      <div className="font-medium text-red-600">{formatPercentage(performance.riskMetrics.expectedShortfall)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Beta:</span>
                      <div className="font-medium">{formatNumber(performance.riskMetrics.beta)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Correlation:</span>
                      <div className="font-medium">{formatNumber(performance.riskMetrics.correlation)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
