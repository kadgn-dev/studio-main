export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info' | 'trade' | 'risk' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  persistent?: boolean;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  category?: 'trading' | 'risk' | 'system' | 'performance' | 'model';
  actions?: NotificationAction[];
  permission?: string; // Added to handle browser notification permissions
}

export interface NotificationAction {
  label: string;
  action: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'default' | 'outline' | 'destructive';
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
}

export type NotificationActionType = 
  | { type: 'ADD_NOTIFICATION'; payload: Omit<Notification, 'id' | 'timestamp' | 'read'> }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'MARK_AS_READ'; payload: string }
  | { type: 'MARK_ALL_AS_READ' }
  | { type: 'CLEAR_ALL_NOTIFICATIONS' };