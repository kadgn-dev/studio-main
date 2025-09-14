"use client"

import { APIService } from '@/lib/api';
import { API_CONFIG } from '@/lib/api-config';

import { notificationService } from './notification-service';

export interface CollaborationUser {
  id: string;
  username: string;
  email: string;
  role: string;
  avatar?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen: string;
  currentActivity?: string;
  permissions: string[];
}

export interface CollaborationSession {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  participants: CollaborationUser[];
  permissions: {
    canEdit: string[];
    canView: string[];
    canComment: string[];
    canControl: string[];
  };
  settings: {
    isPublic: boolean;
    allowGuestAccess: boolean;
    maxParticipants: number;
    autoSave: boolean;
    versionControl: boolean;
  };
  activeFeatures: string[];
}

export interface CollaborationComment {
  id: string;
  sessionId: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: string;
  type: 'comment' | 'suggestion' | 'question' | 'alert';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'resolved' | 'archived';
  replies: CollaborationComment[];
  mentions: string[];
  attachments?: {
    type: string;
    url: string;
    name: string;
  }[];
}

export interface CollaborationActivity {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  action: string;
  details: Record<string, unknown>;
  timestamp: string;
  type: 'trade' | 'strategy' | 'settings' | 'comment' | 'system';
}

export interface CollaborationPresence {
  userId: string;
  userName: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  currentView: string;
  lastActivity: string;
  cursor?: {
    x: number;
    y: number;
    element?: string;
  };
}

export interface CollaborationEvent {
  type: 'user_joined' | 'user_left' | 'user_status_changed' | 'comment_added' | 'comment_updated' | 'activity_logged' | 'permission_changed' | 'session_updated';
  data: Record<string, unknown>;
  timestamp: string;
  userId: string;
}

class CollaborationService {
  private static instance: CollaborationService;
  private ws: WebSocket | null = null;
  private currentSession: CollaborationSession | null = null;
  private currentUser: CollaborationUser | null = null;
  private subscribers: Map<string, ((data: CollaborationEvent | CollaborationSession | CollaborationUser) => void)[]> = new Map();
  private presenceInterval: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  private constructor() {
    this.initializeService();
  }

  public static getInstance(): CollaborationService {
    if (!CollaborationService.instance) {
      CollaborationService.instance = new CollaborationService();
    }
    return CollaborationService.instance;
  }

  private initializeService() {
    // Initialize collaboration service
    this.setupEventListeners();
    this.startPresenceTracking();
  }

