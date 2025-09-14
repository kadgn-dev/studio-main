"use client"

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'trader' | 'viewer' | 'analyst';
  permissions: Permission[];
  lastLogin: string;
  isActive: boolean;
  createdAt: string;
  profile?: UserProfile;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  avatar?: string;
  timezone: string;
  language: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  autoRefresh: boolean;
  defaultView: string;
  dashboardLayout: string;
}

export interface Permission {
  resource: string;
  actions: string[];
}

export interface Session {
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: User;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  username: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  role?: 'trader' | 'viewer' | 'analyst';
}

export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: string;
  resource: string;
  details: Record<string, unknown>;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  success: boolean;
}

export class AuthService {
  private static instance: AuthService;
  private authState: AuthState = {
    isAuthenticated: false,
    user: null,
    session: null,
    isLoading: false,
    error: null
  };
  private listeners: ((state: AuthState) => void)[] = [];
  private auditLogs: AuditLog[] = [];

  // Default permissions for each role
  private rolePermissions: Record<string, Permission[]> = {
    admin: [
      { resource: 'dashboard', actions: ['read', 'write', 'delete'] },
      { resource: 'trading', actions: ['read', 'write', 'delete'] },
      { resource: 'analytics', actions: ['read', 'write', 'delete'] },
      { resource: 'settings', actions: ['read', 'write', 'delete'] },
      { resource: 'users', actions: ['read', 'write', 'delete'] },
      { resource: 'system', actions: ['read', 'write', 'delete'] },
      { resource: 'audit', actions: ['read', 'write', 'delete'] }
    ],
    trader: [
      { resource: 'dashboard', actions: ['read', 'write'] },
      { resource: 'trading', actions: ['read', 'write'] },
      { resource: 'analytics', actions: ['read'] },
      { resource: 'settings', actions: ['read', 'write'] },
      { resource: 'system', actions: ['read'] }
    ],
    analyst: [
      { resource: 'dashboard', actions: ['read'] },
      { resource: 'analytics', actions: ['read', 'write'] },
      { resource: 'settings', actions: ['read'] },
      { resource: 'system', actions: ['read'] }
    ],
    viewer: [
      { resource: 'dashboard', actions: ['read'] },
      { resource: 'analytics', actions: ['read'] },
      { resource: 'system', actions: ['read'] }
    ]
  };

