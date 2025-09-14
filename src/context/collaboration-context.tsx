"use client"

import type { ReactNode} from 'react';
import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';

import { collaborationService } from '@/services/collaboration-service';

import type { CollaborationUser, CollaborationSession, CollaborationComment, CollaborationActivity, CollaborationPresence } from '@/services/collaboration-service';

interface CollaborationState {
  currentUser: CollaborationUser | null;
  currentSession: CollaborationSession | null;
  participants: CollaborationUser[];
  comments: CollaborationComment[];
  activities: CollaborationActivity[];
  presence: CollaborationPresence[];
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
}

type CollaborationAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CURRENT_USER'; payload: CollaborationUser | null }
  | { type: 'SET_CURRENT_SESSION'; payload: CollaborationSession | null }
  | { type: 'SET_PARTICIPANTS'; payload: CollaborationUser[] }
  | { type: 'ADD_PARTICIPANT'; payload: CollaborationUser }
  | { type: 'REMOVE_PARTICIPANT'; payload: string }
  | { type: 'UPDATE_PARTICIPANT_STATUS'; payload: { userId: string; status: string; lastSeen: string } }
  | { type: 'SET_COMMENTS'; payload: CollaborationComment[] }
  | { type: 'ADD_COMMENT'; payload: CollaborationComment }
  | { type: 'UPDATE_COMMENT'; payload: { id: string; updates: Partial<CollaborationComment> } }
  | { type: 'SET_ACTIVITIES'; payload: CollaborationActivity[] }
  | { type: 'ADD_ACTIVITY'; payload: CollaborationActivity }
  | { type: 'SET_PRESENCE'; payload: CollaborationPresence[] }
  | { type: 'UPDATE_PRESENCE'; payload: CollaborationPresence }
  | { type: 'SET_CONNECTION_STATUS'; payload: boolean }
  | { type: 'CLEAR_SESSION' };

const initialState: CollaborationState = {
  currentUser: null,
  currentSession: null,
  participants: [],
  comments: [],
  activities: [],
  presence: [],
  isConnected: false,
  isLoading: false,
  error: null
};

function collaborationReducer(state: CollaborationState, action: CollaborationAction): CollaborationState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    
    case 'SET_CURRENT_SESSION':
      return { ...state, currentSession: action.payload };
    
    case 'SET_PARTICIPANTS':
      return { ...state, participants: action.payload };
    
    case 'ADD_PARTICIPANT':
      return {
        ...state,
        participants: [...state.participants.filter(p => p.id !== action.payload.id), action.payload]
      };
    
    case 'REMOVE_PARTICIPANT':
      return {
        ...state,
        participants: state.participants.filter(p => p.id !== action.payload)
      };
    
    case 'UPDATE_PARTICIPANT_STATUS':
      return {
        ...state,
        participants: state.participants.map(p =>
          p.id === action.payload.userId
            ? { ...p, status: action.payload.status as 'online' | 'offline' | 'away', lastSeen: action.payload.lastSeen }
            : p
        )
      };
    
    case 'SET_COMMENTS':
      return { ...state, comments: action.payload };
    
    case 'ADD_COMMENT':
      return { ...state, comments: [...state.comments, action.payload] };
    
    case 'UPDATE_COMMENT':
      return {
        ...state,
        comments: state.comments.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload.updates } : c
        )
      };
    
    case 'SET_ACTIVITIES':
      return { ...state, activities: action.payload };
    
    case 'ADD_ACTIVITY':
      return { ...state, activities: [action.payload, ...state.activities] };
    
    case 'SET_PRESENCE':
      return { ...state, presence: action.payload };
    
    case 'UPDATE_PRESENCE':
      return {
        ...state,
        presence: [
          ...state.presence.filter(p => p.userId !== action.payload.userId),
          action.payload
        ]
      };
    
    case 'SET_CONNECTION_STATUS':
      return { ...state, isConnected: action.payload };
    
    case 'CLEAR_SESSION':
      return {
        ...state,
        currentSession: null,
        participants: [],
        comments: [],
        activities: [],
        presence: []
      };
    
    default:
      return state;
  }
}

