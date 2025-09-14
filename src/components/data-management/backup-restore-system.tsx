"use client"

import React, { useState, useCallback } from 'react';

import { formatDistanceToNow } from 'date-fns';
import { 
  Upload, 
  Download, 
  Database, 
  Shield,
  Clock,
  CheckCircle,
  AlertTriangle,
  Settings,
  RefreshCw,
  Trash2,
  Eye
} from 'lucide-react';

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataExportService } from '@/services/data-export-service';

interface BackupRestoreSystemProps {
  className?: string;
}

interface BackupInfo {
  id: string;
  name: string;
  timestamp: Date;
  size: number;
  description: string;
  type: 'manual' | 'scheduled' | 'auto';
  status: 'completed' | 'failed' | 'in_progress';
}

export const BackupRestoreSystem: React.FC<BackupRestoreSystemProps> = ({ className }) => {
  const [activeTab, setActiveTab] = useState<'backup' | 'restore' | 'history'>('backup');
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [restoreProgress, setRestoreProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Mock backup history - in real implementation, this would come from a service
  const [backupHistory] = useState<BackupInfo[]>([
    {
      id: 'backup_1',
      name: 'Full System Backup',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      size: 2.5 * 1024 * 1024, // 2.5 MB
      description: 'Complete backup of all templates and scheduled exports',
      type: 'manual',
      status: 'completed'
    },
    {
      id: 'backup_2',
      name: 'Weekly Auto Backup',
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      size: 1.8 * 1024 * 1024, // 1.8 MB
      description: 'Automated weekly backup',
      type: 'scheduled',
      status: 'completed'
    },
    {
      id: 'backup_3',
      name: 'Template Backup',
      timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      size: 0.5 * 1024 * 1024, // 0.5 MB
      description: 'Export templates only',
      type: 'manual',
      status: 'completed'
    }
  ]);

  const handleCreateBackup = useCallback(async () => {
    setIsCreatingBackup(true);
    setBackupProgress(0);

    try {
      // Simulate backup progress
      const progressInterval = setInterval(() => {
        setBackupProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);

      // Create actual backup
      const backupBlob = await dataExportService.createBackup();
      
      // Download the backup file
      const url = URL.createObjectURL(backupBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      clearInterval(progressInterval);
      setBackupProgress(100);

    } catch (error) {
      console.error('Backup creation failed:', error);
    } finally {
      setIsCreatingBackup(false);
      setTimeout(() => setBackupProgress(0), 1000);
    }
  }, []);

  const handleRestoreBackup = useCallback(async () => {
    if (!selectedFile) return;

    setIsRestoring(true);
    setRestoreProgress(0);

    try {
      // Simulate restore progress
      const progressInterval = setInterval(() => {
        setRestoreProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 15;
        });
      }, 300);

      // Restore from backup
      const success = await dataExportService.restoreBackup(selectedFile);
      
      clearInterval(progressInterval);
      setRestoreProgress(100);

      if (success) {
        console.log('Backup restored successfully');
        // In a real implementation, you might want to refresh the UI or show a success message
      } else {
        console.error('Backup restore failed');
      }

    } catch (error) {
      console.error('Backup restore failed:', error);
    } finally {
      setIsRestoring(false);
      setTimeout(() => setRestoreProgress(0), 1000);
    }
  }, [selectedFile]);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: BackupInfo['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'in_progress':
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTypeBadge = (type: BackupInfo['type']) => {
    switch (type) {
      case 'manual':
        return <Badge variant="outline" className="text-xs">Manual</Badge>;
      case 'scheduled':
        return <Badge variant="secondary" className="text-xs">Scheduled</Badge>;
      case 'auto':
        return <Badge variant="default" className="text-xs">Auto</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">Unknown</Badge>;
    }
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              <CardTitle>Backup & Restore System</CardTitle>
            </div>
            <Badge variant="outline" className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              Secure
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList className="grid w-full grid-cols-3 mx-6 mb-4">
              <TabsTrigger value="backup" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Create Backup
              </TabsTrigger>
              <TabsTrigger value="restore" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Restore
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="backup" className="px-6 pb-6">
              <div className="space-y-6">
                <div className="text-center py-8">
                  <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Create System Backup</h3>
                  <p className="text-muted-foreground mb-6">
                    Create a complete backup of your export templates, scheduled exports, and settings
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="p-4">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Backup Contents
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>Export Templates</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>Scheduled Exports</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>User Preferences</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>Configuration Settings</span>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Security Features
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>Encrypted Backup Files</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>Data Integrity Verification</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>Version Control</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span>Compressed Storage</span>
                      </div>
                    </div>
                  </Card>
                </div>

                <div className="flex justify-center">
                  <Button 
                    onClick={handleCreateBackup}
                    disabled={isCreatingBackup}
                    size="lg"
                    className="flex items-center gap-2"
                  >
                    {isCreatingBackup ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Creating Backup... {backupProgress}%
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Create Backup
                      </>
                    )}
                  </Button>
                </div>

                {isCreatingBackup && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Backup Progress</span>
                      <span>{backupProgress}%</span>
                    </div>
                    <Progress value={backupProgress} className="w-full" />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="restore" className="px-6 pb-6">
              <div className="space-y-6">
                <div className="text-center py-8">
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Restore from Backup</h3>
                  <p className="text-muted-foreground mb-6">
                    Restore your system from a previously created backup file
                  </p>
                </div>

                <div className="max-w-md mx-auto space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="backup-file">Select Backup File</Label>
                    <Input
                      id="backup-file"
                      type="file"
                      accept=".json"
                      onChange={handleFileSelect}
                      disabled={isRestoring}
                    />
                    {selectedFile && (
                      <div className="text-sm text-muted-foreground">
                        Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                      </div>
                    )}
                  </div>

                  {selectedFile && (
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <h4 className="font-medium mb-2">Restore Preview</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>File:</span>
                          <span className="font-medium">{selectedFile.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Size:</span>
                          <span className="font-medium">{formatFileSize(selectedFile.size)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Type:</span>
                          <span className="font-medium">System Backup</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-center">
                    <Button 
                      onClick={handleRestoreBackup}
                      disabled={!selectedFile || isRestoring}
                      size="lg"
                      className="flex items-center gap-2"
                    >
                      {isRestoring ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Restoring... {restoreProgress}%
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4" />
                          Restore Backup
                        </>
                      )}
                    </Button>
                  </div>

                  {isRestoring && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Restore Progress</span>
                        <span>{restoreProgress}%</span>
                      </div>
                      <Progress value={restoreProgress} className="w-full" />
                    </div>
                  )}
                </div>

                <div className="p-4 border rounded-lg bg-yellow-50 dark:bg-yellow-950">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <h4 className="font-medium text-yellow-800 dark:text-yellow-200">Important Notice</h4>
                  </div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    Restoring a backup will overwrite your current templates and scheduled exports. 
                    Make sure to create a backup of your current settings before proceeding.
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="history" className="px-6 pb-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Backup History</h3>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {backupHistory.length} Backups
                  </Badge>
                </div>

                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {backupHistory.map((backup) => (
                      <Card key={backup.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(backup.status)}
                            <div>
                              <h4 className="font-medium">{backup.name}</h4>
                              <p className="text-sm text-muted-foreground">{backup.description}</p>
                              <div className="flex items-center gap-2 mt-1">
                                {getTypeBadge(backup.type)}
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(backup.timestamp, { addSuffix: true })}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatFileSize(backup.size)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Backup</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete &quot;{backup.name}&quot;? This action cannot be undone.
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
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
