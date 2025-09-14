import React from 'react';

import { render, screen, waitFor } from '@testing-library/react';

import { ErrorBoundary } from '../../ErrorBoundary';
import { EngineStatusWidget } from '../EngineStatusWidget';

// Mock the service hook
jest.mock('../../../hooks/useEngineStatus', () => ({
  useEngineStatus: () => ({
    status: 'offline',
    isOnline: false,
    isOffline: true,
    isConnecting: false,
    hasError: true,
    lastUpdated: undefined,
    error: 'Connection failed',
    retryCount: 3,
    nextRetryIn: 5,
    forceRefresh: jest.fn(),
  }),
}));

describe('Widget Resilience', () => {
  test('displays offline state when service is unavailable', async () => {
    render(
      <ErrorBoundary widgetName="Engine Status">
        <EngineStatusWidget />
      </ErrorBoundary>
    );

    await waitFor(() => {
      expect(screen.getByText('Offline')).toBeInTheDocument();
      expect(screen.getByText('Unable to connect to engine')).toBeInTheDocument();
      expect(screen.getByText('Retry 3/5')).toBeInTheDocument();
      expect(screen.getByText('Next retry in 5s')).toBeInTheDocument();
    });
  });

  test('error boundary catches widget errors', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    render(
      <ErrorBoundary 
        widgetName="Test Widget"
        fallback={<div>Test Widget unavailable</div>}
      >
        <ThrowError />
      </ErrorBoundary>
    );

    expect(screen.getByText('Test Widget unavailable')).toBeInTheDocument();
  });

  test('displays retry button when offline', async () => {
    render(
      <ErrorBoundary widgetName="Engine Status">
        <EngineStatusWidget />
      </ErrorBoundary>
    );

    await waitFor(() => {
      const retryButton = screen.getByTitle('Refresh Status');
      expect(retryButton).toBeInTheDocument();
      expect(retryButton).not.toBeDisabled();
    });
  });
});
