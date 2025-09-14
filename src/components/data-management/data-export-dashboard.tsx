"use client"

import React, { useState, useMemo, useCallback } from 'react';

import { formatDistanceToNow } from 'date-fns';
import { 
  Download, 
  Upload, 
  FileText, 
  Database, 
  Calendar,
  Settings,
  Mail,
  Trash2,
  Plus,
  Edit,
  Play,
  Pause,
  RefreshCw
} from 'lucide-react';

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppState } from '@/hooks/use-app-state';
import { dataExportService } from '@/services/data-export-service';

import type { ExportOptions } from '@/services/data-export-service';

interface DataExportDashboardProps {
  className?: string;
}

export const DataExportDashboard: React.FC<DataExportDashboardProps> = ({ className }) => {
  const { state } = useAppState();
  const [activeTab, setActiveTab] = useState<'export' | 'templates' | 'scheduled' | 'backup'>('export');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'csv',
    dateRange: {
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      end: new Date()
    },
    dataTypes: ['trades'],
    includeMetadata: true,
    compression: false
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const templates = useMemo(() => dataExportService.getTemplates(), []);
  const scheduledExports = useMemo(() => dataExportService.getScheduledExports(), []);

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    setExportProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setExportProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      const data = {
        trades: state.trades,
        logs: state.logEvents,
        analytics: state.analytics,
        pnl: state.pnlData,
        signals: state.signals,
        account: state.accountStatus
      };

      const blob = await dataExportService.exportData(data, exportOptions);
      
      clearInterval(progressInterval);
      setExportProgress(100);

      // Download the file
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export_${new Date().toISOString().split('T')[0]}.${exportOptions.format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  }, [state, exportOptions]);

  const handleTemplateSelect = useCallback((templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setExportOptions(template.options);
    }
  }, [templates]);

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'csv': return <FileText className="h-4 w-4" />;
      case 'json': return <Database className="h-4 w-4" />;
      case 'excel': return <FileText className="h-4 w-4" />;
      case 'pdf': return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              <CardTitle>Data Management & Export</CardTitle>
            </div>
            <Badge variant="outline" className="flex items-center gap-1">
              <Database className="h-3 w-3" />
              {templates.length} Templates
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList className="grid w-full grid-cols-4 mx-6 mb-4">
              <TabsTrigger value="export" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Data
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="scheduled" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Scheduled
              </TabsTrigger>
              <TabsTrigger value="backup" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Backup
              </TabsTrigger>
            </TabsList>

            <TabsContent value="export" className="px-6 pb-6">
              <div className="space-y-6">
                {/* Template Selection */}
                <div className="space-y-2">
                  <Label htmlFor="template">Export Template</Label>
                  <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template or create custom export" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          <div className="flex items-center gap-2">
                            {getFormatIcon(template.options.format)}
                            <span>{template.name}</span>
                            {template.isDefault && (
                              <Badge variant="secondary" className="text-xs">Default</Badge>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Export Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="format">Export Format</Label>
                      <Select 
                        value={exportOptions.format} 
                        onValueChange={(value: any) => setExportOptions(prev => ({ ...prev, format: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="csv">CSV</SelectItem>
                          <SelectItem value="json">JSON</SelectItem>
                          <SelectItem value="excel">Excel</SelectItem>
                          <SelectItem value="pdf">PDF</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Date Range</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label htmlFor="start-date" className="text-xs">Start Date</Label>
                          <Input
                            id="start-date"
                            type="date"
                            value={exportOptions.dateRange.start.toISOString().split('T')[0]}
                            onChange={(e) => setExportOptions(prev => ({
                              ...prev,
                              dateRange: {
                                ...prev.dateRange,
                                start: new Date(e.target.value)
                              }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="end-date" className="text-xs">End Date</Label>
                          <Input
                            id="end-date"
                            type="date"
                            value={exportOptions.dateRange.end.toISOString().split('T')[0]}
                            onChange={(e) => setExportOptions(prev => ({
                              ...prev,
                              dateRange: {
                                ...prev.dateRange,
                                end: new Date(e.target.value)
                              }
                            }))}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Data Types</Label>
                      <div className="space-y-2">
                        {['trades', 'logs', 'analytics', 'pnl', 'signals', 'account'].map((type) => (
                          <div key={type} className="flex items-center space-x-2">
                            <Checkbox
                              id={type}
                              checked={exportOptions.dataTypes.includes(type as any)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setExportOptions(prev => ({
                                    ...prev,
                                    dataTypes: [...prev.dataTypes, type as any]
                                  }));
                                } else {
                                  setExportOptions(prev => ({
                                    ...prev,
                                    dataTypes: prev.dataTypes.filter(t => t !== type)
                                  }));
                                }
                              }}
                            />
                            <Label htmlFor={type} className="text-sm capitalize">
                              {type}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="metadata"
                          checked={exportOptions.includeMetadata}
                          onCheckedChange={(checked) => setExportOptions(prev => ({ ...prev, includeMetadata: checked }))}
                        />
                        <Label htmlFor="metadata" className="text-sm">Include Metadata</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="compression"
                          checked={exportOptions.compression}
                          onCheckedChange={(checked) => setExportOptions(prev => ({ ...prev, compression: checked }))}
                        />
                        <Label htmlFor="compression" className="text-sm">Compress Export</Label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Export Button */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    {exportOptions.dataTypes.length} data type(s) selected
                  </div>
                  <Button 
                    onClick={handleExport} 
                    disabled={isExporting || exportOptions.dataTypes.length === 0}
                    className="flex items-center gap-2"
                  >
                    {isExporting ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Exporting... {exportProgress}%
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Export Data
                      </>
                    )}
                  </Button>
                </div>

                {isExporting && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="templates" className="px-6 pb-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Export Templates</h3>
                  <Button size="sm" className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    New Template
                  </Button>
                </div>

                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {templates.map((template) => (
                      <Card key={template.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getFormatIcon(template.options.format)}
                            <div>
                              <h4 className="font-medium">{template.name}</h4>
                              <p className="text-sm text-muted-foreground">{template.description}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {template.options.format.toUpperCase()}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {template.options.dataTypes.length} types
                                </Badge>
                                {template.isDefault && (
                                  <Badge variant="secondary" className="text-xs">Default</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Template</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete &quot;{template.name}&quot;? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="scheduled" className="px-6 pb-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Scheduled Exports</h3>
                  <Button size="sm" className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    New Schedule
                  </Button>
                </div>

                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {scheduledExports.map((scheduled) => (
                      <Card key={scheduled.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Calendar className="h-4 w-4" />
                            <div>
                              <h4 className="font-medium">{scheduled.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {scheduled.schedule.frequency} at {scheduled.schedule.time}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge className={getStatusColor(scheduled.isActive)}>
                                  {scheduled.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  Next: {formatDistanceToNow(scheduled.nextRun, { addSuffix: true })}
                                </Badge>
                                {scheduled.emailDelivery.enabled && (
                                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                                    <Mail className="h-3 w-3" />
                                    Email
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              {scheduled.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="backup" className="px-6 pb-6">
              <div className="space-y-6">
                <div className="text-center py-8">
                  <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Backup & Restore</h3>
                  <p className="text-muted-foreground mb-4">
                    Create backups of your export templates and scheduled exports
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <Download className="h-5 w-5 text-green-600" />
                      <h4 className="font-medium">Create Backup</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Export all your templates and scheduled exports to a backup file
                    </p>
                    <Button className="w-full">
                      <Download className="h-4 w-4 mr-2" />
                      Download Backup
                    </Button>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <Upload className="h-5 w-5 text-blue-600" />
                      <h4 className="font-medium">Restore Backup</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Import templates and scheduled exports from a backup file
                    </p>
                    <Button variant="outline" className="w-full">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Backup
                    </Button>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
