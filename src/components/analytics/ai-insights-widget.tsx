"use client"

import React, { useState, useEffect, useCallback } from 'react';

import { 
  Brain, 
  Target, 
  AlertTriangle, 
  BarChart3, 
  Zap, 
  Activity,
  Clock,
  Eye,
  RefreshCw,
  Sparkles,
  Info
} from 'lucide-react';

import { summarizeLogs } from '@/ai/flows/summarize-logs-flow';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { analyticsService } from '@/services/analytics-service';

import type { AIInsight } from '@/services/analytics-service';
import type { LogEvent } from '@/types';

interface AIInsightsWidgetProps {
  className?: string;
  events?: LogEvent[];
}

export const AIInsightsWidget: React.FC<AIInsightsWidgetProps> = ({ className, events = [] }) => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [logAnalysis, setLogAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'insights' | 'analysis'>('insights');

  const loadInsights = useCallback(async () => {
    setIsLoading(true);
    try {
      const insightsData = await analyticsService.getInsights();
      setInsights(insightsData);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load initial insights
    loadInsights();

    // Subscribe to real-time updates
    const unsubscribe = analyticsService.subscribe('insight_generated', (data) => {
      // Only process AIInsight data, ignore other types
      if (data && typeof data === 'object' && 'id' in data && 'type' in data && 'priority' in data) {
        setInsights(prev => [data as AIInsight, ...prev.slice(0, 9)]); // Keep last 10 insights
      }
    });

    return unsubscribe;
  }, [loadInsights]);

  const getLogAnalysis = useCallback(async () => {
    if (events.length === 0) {
      setLogAnalysis("No log events to analyze yet.");
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const summary = await summarizeLogs(events);
      setLogAnalysis(summary);
    } catch (error) {
      console.error("Failed to get AI log analysis:", error);
      setLogAnalysis("Could not retrieve AI analysis. Please try again later.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [events]);

  useEffect(() => {
    if (events.length > 0 && initialLoad) {
      getLogAnalysis();
      setInitialLoad(false);
    } else if (events.length === 0) {
      setLogAnalysis("No log events to analyze yet.");
    }
  }, [events, getLogAnalysis, initialLoad]);


  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return <Target className="h-4 w-4 text-green-500" />;
      case 'risk': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'pattern': return <BarChart3 className="h-4 w-4 text-blue-500" />;
      case 'anomaly': return <Zap className="h-4 w-4 text-yellow-500" />;
      case 'recommendation': return <Brain className="h-4 w-4 text-purple-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };


  const getInsightTypeCount = (type: string) => {
    return insights.filter(insight => insight.type === type).length;
  };

  const getHighPriorityCount = () => {
    return insights.filter(insight => insight.priority === 'high' || insight.priority === 'critical').length;
  };

  const renderLogAnalysis = (analysis: string) => {
    // Parse the analysis text and render it nicely
    const lines = analysis.split('\n').filter(line => line.trim());
    
    return (
      <div className="space-y-2">
        {lines.map((line, index) => {
          // Check if line is a header (starts with # or is all caps)
          if (line.startsWith('#') || (line.length > 10 && line === line.toUpperCase())) {
            return (
              <h4 key={index} className="font-semibold text-sm text-foreground">
                {line.replace(/^#+\s*/, '')}
              </h4>
            );
          }
          // Check if line is a bullet point
          if (line.startsWith('-') || line.startsWith('•')) {
            return (
              <div key={index} className="flex items-start gap-2 text-sm">
                <span className="text-muted-foreground mt-1">•</span>
                <span className="text-muted-foreground">{line.replace(/^[-•]\s*/, '')}</span>
              </div>
            );
          }
          // Regular paragraph
          return (
            <p key={index} className="text-sm text-muted-foreground">
              {line}
            </p>
          );
        })}
      </div>
    );
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center justify-center h-20">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Brain className="h-5 w-5" />
              AI Insights
            </CardTitle>
            <CardDescription>Comprehensive AI analysis of trading opportunities and system events</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={activeTab === 'insights' ? loadInsights : getLogAnalysis}
              disabled={isLoading || isAnalyzing}
            >
              <RefreshCw className={`h-4 w-4 ${(isLoading || isAnalyzing) ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex space-x-1 mt-3">
          <Button
            variant={activeTab === 'insights' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('insights')}
            className="flex items-center gap-2"
          >
            <Target className="h-4 w-4" />
            Trading Insights
          </Button>
          <Button
            variant={activeTab === 'analysis' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('analysis')}
            className="flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            System Analysis
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeTab === 'insights' ? (
          <>
            {/* Insight Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-2 border rounded">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Target className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-muted-foreground">Opportunities</span>
                </div>
                <p className="text-lg font-bold">{getInsightTypeCount('opportunity')}</p>
              </div>
              <div className="text-center p-2 border rounded">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <AlertTriangle className="h-3 w-3 text-red-500" />
                  <span className="text-xs text-muted-foreground">Risks</span>
                </div>
                <p className="text-lg font-bold">{getInsightTypeCount('risk')}</p>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* System Analysis Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-2 border rounded">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Activity className="h-3 w-3 text-blue-500" />
                  <span className="text-xs text-muted-foreground">Events Analyzed</span>
                </div>
                <p className="text-lg font-bold">{events.length}</p>
              </div>
              <div className="text-center p-2 border rounded">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Brain className="h-3 w-3 text-purple-500" />
                  <span className="text-xs text-muted-foreground">Analysis Status</span>
                </div>
                <p className="text-sm font-bold text-green-600">
                  {isAnalyzing ? 'Analyzing...' : logAnalysis ? 'Complete' : 'Pending'}
                </p>
              </div>
            </div>
          </>
        )}

        {activeTab === 'insights' ? (
          <>
            {/* High Priority Alert */}
            {getHighPriorityCount() > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span className="text-sm font-medium text-red-800">
                    {getHighPriorityCount()} high priority insight{getHighPriorityCount() > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            )}

            {/* Recent Insights */}
            <div className="space-y-2">
              {insights.length === 0 ? (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-muted-foreground mb-2">No AI Insights Available</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    AI insights are generated by the bot engine's machine learning models. 
                    {isLoading ? ' Loading insights...' : ' No insights have been generated yet.'}
                  </p>
                  <div className="text-xs text-muted-foreground">
                    <p>• Ensure the bot engine is running</p>
                    <p>• AI models need trading data to generate insights</p>
                    <p>• Insights appear after sufficient market analysis</p>
                  </div>
                </div>
              ) : (
                insights.slice(0, isExpanded ? 5 : 3).map((insight) => (
                <div key={insight.id} className="p-3 border rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0 mt-1">
                      {getInsightIcon(insight.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium truncate">{insight.title}</p>
                        <Badge className={getPriorityColor(insight.priority)}>
                          {insight.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                        {insight.description}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <span>Confidence:</span>
                          <span className="font-medium">{(insight.confidence * 100).toFixed(0)}%</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(insight.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                      {insight.symbol && (
                        <div className="mt-1">
                          <Badge variant="outline" className="text-xs">
                            {insight.symbol}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            {/* Log Analysis Content */}
            {isAnalyzing && initialLoad ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[80%]" />
                <Skeleton className="h-4 w-[90%]" />
              </div>
            ) : (
              <div className="space-y-2">
                {logAnalysis && renderLogAnalysis(logAnalysis)}
                {!logAnalysis && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Info className="h-4 w-4" />
                    Click refresh to generate system analysis
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Expanded View */}
        {isExpanded && activeTab === 'insights' && (
          <div className="space-y-3 pt-3 border-t">
            {/* Insight Types Breakdown */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Insight Types</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span>Patterns:</span>
                  <Badge variant="outline">{getInsightTypeCount('pattern')}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Anomalies:</span>
                  <Badge variant="outline">{getInsightTypeCount('anomaly')}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Recommendations:</span>
                  <Badge variant="outline">{getInsightTypeCount('recommendation')}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Total:</span>
                  <Badge variant="outline">{insights.length}</Badge>
                </div>
              </div>
            </div>

            {/* Impact Distribution */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Impact Distribution</p>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-green-600">Positive:</span>
                  <span>{insights.filter(i => i.impact === 'positive').length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-red-600">Negative:</span>
                  <span>{insights.filter(i => i.impact === 'negative').length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Neutral:</span>
                  <span>{insights.filter(i => i.impact === 'neutral').length}</span>
                </div>
              </div>
            </div>

            {/* Average Confidence */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Average Confidence</p>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span>Overall:</span>
                  <span className="font-medium">
                    {insights.length > 0 
                      ? ((insights.reduce((sum, i) => sum + i.confidence, 0) / insights.length) * 100).toFixed(0)
                      : 0}%
                  </span>
                </div>
                <Progress 
                  value={insights.length > 0 
                    ? (insights.reduce((sum, i) => sum + i.confidence, 0) / insights.length) * 100
                    : 0
                  } 
                  className="h-1" 
                />
              </div>
            </div>

            {/* Last Updated */}
            <div className="text-xs text-muted-foreground text-center">
              Last updated: {insights.length > 0 
                ? new Date(insights[0].timestamp).toLocaleTimeString()
                : 'Never'
              }
            </div>
          </div>
        )}

        {/* System Analysis Expanded View */}
        {isExpanded && activeTab === 'analysis' && (
          <div className="space-y-3 pt-3 border-t">
            <div className="space-y-2">
              <p className="text-sm font-medium">Event Analysis Summary</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span>Total Events:</span>
                  <Badge variant="outline">{events.length}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Analysis Status:</span>
                  <Badge variant={isAnalyzing ? "secondary" : logAnalysis ? "default" : "outline"}>
                    {isAnalyzing ? 'Processing' : logAnalysis ? 'Complete' : 'Pending'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Event Types</p>
              <div className="space-y-1">
                {events.length > 0 ? (
                  Object.entries(
                    events.reduce((acc, event) => {
                      acc[event.type] = (acc[event.type] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  ).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between text-xs">
                      <span className="capitalize">{type}:</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-muted-foreground">No events to analyze</div>
                )}
              </div>
            </div>

            <div className="text-xs text-muted-foreground text-center">
              Last analysis: {logAnalysis ? new Date().toLocaleTimeString() : 'Never'}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" className="flex-1">
            <Eye className="h-3 w-3 mr-1" />
            View All
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="flex-1"
            onClick={activeTab === 'insights' ? loadInsights : getLogAnalysis}
            disabled={isLoading || isAnalyzing}
          >
            {activeTab === 'insights' ? (
              <>
                <Brain className="h-3 w-3 mr-1" />
                Generate
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3 mr-1" />
                Analyze
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