  private constructor() {
    this.loadStoredSession();
    this.loadAuditLogs();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private loadStoredSession(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem('auth-session');
        if (stored) {
          const session: Session = JSON.parse(stored);
          
          // Check if session is still valid
          if (new Date(session.expiresAt) > new Date()) {
            this.authState = {
              isAuthenticated: true,
              user: session.user,
              session,
              isLoading: false,
              error: null
            };
            this.notifyListeners();
          } else {
            this.logout();
          }
        }
      }
    } catch (error) {
      console.error('Failed to load stored session:', error);
      this.logout();
    }
  }

  private saveSession(session: Session): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('auth-session', JSON.stringify(session));
      }
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }

  private clearSession(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('auth-session');
      }
    } catch (error) {
      console.error('Failed to clear session:', error);
    }
  }

  private loadAuditLogs(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem('audit-logs');
        if (stored) {
          this.auditLogs = JSON.parse(stored);
        }
      }
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    }
  }

  private saveAuditLogs(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // Keep only last 1000 audit logs
        const logsToSave = this.auditLogs.slice(-1000);
        localStorage.setItem('audit-logs', JSON.stringify(logsToSave));
      }
    } catch (error) {
      console.error('Failed to save audit logs:', error);
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener({ ...this.authState }));
  }

  private logAuditEvent(action: string, resource: string, details: Record<string, unknown>, success: boolean): void {
    const auditLog: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: this.authState.user?.id || 'anonymous',
      username: this.authState.user?.username || 'anonymous',
      action,
      resource,
      details,
      ipAddress: this.getClientIP(),
      userAgent: typeof window !== 'undefined' && window.navigator ? navigator.userAgent : 'server',
      timestamp: new Date().toISOString(),
      success
    };

    this.auditLogs.push(auditLog);
    this.saveAuditLogs();
  }

  private getClientIP(): string {
    // In a real application, this would be provided by the server
    return '127.0.0.1';
  }

  private generateToken(): string {
    return `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateRefreshToken(): string {
    return `refresh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.push(listener);
    listener({ ...this.authState }); // Initial call
    
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  public async login(credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> {
    this.authState.isLoading = true;
    this.authState.error = null;
    this.notifyListeners();

    try {
      // Validate credentials
      if (!credentials.username || !credentials.password) {
        throw new Error('Username and password are required');
      }

      // Simulate API call with better error handling
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Enhanced mock authentication with multiple users
      const mockUsers = this.getMockUsers();
      const user = mockUsers.find(u => 
        u.username === credentials.username && 
        this.verifyPassword(credentials.password, u.password)
      );

      if (!user) {
        throw new Error('Invalid username or password');
      }

      if (!user.isActive) {
        throw new Error('Account is deactivated. Please contact support.');
      }

      const session: Session = {
        token: this.generateToken(),
        refreshToken: this.generateRefreshToken(),
        expiresAt: new Date(Date.now() + (credentials.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000)).toISOString(),
        user,
        ipAddress: this.getClientIP(),
        userAgent: typeof window !== 'undefined' && window.navigator ? navigator.userAgent : 'server',
        createdAt: new Date().toISOString()
      };

      this.authState = {
        isAuthenticated: true,
        user,
        session,
        isLoading: false,
        error: null
      };

      this.saveSession(session);
      this.logAuditEvent('login', 'auth', { username: credentials.username }, true);
      this.notifyListeners();

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      this.authState.error = errorMessage;
      this.authState.isLoading = false;
      this.logAuditEvent('login', 'auth', { username: credentials.username }, false);
      this.notifyListeners();
      return { success: false, error: errorMessage };
    }
  }

  public async register(data: RegisterData): Promise<{ success: boolean; error?: string }> {
    this.authState.isLoading = true;
    this.authState.error = null;
    this.notifyListeners();

    try {
      // Validate registration data
      const validationError = this.validateRegistrationData(data);
      if (validationError) {
        throw new Error(validationError);
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check if user already exists
      const mockUsers = this.getMockUsers();
      if (mockUsers.some(u => u.username === data.username || u.email === data.email)) {
        throw new Error('Username or email already exists');
      }

      const user: User = {
        id: `user-${Date.now()}`,
        username: data.username,
        email: data.email,
        role: data.role || 'viewer',
        permissions: this.rolePermissions[data.role || 'viewer'],
        lastLogin: new Date().toISOString(),
        isActive: true,
        createdAt: new Date().toISOString(),
        profile: {
          firstName: data.firstName,
          lastName: data.lastName,
          timezone: 'UTC',
          language: 'en',
          preferences: {
            theme: 'system',
            notifications: true,
            autoRefresh: true,
            defaultView: 'overview',
            dashboardLayout: 'default'
          }
        }
      };

      const session: Session = {
        token: this.generateToken(),
        refreshToken: this.generateRefreshToken(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        user,
        ipAddress: this.getClientIP(),
                  userAgent: typeof window !== 'undefined' && window.navigator ? navigator.userAgent : 'server',
        createdAt: new Date().toISOString()
      };

      this.authState = {
        isAuthenticated: true,
        user,
        session,
        isLoading: false,
        error: null
      };

      this.saveSession(session);
      this.logAuditEvent('register', 'auth', { username: data.username, email: data.email }, true);
      this.notifyListeners();

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      this.authState.error = errorMessage;
      this.authState.isLoading = false;
      this.logAuditEvent('register', 'auth', { username: data.username, email: data.email }, false);
      this.notifyListeners();
      return { success: false, error: errorMessage };
    }
  }

  public logout(): void {
    if (this.authState.user) {
      this.logAuditEvent('logout', 'auth', { username: this.authState.user.username }, true);
    }

    this.authState = {
      isAuthenticated: false,
      user: null,
      session: null,
      isLoading: false,
      error: null
    };

    this.clearSession();
    this.notifyListeners();
  }

  public async refreshToken(): Promise<boolean> {
    if (!this.authState.session) return false;

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      const newSession: Session = {
        ...this.authState.session,
        token: this.generateToken(),
        refreshToken: this.generateRefreshToken(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      this.authState.session = newSession;
      this.saveSession(newSession);
      this.logAuditEvent('refresh_token', 'auth', { username: this.authState.user?.username }, true);
      this.notifyListeners();

      return true;
    } catch (error) {
      console.error('Token validation failed:', error);
      this.logout();
      return false;
    }
  }

  public hasPermission(resource: string, action: string): boolean {
    if (!this.authState.user) return false;

    const permission = this.authState.user.permissions.find(p => p.resource === resource);
    return permission ? permission.actions.includes(action) : false;
  }

  public hasRole(role: string): boolean {
    return this.authState.user?.role === role;
  }

  public hasAnyRole(roles: string[]): boolean {
    return this.authState.user ? roles.includes(this.authState.user.role) : false;
  }

  public getCurrentUser(): User | null {
    return this.authState.user;
  }

  public getCurrentSession(): Session | null {
    return this.authState.session;
  }

  public isAuthenticated(): boolean {
    return this.authState.isAuthenticated;
  }

  public getAuthState(): AuthState {
    return { ...this.authState };
  }

  public getAuditLogs(): AuditLog[] {
    return [...this.auditLogs];
  }

  public getAuditLogsByUser(userId: string): AuditLog[] {
    return this.auditLogs.filter(log => log.userId === userId);
  }

  public getAuditLogsByResource(resource: string): AuditLog[] {
    return this.auditLogs.filter(log => log.resource === resource);
  }

  public exportAuditLogs(format: 'json' | 'csv' = 'json'): string {
    if (format === 'csv') {
      const headers = 'Timestamp,User,Action,Resource,IP Address,Success\n';
      const csvContent = this.auditLogs.map(log => 
        `${log.timestamp},${log.username},${log.action},${log.resource},${log.ipAddress},${log.success}`
      ).join('\n');
      return headers + csvContent;
    }
    
    return JSON.stringify(this.auditLogs, null, 2);
  }

  public clearAuditLogs(): void {
    this.auditLogs = [];
    this.saveAuditLogs();
  }

  // REMOVED: Mock users - authentication should use real user database
  private getMockUsers(): (User & { password: string })[] {
    // Mock users are disabled for production - use real authentication system
    return [];
  }

  private hashPassword(password: string): string {
    // Simple hash for demo purposes - in production, use bcrypt or similar
    return btoa(password + 'salt');
  }

  private verifyPassword(password: string, hashedPassword: string): boolean {
    return this.hashPassword(password) === hashedPassword;
  }

  private validateRegistrationData(data: RegisterData): string | null {
    if (!data.username || data.username.length < 3) {
      return 'Username must be at least 3 characters';
    }
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return 'Please enter a valid email address';
    }
    if (!data.password || data.password.length < 6) {
      return 'Password must be at least 6 characters';
    }
    if (data.password !== data.confirmPassword) {
      return 'Passwords do not match';
    }
    if (!data.firstName || data.firstName.trim().length === 0) {
      return 'First name is required';
    }
    if (!data.lastName || data.lastName.trim().length === 0) {
      return 'Last name is required';
    }
    return null;
  }

  public async updateProfile(profileData: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> {
    if (!this.authState.user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      // Update user profile
      const updatedUser = {
        ...this.authState.user,
        profile: {
          ...this.authState.user.profile,
          ...profileData
        }
      };

      this.authState.user = updatedUser;
      this.saveSession({ ...this.authState.session!, user: updatedUser });
      this.logAuditEvent('profile_update', 'user', { profileData }, true);
      this.notifyListeners();

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
      this.logAuditEvent('profile_update', 'user', { profileData }, false);
      return { success: false, error: errorMessage };
    }
  }

  public async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    if (!this.authState.user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      // In a real app, verify current password with server
      if (currentPassword.length < 6) {
        return { success: false, error: 'Current password is incorrect' };
      }

      if (newPassword.length < 6) {
        return { success: false, error: 'New password must be at least 6 characters' };
      }

      this.logAuditEvent('password_change', 'user', {}, true);
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Password change failed';
      this.logAuditEvent('password_change', 'user', {}, false);
      return { success: false, error: errorMessage };
    }
  }
}

// Export singleton instance
export const authService = AuthService.getInstance();
