"use client"

import React, { useState } from 'react';

import { 
  Database, 
  Download, 
  FileText, 
  Upload
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { BackupRestoreSystem } from './data-management/backup-restore-system';
import { DataExportDashboard } from './data-management/data-export-dashboard';
import { ReportGenerator } from './data-management/report-generator';

interface DataManagementWidgetProps {
  className?: string;
}

export const DataManagementWidget: React.FC<DataManagementWidgetProps> = ({ className }) => {
  const [activeTab, setActiveTab] = useState<'export' | 'reports' | 'backup'>('export');

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              <CardTitle>Data Management & Export</CardTitle>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList className="grid w-full grid-cols-3 mx-6 mb-4">
              <TabsTrigger value="export" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Data
              </TabsTrigger>
              <TabsTrigger value="reports" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Reports
              </TabsTrigger>
              <TabsTrigger value="backup" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Backup
              </TabsTrigger>
            </TabsList>

            <TabsContent value="export" className="px-6 pb-6">
              <DataExportDashboard />
            </TabsContent>

            <TabsContent value="reports" className="px-6 pb-6">
              <ReportGenerator />
            </TabsContent>

            <TabsContent value="backup" className="px-6 pb-6">
              <BackupRestoreSystem />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
