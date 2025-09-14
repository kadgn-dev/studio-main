"use client"

import React, { useState, useEffect } from 'react';

import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';


import type { ChartPattern } from '@/services/charting-service';

interface PatternRecognitionProps {
  patterns?: ChartPattern[];
  isLoading?: boolean;
}

export function PatternRecognition({ patterns: propPatterns, isLoading: propIsLoading }: PatternRecognitionProps) {
  const [selectedPattern, setSelectedPattern] = useState<ChartPattern | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'reversal' | 'continuation' | 'neutral'>('all');
  const [patterns, setPatterns] = useState<ChartPattern[]>([]);
  const [isLoading, setIsLoading] = useState(propIsLoading || false);
  const [isConnected, setIsConnected] = useState(false);

  const filteredPatterns = patterns.filter(pattern => 
    filterType === 'all' || pattern.type === filterType
  );

  const getPatternIcon = (type: string) => {
    switch (type) {
      case 'reversal':
        return <TrendingUp className="h-4 w-4 text-red-600" />;
      case 'continuation':
        return <TrendingDown className="h-4 w-4 text-green-600" />;
      case 'neutral':
        return <Activity className="h-4 w-4 text-blue-600" />;
      default:
        return <Target className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPatternTypeColor = (type: string) => {
    switch (type) {
      case 'reversal':
        return 'bg-red-100 text-red-800';
      case 'continuation':
        return 'bg-green-100 text-green-800';
      case 'neutral':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceIcon = (confidence: number) => {
    if (confidence >= 0.8) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (confidence >= 0.6) return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    return <AlertTriangle className="h-4 w-4 text-red-600" />;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatConfidence = (confidence: number) => {
    return `${Math.round(confidence * 100)}%`;
  };

  // Load patterns data from bot engine
  useEffect(() => {
    if (propPatterns) {
      setPatterns(propPatterns);
      setIsLoading(false);
    } else {
      loadPatterns();
    }
  }, [propPatterns]);

  const loadPatterns = async () => {
    try {
      setIsLoading(true);
      
      // Load patterns from bot engine
      const response = await fetch('/api/charting/patterns');
      if (response.ok) {
        const patternsData = await response.json();
        setPatterns(patternsData.patterns || []);
        setIsConnected(true);
      } else {
        console.warn('Failed to load patterns from bot engine');
        setPatterns([]);
        setIsConnected(false);
      }
    } catch (error) {
      console.error('Failed to load patterns:', error);
      setPatterns([]);
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Pattern Recognition</h2>
          <p className="text-muted-foreground">
            Automatic detection of chart patterns and trading signals
          </p>
          {!isConnected && (
            <p className="text-sm text-orange-600 mt-1">
              ⚠️ Bot engine offline - patterns will be detected when connected
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={filterType === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('all')}
          >
            All
          </Button>
          <Button
            variant={filterType === 'reversal' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('reversal')}
          >
            Reversal
          </Button>
          <Button
            variant={filterType === 'continuation' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('continuation')}
          >
            Continuation
          </Button>
          <Button
            variant={filterType === 'neutral' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('neutral')}
          >
            Neutral
          </Button>
        </div>
      </div>

      {/* Pattern Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Patterns</p>
                <p className="text-2xl font-bold">{filteredPatterns.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Reversal</p>
                <p className="text-2xl font-bold">
                  {filteredPatterns.filter(p => p.type === 'reversal').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Continuation</p>
                <p className="text-2xl font-bold">
                  {filteredPatterns.filter(p => p.type === 'continuation').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">High Confidence</p>
                <p className="text-2xl font-bold">
                  {filteredPatterns.filter(p => p.confidence >= 0.8).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Patterns Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Detected Patterns</span>
            <Badge variant="outline">{filteredPatterns.length} patterns</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2">Analyzing patterns...</span>
            </div>
          ) : filteredPatterns.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">
                {isConnected ? 'No patterns detected' : 'No patterns available'}
              </p>
              <p className="text-sm">
                {isConnected 
                  ? 'Patterns will appear as they are identified in the chart' 
                  : 'Patterns will be detected when bot engine is connected'
                }
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pattern</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatterns.map((pattern) => (
                    <TableRow 
                      key={pattern.id}
                      className="cursor-pointer hover:bg-muted"
                      onClick={() => setSelectedPattern(pattern)}
                    >
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getPatternIcon(pattern.type)}
                          <div>
                            <p className="font-medium">{pattern.name}</p>
                            <p className="text-sm text-muted-foreground">{pattern.description}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPatternTypeColor(pattern.type)}>
                          {pattern.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getConfidenceIcon(pattern.confidence)}
                          <span className={`font-medium ${getConfidenceColor(pattern.confidence)}`}>
                            {formatConfidence(pattern.confidence)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>
                            {Math.round(
                              (new Date(pattern.endTime).getTime() - new Date(pattern.startTime).getTime()) / (1000 * 60)
                            )}m
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {pattern.points.length} points
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPattern(pattern);
                          }}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pattern Details */}
      {selectedPattern && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {getPatternIcon(selectedPattern.type)}
              <span>{selectedPattern.name}</span>
              <Badge className={getPatternTypeColor(selectedPattern.type)}>
                {selectedPattern.type}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-muted-foreground">{selectedPattern.description}</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Confidence</p>
                  <div className="flex items-center space-x-2">
                    {getConfidenceIcon(selectedPattern.confidence)}
                    <span className={`font-medium ${getConfidenceColor(selectedPattern.confidence)}`}>
                      {formatConfidence(selectedPattern.confidence)}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Start Time</p>
                  <p className="font-medium">{formatDate(selectedPattern.startTime)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">End Time</p>
                  <p className="font-medium">{formatDate(selectedPattern.endTime)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">
                    {Math.round(
                      (new Date(selectedPattern.endTime).getTime() - new Date(selectedPattern.startTime).getTime()) / (1000 * 60)
                    )} minutes
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Pattern Points</h4>
                <div className="space-y-2">
                  {selectedPattern.points.map((point, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{point.type}</Badge>
                        <span className="font-medium">{point.price.toFixed(4)}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(point.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setSelectedPattern(null)}>
                  Close
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