  private setupEventListeners() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.updateUserStatus('away');
        } else {
          this.updateUserStatus('active');
        }
      });
    }
  }

  private startPresenceTracking() {
    this.presenceInterval = setInterval(() => {
      if (this.currentUser && this.currentSession) {
        this.updatePresence();
      }
    }, 30000); // Update every 30 seconds
  }

  private stopPresenceTracking() {
    if (this.presenceInterval) {
      clearInterval(this.presenceInterval);
      this.presenceInterval = null;
    }
  }

  private connectWebSocket() {
    if (typeof window === 'undefined') {
      console.warn('WebSocket connection attempted on server side');
      return;
    }
    
    const wsUrl = API_CONFIG.COLLABORATION_WS_URL;
    
    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('Collaboration WebSocket connected');
        this.reconnectAttempts = 0;
        this.authenticate();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleWebSocketMessage(data);
        } catch (error) {
          console.error('Failed to parse collaboration WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('Collaboration WebSocket disconnected');
        this.handleReconnection();
      };

      this.ws.onerror = (error) => {
        console.error('Collaboration WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to connect collaboration WebSocket:', error);
      this.handleReconnection();
    }
  }

  private handleReconnection() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      const delay = Math.min(10000, 1000 * Math.pow(2, this.reconnectAttempts));
      setTimeout(() => {
        this.reconnectAttempts++;
        this.connectWebSocket();
      }, delay);
    }
  }

  private authenticate() {
    if (this.ws && this.currentUser) {
      this.ws.send(JSON.stringify({
        type: 'authenticate',
        data: {
          userId: this.currentUser.id,
          username: this.currentUser.username,
          role: this.currentUser.role
        }
      }));
    }
  }

  private handleWebSocketMessage(data: Record<string, unknown>) {
    const { type, payload } = data;

    switch (type) {
      case 'user_joined':
        this.notifySubscribers('user_joined', payload);
        this.showNotification(`${payload.userName} joined the session`, 'info');
        break;

      case 'user_left':
        this.notifySubscribers('user_left', payload);
        this.showNotification(`${payload.userName} left the session`, 'info');
        break;

      case 'user_status_changed':
        this.notifySubscribers('user_status_changed', payload);
        break;

      case 'comment_added':
        this.notifySubscribers('comment_added', payload);
        this.showNotification(`New comment from ${payload.authorName}`, 'info');
        break;

      case 'comment_updated':
        this.notifySubscribers('comment_updated', payload);
        break;

      case 'activity_logged':
        this.notifySubscribers('activity_logged', payload);
        break;

      case 'permission_changed':
        this.notifySubscribers('permission_changed', payload);
        this.showNotification('Your permissions have been updated', 'warning');
        break;

      case 'session_updated':
        this.notifySubscribers('session_updated', payload);
        break;

      default:
        console.log('Unknown collaboration message type:', type);
    }
  }

  private notifySubscribers(event: string, data: CollaborationEvent | CollaborationSession | CollaborationUser) {
    const subscribers = this.subscribers.get(event) || [];
    subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in collaboration subscriber:', error);
      }
    });
  }

  private showNotification(message: string, type: 'info' | 'warning' | 'error' | 'success') {
    notificationService.addNotification({
      // id: `collab-${Date.now()}`, // id is auto-generated
      type: type === 'error' ? 'error' : type === 'warning' ? 'warning' : 'info',
      title: 'Collaboration',
      message,
      timestamp: new Date().toISOString(),
      read: false,
      priority: 'medium',
      category: 'system'
    });
  }

  // Public API methods
  public async initializeUser(user: CollaborationUser): Promise<void> {
    this.currentUser = user;
    this.connectWebSocket();
  }

  public async createSession(sessionData: Partial<CollaborationSession>): Promise<CollaborationSession> {
    if (!this.currentUser) {
      throw new Error('User not initialized');
    }

    try {
      // Create session via bot engine - dashboard is display only
      const session = await APIService.post<CollaborationSession>('collaboration/sessions', {
        ...sessionData,
        createdBy: this.currentUser.id,
        participants: [this.currentUser],
        permissions: {
          canEdit: [this.currentUser.id],
          canView: [this.currentUser.id],
          canComment: [this.currentUser.id],
          canControl: [this.currentUser.id]
        },
        settings: {
          isPublic: false,
          allowGuestAccess: false,
          maxParticipants: 10,
          autoSave: true,
          versionControl: true,
          ...sessionData.settings
        },
        activeFeatures: ['trading', 'analytics', 'comments']
      });

      this.currentSession = session;
      this.joinSession(session.id);
      
      return session;
    } catch (error) {
      console.warn('Failed to create session via bot engine:', error);
      // Fallback to local session creation if bot engine is unavailable
      const session: CollaborationSession = {
        id: `session-${Date.now()}`,
        name: sessionData.name || 'New Collaboration Session',
        description: sessionData.description,
        createdBy: this.currentUser.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        participants: [this.currentUser],
        permissions: {
          canEdit: [this.currentUser.id],
          canView: [this.currentUser.id],
          canComment: [this.currentUser.id],
          canControl: [this.currentUser.id]
        },
        settings: {
          isPublic: false,
          allowGuestAccess: false,
          maxParticipants: 10,
          autoSave: true,
          versionControl: true,
          ...sessionData.settings
        },
        activeFeatures: ['trading', 'analytics', 'comments'],
        ...sessionData
      };

      this.currentSession = session;
      this.joinSession(session.id);
      
      return session;
    }
  }

  public async joinSession(sessionId: string): Promise<void> {
    if (!this.currentUser || !this.ws) {
      throw new Error('User not initialized or WebSocket not connected');
    }

    this.ws.send(JSON.stringify({
      type: 'join_session',
      data: {
        sessionId,
        userId: this.currentUser.id,
        userName: this.currentUser.username
      }
    }));
  }

  public async leaveSession(): Promise<void> {
    if (this.currentSession && this.ws) {
      this.ws.send(JSON.stringify({
        type: 'leave_session',
        data: {
          sessionId: this.currentSession.id,
          userId: this.currentUser?.id
        }
      }));
    }

    this.currentSession = null;
    this.stopPresenceTracking();
  }

  public async addComment(comment: Omit<CollaborationComment, 'id' | 'timestamp'>): Promise<CollaborationComment> {
    if (!this.currentSession || !this.currentUser || !this.ws) {
      throw new Error('Not in a collaboration session');
    }

    const newComment: CollaborationComment = {
      ...comment,
      id: `comment-${Date.now()}`,
      timestamp: new Date().toISOString()
    };

    this.ws.send(JSON.stringify({
      type: 'add_comment',
      data: newComment
    }));

    return newComment;
  }

  public async updateComment(commentId: string, updates: Partial<CollaborationComment>): Promise<void> {
    if (!this.currentSession || !this.ws) {
      throw new Error('Not in a collaboration session');
    }

    this.ws.send(JSON.stringify({
      type: 'update_comment',
      data: {
        commentId,
        updates
      }
    }));
  }

  public async logActivity(activity: Omit<CollaborationActivity, 'id' | 'timestamp' | 'userId' | 'userName'>): Promise<void> {
    if (!this.currentSession || !this.currentUser || !this.ws) {
      return; // Don't throw error for activity logging
    }

    const newActivity: CollaborationActivity = {
      ...activity,
      id: `activity-${Date.now()}`,
      userId: this.currentUser.id,
      userName: this.currentUser.username,
      timestamp: new Date().toISOString()
    };

    this.ws.send(JSON.stringify({
      type: 'log_activity',
      data: newActivity
    }));
  }

  public async updateUserStatus(status: 'online' | 'away' | 'busy' | 'offline'): Promise<void> {
    if (!this.currentUser || !this.ws) {
      return;
    }

    this.currentUser.status = status;
    this.currentUser.lastSeen = new Date().toISOString();

    this.ws.send(JSON.stringify({
      type: 'update_status',
      data: {
        userId: this.currentUser.id,
        status,
        lastSeen: this.currentUser.lastSeen
      }
    }));
  }

  public async updatePresence(): Promise<void> {
    if (!this.currentUser || !this.ws) {
      return;
    }

    this.ws.send(JSON.stringify({
      type: 'update_presence',
      data: {
        userId: this.currentUser.id,
        status: this.currentUser.status,
        currentView: typeof window !== 'undefined' ? window.location.pathname : '/',
        lastActivity: new Date().toISOString()
      }
    }));
  }

  public async updatePermissions(userId: string, permissions: string[]): Promise<void> {
    if (!this.currentSession || !this.ws) {
      throw new Error('Not in a collaboration session');
    }

    this.ws.send(JSON.stringify({
      type: 'update_permissions',
      data: {
        sessionId: this.currentSession.id,
        userId,
        permissions
      }
    }));
  }

  public subscribe(event: string, callback: (data: CollaborationEvent | CollaborationSession | CollaborationUser) => void): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, []);
    }
    this.subscribers.get(event)!.push(callback);

    return () => {
      const subscribers = this.subscribers.get(event) || [];
      const index = subscribers.indexOf(callback);
      if (index > -1) {
        subscribers.splice(index, 1);
      }
    };
  }

  public getCurrentSession(): CollaborationSession | null {
    return this.currentSession;
  }

  public getCurrentUser(): CollaborationUser | null {
    return this.currentUser;
  }

  public isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.stopPresenceTracking();
    this.currentSession = null;
    this.currentUser = null;
  }
}

export const collaborationService = CollaborationService.getInstance();

