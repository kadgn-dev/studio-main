"use client"

import React, { useState, useEffect } from 'react';

import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff,
  MousePointer,
  TrendingUp,
  Square,
  Circle,
  Type,
  Palette,
  Settings
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';


import type { DrawingTool, DrawingStyle } from '@/services/charting-service';

interface DrawingToolsProps {
  onAddDrawing: (drawing: DrawingTool) => void;
  onRemoveDrawing: (drawingId: string) => void;
  isLoading: boolean;
}

export function DrawingTools({ 
  onAddDrawing, 
  onRemoveDrawing, 
  isLoading 
}: DrawingToolsProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [drawings, setDrawings] = useState<DrawingTool[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingDrawing, setEditingDrawing] = useState<DrawingTool | null>(null);
  const [drawingType, setDrawingType] = useState<'line' | 'trendline' | 'rectangle' | 'ellipse' | 'text' | 'fibonacci'>('trendline');
  const [drawingStyle, setDrawingStyle] = useState<DrawingStyle>({
    color: '#FF9800',
    width: 2,
    style: 'solid',
    opacity: 1
  });
  const [drawingText, setDrawingText] = useState('');

  const handleAddDrawing = () => {
    const newDrawing: DrawingTool = {
      id: `drawing_${Date.now()}`,
      name: `${drawingType.charAt(0).toUpperCase() + drawingType.slice(1)} ${Date.now()}`,
      type: drawingType,
      points: [], // Points will be added when drawing on chart
      style: drawingStyle,
      visible: true
    };

    onAddDrawing(newDrawing);
    setIsAddDialogOpen(false);
    setDrawingType('trendline');
    setDrawingStyle({ color: '#FF9800', width: 2, style: 'solid', opacity: 1 });
    setDrawingText('');
  };

  const handleEditDrawing = (drawing: DrawingTool) => {
    setEditingDrawing(drawing);
    setDrawingType(drawing.type);
    setDrawingStyle(drawing.style);
  };

  const handleUpdateDrawing = () => {
    if (!editingDrawing) return;

    // Update drawing logic would go here
    setEditingDrawing(null);
    setDrawingStyle({ color: '#FF9800', width: 2, style: 'solid', opacity: 1 });
  };

  const handleRemoveDrawing = (drawingId: string) => {
    onRemoveDrawing(drawingId);
  };

  const handleToggleVisibility = (drawing: DrawingTool) => {
    // Update drawing logic would go here
    console.log('Toggle visibility for drawing:', drawing.id);
  };

  const getDrawingIcon = (type: string) => {
    switch (type) {
      case 'trendline':
        return <TrendingUp className="h-4 w-4" />;
      case 'rectangle':
        return <Square className="h-4 w-4" />;
      case 'ellipse':
        return <Circle className="h-4 w-4" />;
      case 'text':
        return <Type className="h-4 w-4" />;
      default:
        return <MousePointer className="h-4 w-4" />;
    }
  };

  const getDrawingTypeColor = (type: string) => {
    switch (type) {
      case 'trendline':
        return 'bg-blue-100 text-blue-800';
      case 'rectangle':
        return 'bg-green-100 text-green-800';
      case 'ellipse':
        return 'bg-purple-100 text-purple-800';
      case 'text':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStyleIcon = (style: string) => {
    switch (style) {
      case 'solid':
        return <div className="w-4 h-0.5 bg-current" />;
      case 'dashed':
        return <div className="w-4 h-0.5 bg-current" style={{ backgroundImage: 'repeating-linear-gradient(to right, currentColor 0, currentColor 2px, transparent 2px, transparent 4px)' }} />;
      case 'dotted':
        return <div className="w-4 h-0.5 bg-current" style={{ backgroundImage: 'repeating-linear-gradient(to right, currentColor 0, currentColor 1px, transparent 1px, transparent 2px)' }} />;
      default:
        return <div className="w-4 h-0.5 bg-current" />;
    }
  };

  // Load drawings data from bot engine
  useEffect(() => {
    loadDrawings();
  }, []);

  const loadDrawings = async () => {
    try {
      setLoading(true);
      
      // Load drawings from bot engine
      const response = await fetch('/api/charting/drawings');
      if (response.ok) {
        const drawingsData = await response.json();
        setDrawings(drawingsData.drawings || []);
        setIsConnected(true);
      } else {
        console.warn('Failed to load drawings from bot engine');
        setDrawings([]);
        setIsConnected(false);
      }
    } catch (error) {
      console.error('Failed to load drawings:', error);
      setDrawings([]);
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Drawing Tools</h2>
          <p className="text-muted-foreground">
            Add trend lines, shapes, and annotations to your charts
          </p>
          {!isConnected && (
            <p className="text-sm text-orange-600 mt-1">
              ⚠️ Bot engine offline - drawings will be saved locally
            </p>
          )}
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Drawing
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Drawing Tool</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="drawing-type">Drawing Type</Label>
                <Select value={drawingType} onValueChange={(value: 'trendline' | 'rectangle' | 'ellipse' | 'text') => setDrawingType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trendline">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4" />
                        <span>Trend Line</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="rectangle">
                      <div className="flex items-center space-x-2">
                        <Square className="h-4 w-4" />
                        <span>Rectangle</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="ellipse">
                      <div className="flex items-center space-x-2">
                        <Circle className="h-4 w-4" />
                        <span>Ellipse</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="text">
                      <div className="flex items-center space-x-2">
                        <Type className="h-4 w-4" />
                        <span>Text</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {drawingType === 'text' && (
                <div>
                  <Label htmlFor="drawing-text">Text Content</Label>
                  <Input
                    id="drawing-text"
                    value={drawingText}
                    onChange={(e) => setDrawingText(e.target.value)}
                    placeholder="Enter text..."
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="color">Color</Label>
                  <Input
                    id="color"
                    type="color"
                    value={drawingStyle.color}
                    onChange={(e) => setDrawingStyle(prev => ({
                      ...prev,
                      color: e.target.value
                    }))}
                    className="w-20"
                  />
                </div>
                <div>
                  <Label htmlFor="width">Width</Label>
                  <Input
                    id="width"
                    type="number"
                    min="1"
                    max="10"
                    value={drawingStyle.width}
                    onChange={(e) => setDrawingStyle(prev => ({
                      ...prev,
                      width: parseInt(e.target.value) || 2
                    }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="style">Line Style</Label>
                  <Select
                    value={drawingStyle.style}
                    onValueChange={(value: 'solid' | 'dashed' | 'dotted') => 
                      setDrawingStyle(prev => ({ ...prev, style: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solid">Solid</SelectItem>
                      <SelectItem value="dashed">Dashed</SelectItem>
                      <SelectItem value="dotted">Dotted</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="opacity">Opacity</Label>
                  <Input
                    id="opacity"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={drawingStyle.opacity}
                    onChange={(e) => setDrawingStyle(prev => ({
                      ...prev,
                      opacity: parseFloat(e.target.value) || 1
                    }))}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddDrawing}>
                  Add Drawing
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Drawing Tools Palette */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="h-5 w-5" />
            <span>Drawing Tools</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex flex-col items-center p-4 border rounded-lg hover:bg-muted cursor-pointer">
              <TrendingUp className="h-8 w-8 mb-2 text-blue-600" />
              <span className="text-sm font-medium">Trend Line</span>
              <span className="text-xs text-muted-foreground">Draw support/resistance</span>
            </div>
            <div className="flex flex-col items-center p-4 border rounded-lg hover:bg-muted cursor-pointer">
              <Square className="h-8 w-8 mb-2 text-green-600" />
              <span className="text-sm font-medium">Rectangle</span>
              <span className="text-xs text-muted-foreground">Highlight zones</span>
            </div>
            <div className="flex flex-col items-center p-4 border rounded-lg hover:bg-muted cursor-pointer">
              <Circle className="h-8 w-8 mb-2 text-purple-600" />
              <span className="text-sm font-medium">Ellipse</span>
              <span className="text-xs text-muted-foreground">Mark areas</span>
            </div>
            <div className="flex flex-col items-center p-4 border rounded-lg hover:bg-muted cursor-pointer">
              <Type className="h-8 w-8 mb-2 text-orange-600" />
              <span className="text-sm font-medium">Text</span>
              <span className="text-xs text-muted-foreground">Add annotations</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Drawings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Active Drawings</span>
            <Badge variant="outline">{drawings.length} drawings</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2">Loading drawings...</span>
            </div>
          ) : drawings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MousePointer className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">
                {isConnected ? 'No drawings created' : 'No drawings available'}
              </p>
              <p className="text-sm">
                {isConnected 
                  ? 'Add drawing tools to annotate your charts' 
                  : 'Drawings will appear when bot engine is connected'
                }
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Style</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drawings.map((drawing) => (
                    <TableRow key={drawing.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getDrawingIcon(drawing.type)}
                          <span className="font-medium">{drawing.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getDrawingTypeColor(drawing.type)}>
                          {drawing.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-4 h-4 rounded border"
                            style={{ backgroundColor: drawing.style.color }}
                          />
                          <span className="text-sm">{drawing.style.width}px</span>
                          {getStyleIcon(drawing.style.style)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleVisibility(drawing)}
                        >
                          {drawing.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditDrawing(drawing)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveDrawing(drawing.id)}
                          >
                            <Trash2 className="h-3 w-3" />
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

      {/* Edit Drawing Dialog */}
      <Dialog open={!!editingDrawing} onOpenChange={() => setEditingDrawing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Drawing</DialogTitle>
          </DialogHeader>
          {editingDrawing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-color">Color</Label>
                  <Input
                    id="edit-color"
                    type="color"
                    value={drawingStyle.color}
                    onChange={(e) => setDrawingStyle(prev => ({
                      ...prev,
                      color: e.target.value
                    }))}
                    className="w-20"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-width">Width</Label>
                  <Input
                    id="edit-width"
                    type="number"
                    min="1"
                    max="10"
                    value={drawingStyle.width}
                    onChange={(e) => setDrawingStyle(prev => ({
                      ...prev,
                      width: parseInt(e.target.value) || 2
                    }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-style">Line Style</Label>
                  <Select
                    value={drawingStyle.style}
                    onValueChange={(value: 'solid' | 'dashed' | 'dotted') => 
                      setDrawingStyle(prev => ({ ...prev, style: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solid">Solid</SelectItem>
                      <SelectItem value="dashed">Dashed</SelectItem>
                      <SelectItem value="dotted">Dotted</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-opacity">Opacity</Label>
                  <Input
                    id="edit-opacity"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={drawingStyle.opacity}
                    onChange={(e) => setDrawingStyle(prev => ({
                      ...prev,
                      opacity: parseFloat(e.target.value) || 1
                    }))}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingDrawing(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateDrawing}>
                  Update Drawing
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
