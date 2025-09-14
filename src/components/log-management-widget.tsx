"use client"

import React, { useState } from 'react';

import { Trash2, Download, RefreshCw, FileText, AlertTriangle, Info, Activity } from 'lucide-react';

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLogPersistence } from '@/hooks/use-log-persistence';

export const LogManagementWidget: React.FC = () => {
  const {
    logs,
    logCount,
    addSystemLog,
    addInfoLog,
    addRiskLog,
    addTradeLog,
    clearAllLogs,
    exportLogs,
    getLogStats,
    cleanupOldLogs
  } = useLogPersistence();

  const [customMessage, setCustomMessage] = useState('');
  const [selectedLogType, setSelectedLogType] = useState<'System' | 'Info' | 'Risk' | 'Trade'>('Info');
  const [showStats, setShowStats] = useState(false);

  const stats = getLogStats();

  const handleAddCustomLog = () => {
    if (customMessage.trim()) {
      switch (selectedLogType) {
        case 'System':
          addSystemLog(customMessage);
          break;
        case 'Info':
          addInfoLog(customMessage);
          break;
        case 'Risk':
          addRiskLog(customMessage);
          break;
        case 'Trade':
          addTradeLog(customMessage);
          break;
      }
      setCustomMessage('');
    }
  };

  const getLogTypeIcon = (type: string) => {
    switch (type) {
      case 'System': return <Activity className="h-4 w-4" />;
      case 'Info': return <Info className="h-4 w-4" />;
      case 'Risk': return <AlertTriangle className="h-4 w-4" />;
      case 'Trade': return <FileText className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const getLogTypeColor = (type: string) => {
    switch (type) {
      case 'System': return 'bg-blue-500';
      case 'Info': return 'bg-green-500';
      case 'Risk': return 'bg-yellow-500';
      case 'Trade': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Log Management
          </div>
          <Badge variant="secondary">
            {logCount} logs
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Log Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.byType.System}</div>
            <div className="text-xs text-muted-foreground">System</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.byType.Info}</div>
            <div className="text-xs text-muted-foreground">Info</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.byType.Risk}</div>
            <div className="text-xs text-muted-foreground">Risk</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.byType.Trade}</div>
            <div className="text-xs text-muted-foreground">Trade</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => addSystemLog('Manual system log entry')}
          >
            <Activity className="h-4 w-4 mr-1" />
            System Log
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => addInfoLog('Manual info log entry')}
          >
            <Info className="h-4 w-4 mr-1" />
            Info Log
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => addRiskLog('Manual risk log entry')}
          >
            <AlertTriangle className="h-4 w-4 mr-1" />
            Risk Log
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => addTradeLog('Manual trade log entry')}
          >
            <FileText className="h-4 w-4 mr-1" />
            Trade Log
          </Button>
        </div>

        {/* Custom Log Entry */}
        <div className="space-y-3">
          <Label htmlFor="custom-message">Add Custom Log</Label>
          <div className="flex gap-2">
            <Select value={selectedLogType} onValueChange={(value: any) => setSelectedLogType(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="System">System</SelectItem>
                <SelectItem value="Info">Info</SelectItem>
                <SelectItem value="Risk">Risk</SelectItem>
                <SelectItem value="Trade">Trade</SelectItem>
              </SelectContent>
            </Select>
            <Input
              id="custom-message"
              placeholder="Enter log message..."
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustomLog()}
              className="flex-1"
            />
            <Button onClick={handleAddCustomLog} disabled={!customMessage.trim()}>
              Add
            </Button>
          </div>
        </div>

        {/* Management Actions */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={exportLogs}
          >
            <Download className="h-4 w-4 mr-1" />
            Export Logs
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={cleanupOldLogs}
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Cleanup Old
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear All Logs</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all log entries from both memory and localStorage. 
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={clearAllLogs} className="bg-destructive text-destructive-foreground">
                  Clear All Logs
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Recent Logs Preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Recent Logs (Last 5)</Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowStats(!showStats)}
            >
              {showStats ? 'Hide' : 'Show'} Stats
            </Button>
          </div>
          {showStats && (
            <div className="text-sm text-muted-foreground p-3 bg-muted rounded-md">
              <div>Total Logs: {stats.total}</div>
              <div>Oldest: {stats.oldest ? new Date(stats.oldest).toLocaleString() : 'None'}</div>
              <div>Newest: {stats.newest ? new Date(stats.newest).toLocaleString() : 'None'}</div>
            </div>
          )}
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-center gap-2 p-2 bg-muted rounded text-sm">
                <div className={`w-2 h-2 rounded-full ${getLogTypeColor(log.type)}`} />
                {getLogTypeIcon(log.type)}
                <span className="flex-1 truncate">{log.message}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                No logs available
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