interface CollaborationContextType {
  state: CollaborationState;
  // User management
  initializeUser: (user: CollaborationUser) => Promise<void>;
  updateUserStatus: (status: 'online' | 'away' | 'busy' | 'offline') => Promise<void>;
  
  // Session management
  createSession: (sessionData: Partial<CollaborationSession>) => Promise<CollaborationSession>;
  joinSession: (sessionId: string) => Promise<void>;
  leaveSession: () => Promise<void>;
  
  // Comments
  addComment: (comment: Omit<CollaborationComment, 'id' | 'timestamp'>) => Promise<CollaborationComment>;
  updateComment: (commentId: string, updates: Partial<CollaborationComment>) => Promise<void>;
  
  // Activities
  logActivity: (activity: Omit<CollaborationActivity, 'id' | 'timestamp' | 'userId' | 'userName'>) => Promise<void>;
  
  // Permissions
  updatePermissions: (userId: string, permissions: string[]) => Promise<void>;
  
  // Utilities
  hasPermission: (permission: string) => boolean;
  canEdit: () => boolean;
  canView: () => boolean;
  canComment: () => boolean;
  canControl: () => boolean;
  
  // Connection
  isConnected: () => boolean;
  disconnect: () => void;
}

const CollaborationContext = createContext<CollaborationContextType | null>(null);

