
"use client"
import { useState, useEffect } from "react";

import { formatDistanceToNow } from "date-fns";
import { Download, Filter, Activity, Database, FileText, Upload, Bell } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { notificationService } from "@/services/notification-service";

import { BackupRestoreSystem } from './data-management/backup-restore-system';
import { DataExportDashboard } from './data-management/data-export-dashboard';
import { ReportGenerator } from './data-management/report-generator';
import { NotificationCenter } from "./notifications/notification-center";
import { ScrollArea } from "./ui/scroll-area";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";




import type { Notification } from "@/services/notification-service";
import type { LogEvent } from "@/types";




interface EventLogWidgetProps {
  events: LogEvent[];
}

export default function EventLogWidget({ events }: EventLogWidgetProps) {
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState<'events' | 'notifications' | 'data-management'>('events');
  const [dataManagementTab, setDataManagementTab] = useState<'export' | 'reports' | 'backup'>('export');

  useEffect(() => {
    const unsubscribe = (notificationService as any).subscribe((newNotifications: Notification[]) => {
      setNotifications(newNotifications);
    });

    return unsubscribe;
  }, []);

  const getBadgeVariant = (type: LogEvent['type']) => {
    switch (type) {
        case 'Risk': return 'destructive';
        case 'System': return 'outline';
        case 'Trade': return 'default';
        default: return 'secondary';
    }
  }

  const filteredEvents = events.filter(event => {
    if (filter === 'all') return true;
    return event.type.toLowerCase() === filter;
  });

  const title = filter === 'all' ? "Event Log" : filter === 'risk' ? "Risk Alerts" : "Event Log";
  const description = filter === 'all' ? "Real-time system and trade events" : `Showing only ${filter} events`;

  const downloadLogs = () => {
    const headers = "Timestamp,Type,Message\n";
    const csvContent = filteredEvents.map(e => 
        `"${new Date(e.timestamp).toISOString()}","${e.type}","${e.message.replace(/"/g, '""')}"`
    ).join("\n");
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "event-log.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  }

  const handleNotificationAction = (notificationId: string, action: string) => {
    console.log('Notification action:', notificationId, action);
    // Handle notification actions
  };


  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="events" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Event Log
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
              {notifications.filter(n => !n.read).length > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {notifications.filter(n => !n.read).length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="data-management" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Data Management
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      
      <CardContent className="flex-grow p-0">
        {activeTab === 'events' ? (
          <>
            <div className="flex items-center justify-between px-6 pb-4">
              <div>
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select defaultValue="all" onValueChange={setFilter}>
                  <SelectTrigger className="w-[130px] h-8 text-xs">
                    <Filter className="h-3 w-3 mr-1" />
                    <SelectValue placeholder="Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Events</SelectItem>
                    <SelectItem value="trade">Trade</SelectItem>
                    <SelectItem value="risk">Risk</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={downloadLogs}>
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <ScrollArea className="h-[300px]">
              {filteredEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Activity className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Events</h3>
                  <p className="text-sm text-muted-foreground text-center">
                    {events.length === 0 
                      ? "No events are currently available. Events will appear here when the bot engine is running."
                      : "No events match the current filter. Try changing the filter to see more events."
                    }
                  </p>
                </div>
              ) : (
                <Table>
                  <TableBody>
                    {filteredEvents.map((event, index) => (
                      <TableRow key={`${event.id}-${index}`}>
                        <TableCell className="pl-4 pr-2">
                          <Badge variant={getBadgeVariant(event.type)} className="text-xs">{event.type}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground py-2">{event.message}</TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground pr-4 py-2">
                          {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </ScrollArea>
          </>
        ) : activeTab === 'notifications' ? (
          <div className="px-6 pb-6">
            <NotificationCenter
              notifications={notifications}
              onMarkAsRead={(id) => (notificationService as any).markAsRead(id)} 
              onMarkAllAsRead={() => (notificationService as any).markAllAsRead()}                                                                               
              onDeleteNotification={(id) => (notificationService as any).deleteNotification(id)}                                                                 
              onClearAll={() => (notificationService as any).clearAll()}
              onActionClick={handleNotificationAction}
            />
          </div>
        ) : (
          <div className="px-6 pb-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Data Management & Export</h3>
                  <p className="text-sm text-muted-foreground">
                    Export trading data, generate reports, and manage backups
                  </p>
                </div>
              </div>
              
              <Tabs value={dataManagementTab} onValueChange={(value) => setDataManagementTab(value as any)}>
                <TabsList className="grid w-full grid-cols-3">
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

                <TabsContent value="export" className="mt-4">
                  <DataExportDashboard />
                </TabsContent>

                <TabsContent value="reports" className="mt-4">
                  <ReportGenerator />
                </TabsContent>

                <TabsContent value="backup" className="mt-4">
                  <BackupRestoreSystem />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
