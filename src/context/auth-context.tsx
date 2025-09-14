"use client"

import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';

import { authService } from '@/services/auth-service';

import type { AuthState, User, Session, LoginCredentials, RegisterData, AuditLog } from '@/services/auth-service';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshToken: () => Promise<boolean>;
  hasPermission: (resource: string, action: string) => boolean;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  getCurrentUser: () => User | null;
  getCurrentSession: () => Session | null;
  getAuditLogs: () => AuditLog[];
  getAuditLogsByUser: (userId: string) => AuditLog[];
  getAuditLogsByResource: (resource: string) => AuditLog[];
  exportAuditLogs: (format?: 'json' | 'csv') => string;
  clearAuditLogs: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    session: null,
    isLoading: false,
    error: null
  });

  useEffect(() => {
    // Only initialize on client side
    if (typeof window === 'undefined') return;

    // Initialize auth service and load stored session
    const auth = authService;
    setAuthState(auth.getAuthState());

    const unsubscribe = auth.subscribe((newState) => {
      setAuthState(newState);
    });

    return unsubscribe;
  }, []);

  const login = async (credentials: LoginCredentials) => {
    if (typeof window === 'undefined') return { success: false, error: 'Not available on server' };
    return await authService.login(credentials);
  };

  const register = async (data: RegisterData) => {
    if (typeof window === 'undefined') return { success: false, error: 'Not available on server' };
    return await authService.register(data);
  };

  const logout = () => {
    if (typeof window === 'undefined') return;
    authService.logout();
  };

  const refreshToken = async () => {
    if (typeof window === 'undefined') return false;
    return await authService.refreshToken();
  };

  const hasPermission = (resource: string, action: string) => {
    if (typeof window === 'undefined') return false;
    return authService.hasPermission(resource, action);
  };

  const hasRole = (role: string) => {
    if (typeof window === 'undefined') return false;
    return authService.hasRole(role);
  };

  const hasAnyRole = (roles: string[]) => {
    if (typeof window === 'undefined') return false;
    return authService.hasAnyRole(roles);
  };

  const getCurrentUser = () => {
    if (typeof window === 'undefined') return null;
    return authService.getCurrentUser();
  };

  const getCurrentSession = () => {
    if (typeof window === 'undefined') return null;
    return authService.getCurrentSession();
  };

  const getAuditLogs = () => {
    if (typeof window === 'undefined') return [];
    return authService.getAuditLogs();
  };

  const getAuditLogsByUser = (userId: string) => {
    if (typeof window === 'undefined') return [];
    return authService.getAuditLogsByUser(userId);
  };

  const getAuditLogsByResource = (resource: string) => {
    if (typeof window === 'undefined') return [];
    return authService.getAuditLogsByResource(resource);
  };

  const exportAuditLogs = (format: 'json' | 'csv' = 'json') => {
    if (typeof window === 'undefined') return '';
    return authService.exportAuditLogs(format);
  };

  const clearAuditLogs = () => {
    if (typeof window === 'undefined') return;
    authService.clearAuditLogs();
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    refreshToken,
    hasPermission,
    hasRole,
    hasAnyRole,
    getCurrentUser,
    getCurrentSession,
    getAuditLogs,
    getAuditLogsByUser,
    getAuditLogsByResource,
    exportAuditLogs,
    clearAuditLogs
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
