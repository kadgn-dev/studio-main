"use client"

import React, { useState } from 'react';

import { Users, MessageSquare, Settings } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { CollaborationSessionManager } from './collaboration-session-manager';
import { CollaborationSidebar } from './collaboration-sidebar';

interface CollaborationWidgetProps {
  className?: string;
}

export const CollaborationWidget: React.FC<CollaborationWidgetProps> = ({ className }) => {
  const [activeTab, setActiveTab] = useState<'session' | 'chat'>('session');

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Real-Time Collaboration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="session">
              <Settings className="h-4 w-4 mr-2" />
              Session
            </TabsTrigger>
            <TabsTrigger value="chat">
              <MessageSquare className="h-4 w-4 mr-2" />
              Chat
            </TabsTrigger>
          </TabsList>

          <TabsContent value="session" className="mt-4">
            <CollaborationSessionManager />
          </TabsContent>

          <TabsContent value="chat" className="mt-4">
            <CollaborationSidebar />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
