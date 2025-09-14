"use client";

import type { ErrorInfo, ReactNode } from 'react';
import React, { Component } from 'react';

import { AlertTriangle, RefreshCw, Home, Copy, Check } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId?: string;
  copied: boolean;
}

export class GlobalErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, copied: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error, copied: false };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const errorId = `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Global Error Boundary caught an error:', error, errorInfo);
    }

    // Log error to our centralized error system
    this.logErrorToSystem(error, errorInfo, errorId);

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    this.setState({ error, errorInfo, errorId });
  }

  private logErrorToSystem = (error: Error, errorInfo: ErrorInfo, errorId: string) => {
    const errorData = {
      id: errorId,
      type: 'React Error Boundary',
      severity: 'Critical',
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: localStorage.getItem('userId') || 'anonymous'
    };

    // Log to console for development
    console.error('Error logged to system:', errorData);

    // In a real application, you would send this to your error tracking service
    // For now, we'll store it in localStorage for debugging
    try {
      const existingErrors = JSON.parse(localStorage.getItem('errorLogs') || '[]');
      existingErrors.push(errorData);
      localStorage.setItem('errorLogs', JSON.stringify(existingErrors.slice(-50))); // Keep last 50 errors
    } catch (e) {
      console.warn('Failed to store error in localStorage:', e);
    }
  };

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined, errorId: undefined, copied: false });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleCopyError = async () => {
    if (!this.state.error) return;
    
    const errorReport = {
      errorId: this.state.errorId,
      message: this.state.error.message,
      stack: this.state.error.stack,
      componentStack: this.state.errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(errorReport, null, 2));
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    } catch (e) {
      console.warn('Failed to copy error report:', e);
    }
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <Card className="max-w-2xl w-full">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center w-16 h-16 mx-auto bg-destructive/10 rounded-full mb-4">
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
              <CardTitle className="text-2xl">Something went wrong</CardTitle>
              <CardDescription className="text-lg">
                The dashboard encountered an unexpected error. This has been logged and we&apos;ll look into it.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {this.state.errorId && (
                <div className="flex items-center justify-center space-x-2">
                  <Badge variant="outline" className="font-mono">
                    Error ID: {this.state.errorId}
                  </Badge>
                </div>
              )}
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <Card className="bg-destructive/5 border-destructive/20">
                  <CardHeader>
                    <CardTitle className="text-sm text-destructive">Development Error Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div>
                        <strong>Message:</strong>
                        <p className="text-sm font-mono bg-muted p-2 rounded mt-1">
                          {this.state.error.message}
                        </p>
                      </div>
                      {this.state.error.stack && (
                        <div>
                          <strong>Stack Trace:</strong>
                          <pre className="text-xs font-mono bg-muted p-2 rounded mt-1 overflow-auto max-h-32">
                            {this.state.error.stack}
                          </pre>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={this.handleRetry} className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Button>
                
                <Button variant="outline" onClick={this.handleGoHome} className="flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  Go Home
                </Button>
                
                {this.state.error && (
                  <Button 
                    variant="secondary" 
                    onClick={this.handleCopyError}
                    className="flex items-center gap-2"
                  >
                    {this.state.copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy Error Report
                      </>
                    )}
                  </Button>
                )}
              </div>
              
              <div className="text-center text-sm text-muted-foreground">
                <p>If this problem persists, please contact support with the error ID above.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook for functional components to trigger error boundary
export const useErrorHandler = () => {
  return (error: Error) => {
    // This will be caught by the nearest error boundary
    throw error;
  };
};

// Utility function to report errors from anywhere in the app
export const reportError = (error: Error, context?: string) => {
  const errorData = {
    id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: 'Manual Error Report',
    severity: 'High',
    message: error.message,
    stack: error.stack,
    context: context || 'Unknown',
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href,
    userId: localStorage.getItem('userId') || 'anonymous'
  };

  console.error('Manual error report:', errorData);

  // Store in localStorage for debugging
  try {
    const existingErrors = JSON.parse(localStorage.getItem('errorLogs') || '[]');
    existingErrors.push(errorData);
    localStorage.setItem('errorLogs', JSON.stringify(existingErrors.slice(-50)));
  } catch (e) {
    console.warn('Failed to store error in localStorage:', e);
  }

  // In production, you would send this to your error tracking service
  // Example: errorTrackingService.captureException(error, { extra: errorData });
};

export default GlobalErrorBoundary;