export const CollaborationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(collaborationReducer, initialState);
  
  // Use refs to store current state to avoid dependency issues
  const currentUserRef = useRef<CollaborationUser | null>(null);
  const currentSessionRef = useRef<CollaborationSession | null>(null);
  currentUserRef.current = state.currentUser;
  currentSessionRef.current = state.currentSession;

  // Initialize collaboration service
  useEffect(() => {
    // Only initialize on client side
    if (typeof window === 'undefined') return;

    const checkConnection = () => {
      const isConnected = collaborationService.isConnected();
      // Only dispatch if the connection status has actually changed
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: isConnected });
    };

    // Initial check
    checkConnection();
    
    // Set up interval for periodic checks
    const interval = setInterval(checkConnection, 5000);

    return () => clearInterval(interval);
  }, []); // Empty dependency array - only run once on mount

  // Subscribe to collaboration events
  useEffect(() => {
    // Only subscribe on client side
    if (typeof window === 'undefined') return;

    const unsubscribeUserJoined = collaborationService.subscribe('user_joined', (data) => {
      dispatch({ type: 'ADD_PARTICIPANT', payload: data.user });
    });

    const unsubscribeUserLeft = collaborationService.subscribe('user_left', (data) => {
      dispatch({ type: 'REMOVE_PARTICIPANT', payload: data.userId });
    });

    const unsubscribeUserStatusChanged = collaborationService.subscribe('user_status_changed', (data) => {
      dispatch({ type: 'UPDATE_PARTICIPANT_STATUS', payload: data });
    });

    const unsubscribeCommentAdded = collaborationService.subscribe('comment_added', (data) => {
      dispatch({ type: 'ADD_COMMENT', payload: data.comment });
    });

    const unsubscribeCommentUpdated = collaborationService.subscribe('comment_updated', (data) => {
      dispatch({ type: 'UPDATE_COMMENT', payload: { id: data.commentId, updates: data.updates } });
    });

    const unsubscribeActivityLogged = collaborationService.subscribe('activity_logged', (data) => {
      dispatch({ type: 'ADD_ACTIVITY', payload: data.activity });
    });

    const unsubscribeSessionUpdated = collaborationService.subscribe('session_updated', (data) => {
      dispatch({ type: 'SET_CURRENT_SESSION', payload: data.session });
    });

    return () => {
      unsubscribeUserJoined();
      unsubscribeUserLeft();
      unsubscribeUserStatusChanged();
      unsubscribeCommentAdded();
      unsubscribeCommentUpdated();
      unsubscribeActivityLogged();
      unsubscribeSessionUpdated();
    };
  }, []);

  // User management
  const initializeUser = useCallback(async (user: CollaborationUser) => {
    if (typeof window === 'undefined') return;
    
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      await collaborationService.initializeUser(user);
      dispatch({ type: 'SET_CURRENT_USER', payload: user });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to initialize user' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const updateUserStatus = useCallback(async (status: 'online' | 'away' | 'busy' | 'offline') => {
    if (typeof window === 'undefined') return;
    
    try {
      await collaborationService.updateUserStatus(status);
      // Use ref to get current user without dependency issues
      const currentUser = currentUserRef.current;
      if (currentUser) {
        dispatch({ type: 'SET_CURRENT_USER', payload: { ...currentUser, status } });
      }
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  }, []); // Empty dependency array - no dependencies needed

  // Session management
  const createSession = useCallback(async (sessionData: Partial<CollaborationSession>) => {
    if (typeof window === 'undefined') {
      throw new Error('Not available on server');
    }
    
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const session = await collaborationService.createSession(sessionData);
      dispatch({ type: 'SET_CURRENT_SESSION', payload: session });
      dispatch({ type: 'SET_PARTICIPANTS', payload: session.participants });
      
      return session;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create session' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const joinSession = useCallback(async (sessionId: string) => {
    if (typeof window === 'undefined') {
      throw new Error('Not available on server');
    }
    
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      await collaborationService.joinSession(sessionId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to join session' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const leaveSession = useCallback(async () => {
    if (typeof window === 'undefined') return;
    
    try {
      await collaborationService.leaveSession();
      dispatch({ type: 'CLEAR_SESSION' });
    } catch (error) {
      console.error('Failed to leave session:', error);
    }
  }, []);

  // Comments
  const addComment = useCallback(async (comment: Omit<CollaborationComment, 'id' | 'timestamp'>) => {
    if (typeof window === 'undefined') {
      throw new Error('Not available on server');
    }
    
    try {
      return await collaborationService.addComment(comment);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to add comment' });
      throw error;
    }
  }, []);

  const updateComment = useCallback(async (commentId: string, updates: Partial<CollaborationComment>) => {
    if (typeof window === 'undefined') return;
    
    try {
      await collaborationService.updateComment(commentId, updates);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update comment' });
      throw error;
    }
  }, []);

  // Activities
  const logActivity = useCallback(async (activity: Omit<CollaborationActivity, 'id' | 'timestamp' | 'userId' | 'userName'>) => {
    if (typeof window === 'undefined') return;
    
    try {
      await collaborationService.logActivity(activity);
    } catch (error) {
      console.error('Failed to log activity:', error);
    }
  }, []);

  // Permissions
  const updatePermissions = useCallback(async (userId: string, permissions: string[]) => {
    if (typeof window === 'undefined') {
      throw new Error('Not available on server');
    }
    
    try {
      await collaborationService.updatePermissions(userId, permissions);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update permissions' });
      throw error;
    }
  }, []);

  // Permission utilities
  const hasPermission = useCallback((permission: string): boolean => {
    const currentUser = currentUserRef.current;
    const currentSession = currentSessionRef.current;
    
    if (!currentUser || !currentSession) return false;
    
    const userPermissions = currentSession.permissions[permission as keyof typeof currentSession.permissions] || [];
    return userPermissions.includes(currentUser.id);
  }, []); // Empty dependency array - use refs instead

  const canEdit = useCallback(() => hasPermission('canEdit'), [hasPermission]);
  const canView = useCallback(() => hasPermission('canView'), [hasPermission]);
  const canComment = useCallback(() => hasPermission('canComment'), [hasPermission]);
  const canControl = useCallback(() => hasPermission('canControl'), [hasPermission]);

  // Connection utilities
  const isConnected = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return collaborationService.isConnected();
  }, []);
  
  const disconnect = useCallback(() => {
    if (typeof window === 'undefined') return;
    collaborationService.disconnect();
  }, []);

  const contextValue: CollaborationContextType = {
    state,
    initializeUser,
    updateUserStatus,
    createSession,
    joinSession,
    leaveSession,
    addComment,
    updateComment,
    logActivity,
    updatePermissions,
    hasPermission,
    canEdit,
    canView,
    canComment,
    canControl,
    isConnected,
    disconnect
  };

  return (
    <CollaborationContext.Provider value={contextValue}>
      {children}
    </CollaborationContext.Provider>
  );
};

export const useCollaboration = () => {
  const context = useContext(CollaborationContext);
  if (!context) {
    throw new Error('useCollaboration must be used within a CollaborationProvider');
  }
  return context;
};

