"use client"

import React, { useState } from 'react';

import { 
  Users, 
  Plus, 
  Settings, 
  Copy, 
  Share2, 
  Lock, 
  Unlock,
  Crown,
  Shield,
  Eye,
  Edit
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useCollaboration } from '@/context/collaboration-context';

interface CollaborationSessionManagerProps {
  className?: string;
}

export const CollaborationSessionManager: React.FC<CollaborationSessionManagerProps> = ({ className }) => {
  const { state, createSession, joinSession, leaveSession } = useCollaboration();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [joinSessionId, setJoinSessionId] = useState('');
  const [newSession, setNewSession] = useState({
    name: '',
    description: '',
    isPublic: false,
    allowGuestAccess: false,
    maxParticipants: 10
  });

  const { currentSession, participants, isConnected } = state;

  const handleCreateSession = async () => {
    if (!newSession.name.trim()) return;

    try {
      await createSession({
        name: newSession.name,
        description: newSession.description,
        settings: {
          isPublic: newSession.isPublic,
          allowGuestAccess: newSession.allowGuestAccess,
          maxParticipants: newSession.maxParticipants,
          autoSave: true,
          versionControl: true
        }
      });

      setNewSession({
        name: '',
        description: '',
        isPublic: false,
        allowGuestAccess: false,
        maxParticipants: 10
      });
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const handleJoinSession = async () => {
    if (!joinSessionId.trim()) return;

    try {
      await joinSession(joinSessionId.trim());
      setJoinSessionId('');
      setIsJoinDialogOpen(false);
    } catch (error) {
      console.error('Failed to join session:', error);
    }
  };

  const handleLeaveSession = async () => {
    try {
      await leaveSession();
    } catch (error) {
      console.error('Failed to leave session:', error);
    }
  };

  const copySessionLink = () => {
    if (currentSession) {
      const link = `${window.location.origin}/collaborate/${currentSession.id}`;
      navigator.clipboard.writeText(link);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'moderator': return <Shield className="h-4 w-4 text-blue-500" />;
      case 'viewer': return <Eye className="h-4 w-4 text-gray-500" />;
      default: return <Edit className="h-4 w-4 text-green-500" />;
    }
  };

  if (currentSession) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Active Session
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium">{currentSession.name}</h3>
            {currentSession.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {currentSession.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline">
              {participants.length}/{currentSession.settings.maxParticipants} participants
            </Badge>
            <Badge variant={isConnected ? 'default' : 'destructive'}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </Badge>
            {currentSession.settings.isPublic ? (
              <Badge variant="outline">
                <Unlock className="h-3 w-3 mr-1" />
                Public
              </Badge>
            ) : (
              <Badge variant="outline">
                <Lock className="h-3 w-3 mr-1" />
                Private
              </Badge>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Participants</Label>
            <div className="space-y-2">
              {participants.map((participant) => (
                <div key={participant.id} className="flex items-center gap-2 p-2 rounded border">
                  <div className="flex items-center gap-2 flex-1">
                    {getRoleIcon(participant.role)}
                    <span className="text-sm font-medium">{participant.username}</span>
                    {participant.id === currentSession.createdBy && (
                      <Badge variant="outline" className="text-xs">Creator</Badge>
                    )}
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {participant.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={copySessionLink}>
              <Copy className="h-4 w-4 mr-2" />
              Copy Link
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="destructive" size="sm" onClick={handleLeaveSession}>
              Leave Session
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Collaboration Sessions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Create or join a collaboration session to work with others in real-time.
        </p>

        <div className="flex gap-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1">
                <Plus className="h-4 w-4 mr-2" />
                Create Session
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Collaboration Session</DialogTitle>
                <DialogDescription>
                  Set up a new session for real-time collaboration.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="session-name">Session Name</Label>
                  <Input
                    id="session-name"
                    value={newSession.name}
                    onChange={(e) => setNewSession({ ...newSession, name: e.target.value })}
                    placeholder="Enter session name"
                  />
                </div>
                <div>
                  <Label htmlFor="session-description">Description (Optional)</Label>
                  <Textarea
                    id="session-description"
                    value={newSession.description}
                    onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                    placeholder="Enter session description"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="max-participants">Max Participants</Label>
                  <Input
                    id="max-participants"
                    type="number"
                    min="2"
                    max="50"
                    value={newSession.maxParticipants}
                    onChange={(e) => setNewSession({ ...newSession, maxParticipants: parseInt(e.target.value) || 10 })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="public-session"
                    checked={newSession.isPublic}
                    onCheckedChange={(checked) => setNewSession({ ...newSession, isPublic: checked })}
                  />
                  <Label htmlFor="public-session">Public Session</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="guest-access"
                    checked={newSession.allowGuestAccess}
                    onCheckedChange={(checked) => setNewSession({ ...newSession, allowGuestAccess: checked })}
                  />
                  <Label htmlFor="guest-access">Allow Guest Access</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateSession} disabled={!newSession.name.trim()}>
                  Create Session
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1">
                <Users className="h-4 w-4 mr-2" />
                Join Session
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Join Collaboration Session</DialogTitle>
                <DialogDescription>
                  Enter a session ID to join an existing collaboration session.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="session-id">Session ID</Label>
                  <Input
                    id="session-id"
                    value={joinSessionId}
                    onChange={(e) => setJoinSessionId(e.target.value)}
                    placeholder="Enter session ID"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsJoinDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleJoinSession} disabled={!joinSessionId.trim()}>
                  Join Session
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="text-center">
          <Badge variant={isConnected ? 'default' : 'destructive'}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};