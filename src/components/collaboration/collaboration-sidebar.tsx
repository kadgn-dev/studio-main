"use client"

import React, { useState } from 'react';

import { 
  Users, 
  MessageSquare, 
  Activity, 
  Send,
  Crown,
  Shield,
  Eye,
  Edit,
  Mic,
  Video,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useCollaboration } from '@/context/collaboration-context';

interface CollaborationSidebarProps {
  className?: string;
}

export const CollaborationSidebar: React.FC<CollaborationSidebarProps> = ({ className }) => {
  const { state, addComment, updateUserStatus, logActivity } = useCollaboration();
  const [activeTab, setActiveTab] = useState<'participants' | 'comments' | 'activity'>('participants');
  const [newComment, setNewComment] = useState('');

  const { currentSession, participants, comments, activities, currentUser } = state;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'away': return 'Away';
      case 'busy': return 'Busy';
      case 'offline': return 'Offline';
      default: return 'Unknown';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="h-3 w-3" />;
      case 'moderator': return <Shield className="h-3 w-3" />;
      case 'viewer': return <Eye className="h-3 w-3" />;
      default: return <Edit className="h-3 w-3" />;
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !currentSession || !currentUser) return;

    try {
      await addComment({
        sessionId: currentSession.id,
        authorId: currentUser.id,
        authorName: currentUser.username,
        content: newComment.trim(),
        type: 'comment',
        priority: 'medium',
        status: 'active',
        replies: [],
        mentions: []
      });

      setNewComment('');
      
      // Log activity
      await logActivity({
        sessionId: currentSession.id,
        action: 'commented',
        details: { comment: newComment.trim() },
        type: 'comment'
      });
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const handleStatusChange = async (status: 'online' | 'away' | 'busy' | 'offline') => {
    try {
      await updateUserStatus(status);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const renderParticipants = () => (
    <div className="space-y-3">
      {participants.map((participant) => (
        <div key={participant.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
          <div className="relative">
            <Avatar className="h-8 w-8">
              <AvatarImage src={participant.avatar} />
              <AvatarFallback>
                {participant.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(participant.status)}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium truncate">{participant.username}</p>
              {getRoleIcon(participant.role)}
            </div>
            <p className="text-xs text-muted-foreground">
              {getStatusText(participant.status)}
            </p>
          </div>
          {participant.currentActivity && (
            <Badge variant="outline" className="text-xs">
              {participant.currentActivity}
            </Badge>
          )}
        </div>
      ))}
    </div>
  );

  const renderComments = () => (
    <div className="space-y-4">
      <ScrollArea className="h-64">
        <div className="space-y-3">
          {comments.map((comment) => (
            <div key={comment.id} className="p-3 border rounded-lg">
              <div className="flex items-start gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {comment.authorName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium">{comment.authorName}</p>
                    <Badge variant="outline" className="text-xs">
                      {comment.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(comment.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{comment.content}</p>
                  {comment.replies.length > 0 && (
                    <div className="mt-2 ml-4 space-y-2">
                      {comment.replies.map((reply) => (
                        <div key={reply.id} className="p-2 bg-muted/50 rounded">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-xs font-medium">{reply.authorName}</p>
                            <span className="text-xs text-muted-foreground">
                              {new Date(reply.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{reply.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <div className="space-y-2">
        <Textarea
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="min-h-[60px]"
        />
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange('away')}
            >
              <Mic className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange('busy')}
            >
              <Video className="h-4 w-4" />
            </Button>
          </div>
          <Button
            size="sm"
            onClick={handleAddComment}
            disabled={!newComment.trim()}
          >
            <Send className="h-4 w-4 mr-2" />
            Send
          </Button>
        </div>
      </div>
    </div>
  );

  const renderActivity = () => (
    <ScrollArea className="h-80">
      <div className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="p-3 border rounded-lg">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 rounded-full bg-primary mt-2" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium">{activity.userName}</p>
                  <Badge variant="outline" className="text-xs">
                    {activity.type}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {activity.action}
                </p>
                {activity.details && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {JSON.stringify(activity.details)}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );

  if (!currentSession) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Collaboration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            No active collaboration session
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          {currentSession.name}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {participants.length} participants
          </Badge>
          <Badge variant="outline" className="text-xs">
            {state.isConnected ? 'Connected' : 'Disconnected'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="participants" className="text-xs">
              <Users className="h-4 w-4 mr-1" />
              People
            </TabsTrigger>
            <TabsTrigger value="comments" className="text-xs">
              <MessageSquare className="h-4 w-4 mr-1" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="activity" className="text-xs">
              <Activity className="h-4 w-4 mr-1" />
              Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="participants" className="mt-4">
            {renderParticipants()}
          </TabsContent>

          <TabsContent value="comments" className="mt-4">
            {renderComments()}
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
            {renderActivity()}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

