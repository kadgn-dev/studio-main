"use client"

import React, { useRef, useEffect, useState, useCallback } from 'react';

import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Download, 
  Maximize2,
  Minimize2,
  MousePointer,
  Square,
  Type,
  TrendingUp
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import type { ChartData, DrawingTool } from '@/services/charting-service';

interface InteractiveChartProps {
  data: ChartData;
  symbol: string;
  timeframe: string;
  onDrawingAdd: (drawing: DrawingTool) => void;
  onDrawingRemove: (drawingId: string) => void;
}

export function InteractiveChart({ 
  data, 
  symbol, 
  timeframe
}: InteractiveChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingMode, setDrawingMode] = useState<'none' | 'trendline' | 'rectangle' | 'text'>('none');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredCandle, setHoveredCandle] = useState<any>(null);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);

  // Chart dimensions and margins
  const margin = { top: 20, right: 60, bottom: 60, left: 80 };
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: rect.width - margin.left - margin.right,
          height: rect.height - margin.top - margin.bottom
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [margin.left, margin.right, margin.top, margin.bottom]);

  // Draw chart
  const drawChart = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data.data.length) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = dimensions.width + margin.left + margin.right;
    canvas.height = dimensions.height + margin.top + margin.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set background
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate price range
    const prices = data.data.map(d => [d.high, d.low]).flat();
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;
    const padding = priceRange * 0.1;

    // Calculate time range
    const startTime = new Date(data.data[0].timestamp).getTime();
    const endTime = new Date(data.data[data.data.length - 1].timestamp).getTime();
    const timeRange = endTime - startTime;

    // Helper functions
    const priceToY = (price: number) => {
      return margin.top + dimensions.height - ((price - minPrice + padding) / (priceRange + padding * 2)) * dimensions.height;
    };

    const timeToX = (timestamp: string) => {
      const time = new Date(timestamp).getTime();
      return margin.left + ((time - startTime) / timeRange) * dimensions.width;
    };

    // Draw grid lines
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = margin.top + (dimensions.height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + dimensions.width, y);
      ctx.stroke();
    }

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = margin.left + (dimensions.width / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + dimensions.height);
      ctx.stroke();
    }

    // Draw candlesticks
    data.data.forEach((candle) => {
      const x = timeToX(candle.timestamp);
      const openY = priceToY(candle.open);
      const closeY = priceToY(candle.close);
      const highY = priceToY(candle.high);
      const lowY = priceToY(candle.low);

      const isGreen = candle.close >= candle.open;
      const color = isGreen ? '#4CAF50' : '#F44336';

      // Draw wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Draw body
      const bodyHeight = Math.abs(closeY - openY);
      const bodyTop = Math.min(openY, closeY);
      
      if (bodyHeight > 0) {
        ctx.fillStyle = color;
        ctx.fillRect(x - 2, bodyTop, 4, bodyHeight);
      } else {
        // Doji
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 2, openY);
        ctx.lineTo(x + 2, openY);
        ctx.stroke();
      }
    });

    // Draw indicators
    Object.entries(data.indicators).forEach(([indicatorId]) => {
      if (!selectedIndicators.includes(indicatorId)) return;

      const indicator = data.indicators[indicatorId];
      if (!indicator || indicator.length === 0) return;

      // Draw indicator line
      ctx.strokeStyle = '#2196F3';
      ctx.lineWidth = 2;
      ctx.beginPath();

      indicator.forEach((point, index) => {
        const x = timeToX(point.timestamp);
        const y = priceToY(point.value as number);
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
    });

    // Draw patterns
    data.patterns.forEach(pattern => {
      ctx.strokeStyle = '#FF9800';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);

      pattern.points.forEach((point, index) => {
        const x = timeToX(point.timestamp);
        const y = priceToY(point.price);

        if (index === 0) {
          ctx.beginPath();
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Draw drawings
    data.drawings.forEach(drawing => {
      if (!drawing.visible) return;

      ctx.strokeStyle = drawing.style.color;
      ctx.lineWidth = drawing.style.width;
      ctx.globalAlpha = drawing.style.opacity;

      if (drawing.type === 'trendline' && drawing.points.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(timeToX(drawing.points[0].timestamp), priceToY(drawing.points[0].price));
        ctx.lineTo(timeToX(drawing.points[1].timestamp), priceToY(drawing.points[1].price));
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    });

    // Draw price labels
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    
    for (let i = 0; i <= 5; i++) {
      const price = maxPrice - (priceRange / 5) * i;
      const y = margin.top + (dimensions.height / 5) * i;
      ctx.fillText(price.toFixed(4), margin.left - 10, y + 4);
    }

    // Draw time labels
    ctx.textAlign = 'center';
    for (let i = 0; i <= 10; i++) {
      const timeIndex = Math.floor((data.data.length - 1) * (i / 10));
      const time = new Date(data.data[timeIndex]?.timestamp);
      const x = margin.left + (dimensions.width / 10) * i;
      ctx.fillText(time.toLocaleTimeString(), x, margin.top + dimensions.height + 20);
    }

    // Draw hovered candle info
    if (hoveredCandle) {
      const x = timeToX(hoveredCandle.timestamp);
      const y = priceToY(hoveredCandle.close);

      // Draw crosshair
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + dimensions.height);
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + dimensions.width, y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw info box
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(x + 10, y - 60, 120, 50);
      ctx.fillStyle = '#fff';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(`O: ${hoveredCandle.open.toFixed(4)}`, x + 15, y - 40);
      ctx.fillText(`H: ${hoveredCandle.high.toFixed(4)}`, x + 15, y - 25);
      ctx.fillText(`L: ${hoveredCandle.low.toFixed(4)}`, x + 15, y - 10);
      ctx.fillText(`C: ${hoveredCandle.close.toFixed(4)}`, x + 15, y + 5);
    }
  }, [data, dimensions, margin, selectedIndicators, hoveredCandle]);

  // Handle mouse events
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;

    // Find closest candle
    const candleWidth = dimensions.width / data.data.length;
    const candleIndex = Math.floor((x - margin.left) / candleWidth);
    
    if (candleIndex >= 0 && candleIndex < data.data.length) {
      setHoveredCandle(data.data[candleIndex]);
    } else {
      setHoveredCandle(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredCandle(null);
  };

  // Redraw chart when data changes
  useEffect(() => {
    drawChart();
  }, [drawChart]);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.2, 5));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.2, 0.5));
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleDrawingModeChange = (mode: 'none' | 'trendline' | 'rectangle' | 'text') => {
    setDrawingMode(mode);
    setIsDrawing(mode !== 'none');
  };

  const formatNumber = (value: number, decimals: number = 4) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  };

  return (
    <div className="space-y-4">
      {/* Chart Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomIn}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomOut}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDrawingModeChange('trendline')}
            className={drawingMode === 'trendline' ? 'bg-blue-50 text-blue-700' : ''}
          >
            <TrendingUp className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDrawingModeChange('rectangle')}
            className={drawingMode === 'rectangle' ? 'bg-blue-50 text-blue-700' : ''}
          >
            <Square className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDrawingModeChange('text')}
            className={drawingMode === 'text' ? 'bg-blue-50 text-blue-700' : ''}
          >
            <Type className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDrawingModeChange('none')}
            className={drawingMode === 'none' ? 'bg-blue-50 text-blue-700' : ''}
          >
            <MousePointer className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            Zoom: {Math.round(zoom * 100)}%
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          <Button
            variant="outline"
            size="sm"
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Chart Container */}
      <div 
        ref={containerRef}
        className={`relative border rounded-lg bg-gray-900 ${isFullscreen ? 'fixed inset-0 z-50' : 'h-96'}`}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />
        
        {/* Chart Info Overlay */}
        <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white p-2 rounded text-sm">
          <div>{symbol} - {timeframe}</div>
          <div>Bars: {data.data.length}</div>
          {hoveredCandle && (
            <div>
              <div>O: {formatNumber(hoveredCandle.open)}</div>
              <div>H: {formatNumber(hoveredCandle.high)}</div>
              <div>L: {formatNumber(hoveredCandle.low)}</div>
              <div>C: {formatNumber(hoveredCandle.close)}</div>
              <div>V: {hoveredCandle.volume.toLocaleString()}</div>
            </div>
          )}
        </div>

        {/* Drawing Mode Indicator */}
        {isDrawing && (
          <div className="absolute top-4 right-4 bg-blue-600 text-white p-2 rounded text-sm">
            Drawing Mode: {drawingMode}
          </div>
        )}
      </div>

      {/* Indicator Toggle */}
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium">Indicators:</span>
        {Object.keys(data.indicators).map(indicatorId => (
          <Button
            key={indicatorId}
            variant={selectedIndicators.includes(indicatorId) ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setSelectedIndicators(prev => 
                prev.includes(indicatorId) 
                  ? prev.filter(id => id !== indicatorId)
                  : [...prev, indicatorId]
              );
            }}
          >
            {indicatorId}
          </Button>
        ))}
      </div>
    </div>
  );
}
