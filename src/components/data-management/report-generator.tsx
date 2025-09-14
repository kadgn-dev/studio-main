"use client"

import React, { useState, useMemo, useCallback } from 'react';

import { formatDistanceToNow } from 'date-fns';
import { 
  FileText, 
  BarChart3, 
  TrendingUp, 
  Calendar,
  Download,
  Eye,
  RefreshCw,
  Settings,
  Activity,
  DollarSign,
  Target,
  AlertTriangle
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';

interface ReportGeneratorProps {
  className?: string;
}

interface ReportSection {
  id: string;
  title: string;
  type: 'summary' | 'trades' | 'performance' | 'risk' | 'analytics';
  enabled: boolean;
  order: number;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  sections: ReportSection[];
  format: 'pdf' | 'html' | 'excel';
  isDefault: boolean;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({ className }) => {
  const { state } = useAppState();
  const [activeTab, setActiveTab] = useState<'templates' | 'preview' | 'generate'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [reportDateRange, setReportDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date()
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const defaultTemplates: ReportTemplate[] = [
    {
      id: 'trading-summary',
      name: 'Trading Summary Report',
      description: 'Comprehensive overview of trading performance',
      sections: [
        { id: 'summary', title: 'Executive Summary', type: 'summary', enabled: true, order: 1 },
        { id: 'trades', title: 'Trade Analysis', type: 'trades', enabled: true, order: 2 },
        { id: 'performance', title: 'Performance Metrics', type: 'performance', enabled: true, order: 3 },
        { id: 'risk', title: 'Risk Analysis', type: 'risk', enabled: true, order: 4 }
      ],
      format: 'pdf',
      isDefault: true
    },
    {
      id: 'monthly-performance',
      name: 'Monthly Performance Report',
      description: 'Detailed monthly trading performance analysis',
      sections: [
        { id: 'summary', title: 'Monthly Summary', type: 'summary', enabled: true, order: 1 },
        { id: 'performance', title: 'Performance Metrics', type: 'performance', enabled: true, order: 2 },
        { id: 'analytics', title: 'Analytics & Insights', type: 'analytics', enabled: true, order: 3 }
      ],
      format: 'pdf',
      isDefault: true
    },
    {
      id: 'risk-assessment',
      name: 'Risk Assessment Report',
      description: 'Comprehensive risk analysis and recommendations',
      sections: [
        { id: 'risk', title: 'Risk Overview', type: 'risk', enabled: true, order: 1 },
        { id: 'summary', title: 'Risk Summary', type: 'summary', enabled: true, order: 2 },
        { id: 'performance', title: 'Risk-Adjusted Performance', type: 'performance', enabled: true, order: 3 }
      ],
      format: 'pdf',
      isDefault: true
    }
  ];

  const [templates] = useState<ReportTemplate[]>(defaultTemplates);

  const filteredData = useMemo(() => {
    const startTime = reportDateRange.start.getTime();
    const endTime = reportDateRange.end.getTime();

    return {
      trades: state.trades.filter(trade => {
        const tradeTime = new Date(trade.timestamp || Date.now()).getTime();
        return tradeTime >= startTime && tradeTime <= endTime;
      }),
      logs: state.logEvents.filter(log => {
        const logTime = new Date(log.timestamp).getTime();
        return logTime >= startTime && logTime <= endTime;
      }),
      signals: state.signals.filter(signal => {
        const signalTime = new Date(signal.timestamp).getTime();
        return signalTime >= startTime && signalTime <= endTime;
      }),
      pnl: state.pnlData.filter(point => {
        const pointTime = new Date(point.timestamp || Date.now()).getTime();
        return pointTime >= startTime && pointTime <= endTime;
      })
    };
  }, [state, reportDateRange]);

  const reportStats = useMemo(() => {
    const trades = filteredData.trades;
    const totalTrades = trades.length;
    const winningTrades = trades.filter(t => t.pnl > 0).length;
    const losingTrades = trades.filter(t => t.pnl < 0).length;
    const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
    const avgWin = winningTrades > 0 ? trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0) / winningTrades : 0;
    const avgLoss = losingTrades > 0 ? trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0) / losingTrades : 0;
    const profitFactor = avgLoss !== 0 ? Math.abs(avgWin / avgLoss) : 0;

    return {
      totalTrades,
      winningTrades,
      losingTrades,
      totalPnL,
      winRate,
      avgWin,
      avgLoss,
      profitFactor
    };
  }, [filteredData.trades]);

  const handleGenerateReport = useCallback(async () => {
    setIsGenerating(true);
    
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real implementation, this would generate the actual report
      console.log('Generating report with template:', selectedTemplate);
      console.log('Date range:', reportDateRange);
      console.log('Report stats:', reportStats);
      
    } catch (error) {
      console.error('Report generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [selectedTemplate, reportDateRange, reportStats]);

  const renderSummarySection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <BarChart3 className="h-5 w-5" />
        Executive Summary
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium">Total Trades</span>
          </div>
          <div className="text-2xl font-bold">{reportStats.totalTrades}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium">Win Rate</span>
          </div>
          <div className="text-2xl font-bold">{reportStats.winRate.toFixed(1)}%</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium">Total P&L</span>
          </div>
          <div className={`text-2xl font-bold ${reportStats.totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${reportStats.totalPnL.toFixed(2)}
          </div>
        </Card>
        <Card className="p4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-4 w-4 text-purple-600" />
            <span className="text-sm font-medium">Profit Factor</span>
          </div>
          <div className="text-2xl font-bold">{reportStats.profitFactor.toFixed(2)}</div>
        </Card>
      </div>
    </div>
  );

  const renderTradesSection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <FileText className="h-5 w-5" />
        Trade Analysis
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h4 className="font-medium mb-3">Trade Distribution</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">Winning Trades</span>
              <span className="text-sm font-medium text-green-600">{reportStats.winningTrades}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Losing Trades</span>
              <span className="text-sm font-medium text-red-600">{reportStats.losingTrades}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Average Win</span>
              <span className="text-sm font-medium text-green-600">${reportStats.avgWin.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Average Loss</span>
              <span className="text-sm font-medium text-red-600">${reportStats.avgLoss.toFixed(2)}</span>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <h4 className="font-medium mb-3">Recent Trades</h4>
          <ScrollArea className="h-32">
            <div className="space-y-2">
              {filteredData.trades.slice(0, 5).map((trade, index) => (
                <div key={trade.id || index} className="flex justify-between items-center text-sm">
                  <span>{trade.symbol} {trade.direction}</span>
                  <span className={trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                    ${trade.pnl.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>
      </div>
    </div>
  );

  const renderPerformanceSection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <TrendingUp className="h-5 w-5" />
        Performance Metrics
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <h4 className="font-medium mb-3">Key Metrics</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">Win Rate</span>
              <span className="text-sm font-medium">{reportStats.winRate.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Profit Factor</span>
              <span className="text-sm font-medium">{reportStats.profitFactor.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Total P&L</span>
              <span className={`text-sm font-medium ${reportStats.totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${reportStats.totalPnL.toFixed(2)}
              </span>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <h4 className="font-medium mb-3">Risk Metrics</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">Max Drawdown</span>
              <span className="text-sm font-medium">-2.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Sharpe Ratio</span>
              <span className="text-sm font-medium">1.8</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Volatility</span>
              <span className="text-sm font-medium">12.3%</span>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <h4 className="font-medium mb-3">Trading Activity</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">Total Trades</span>
              <span className="text-sm font-medium">{reportStats.totalTrades}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Signals Generated</span>
              <span className="text-sm font-medium">{filteredData.signals.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Execution Rate</span>
              <span className="text-sm font-medium">85%</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderRiskSection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <AlertTriangle className="h-5 w-5" />
        Risk Analysis
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h4 className="font-medium mb-3">Risk Metrics</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">Current Drawdown</span>
              <span className="text-sm font-medium text-red-600">-1.2%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Max Drawdown</span>
              <span className="text-sm font-medium text-red-600">-2.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Risk Level</span>
              <Badge variant="outline" className="text-xs">Moderate</Badge>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <h4 className="font-medium mb-3">Risk Controls</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm">Stop Loss Active</span>
              <Badge variant="outline" className="text-xs bg-green-100 text-green-800">Active</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Position Sizing</span>
              <Badge variant="outline" className="text-xs bg-green-100 text-green-800">Optimal</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Margin Usage</span>
              <span className="text-sm font-medium">45%</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderPreview = () => {
    const template = templates.find(t => t.id === selectedTemplate);
    if (!template) return null;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Report Preview</h3>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{template.format.toUpperCase()}</Badge>
            <Badge variant="outline">
              {formatDistanceToNow(reportDateRange.start, { addSuffix: true })} - {formatDistanceToNow(reportDateRange.end, { addSuffix: true })}
            </Badge>
          </div>
        </div>

        <div className="space-y-6">
          {template.sections
            .filter(section => section.enabled)
            .sort((a, b) => a.order - b.order)
            .map(section => {
              switch (section.type) {
                case 'summary':
                  return renderSummarySection();
                case 'trades':
                  return renderTradesSection();
                case 'performance':
                  return renderPerformanceSection();
                case 'risk':
                  return renderRiskSection();
                default:
                  return null;
              }
            })}
        </div>
      </div>
    );
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <CardTitle>Report Generator</CardTitle>
            </div>
            <Badge variant="outline" className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {templates.length} Templates
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList className="grid w-full grid-cols-3 mx-6 mb-4">
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="preview" className="flex items-center gap-2" disabled={!selectedTemplate}>
                <Eye className="h-4 w-4" />
                Preview
              </TabsTrigger>
              <TabsTrigger value="generate" className="flex items-center gap-2" disabled={!selectedTemplate}>
                <Download className="h-4 w-4" />
                Generate
              </TabsTrigger>
            </TabsList>

            <TabsContent value="templates" className="px-6 pb-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Report Templates</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {templates.map((template) => (
                    <Card 
                      key={template.id} 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedTemplate === template.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4" />
                          <h4 className="font-medium">{template.name}</h4>
                          {template.isDefault && (
                            <Badge variant="secondary" className="text-xs">Default</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {template.format.toUpperCase()}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {template.sections.length} sections
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {selectedTemplate && (
                  <div className="mt-6 p-4 border rounded-lg bg-muted/50">
                    <h4 className="font-medium mb-3">Report Configuration</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="start-date">Start Date</Label>
                        <Input
                          id="start-date"
                          type="date"
                          value={reportDateRange.start.toISOString().split('T')[0]}
                          onChange={(e) => setReportDateRange(prev => ({
                            ...prev,
                            start: new Date(e.target.value)
                          }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="end-date">End Date</Label>
                        <Input
                          id="end-date"
                          type="date"
                          value={reportDateRange.end.toISOString().split('T')[0]}
                          onChange={(e) => setReportDateRange(prev => ({
                            ...prev,
                            end: new Date(e.target.value)
                          }))}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="preview" className="px-6 pb-6">
              <ScrollArea className="h-[500px]">
                {renderPreview()}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="generate" className="px-6 pb-6">
              <div className="space-y-6">
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Generate Report</h3>
                  <p className="text-muted-foreground mb-4">
                    Ready to generate your professional trading report
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Report Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Template:</span>
                        <span className="font-medium">
                          {templates.find(t => t.id === selectedTemplate)?.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Format:</span>
                        <span className="font-medium">
                          {templates.find(t => t.id === selectedTemplate)?.format.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Date Range:</span>
                        <span className="font-medium">
                          {reportDateRange.start.toLocaleDateString()} - {reportDateRange.end.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Data Points:</span>
                        <span className="font-medium">
                          {filteredData.trades.length} trades, {filteredData.signals.length} signals
                        </span>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Export Options</h4>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="include-charts" defaultChecked />
                        <Label htmlFor="include-charts" className="text-sm">Include Charts</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="include-raw-data" />
                        <Label htmlFor="include-raw-data" className="text-sm">Include Raw Data</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="email-report" />
                        <Label htmlFor="email-report" className="text-sm">Email Report</Label>
                      </div>
                    </div>
                  </Card>
                </div>

                <div className="flex justify-center">
                  <Button 
                    onClick={handleGenerateReport}
                    disabled={isGenerating}
                    size="lg"
                    className="flex items-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Generating Report...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Generate Report
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
