import { Suspense } from 'react';

import { ProtectedRoute } from '@/components/auth/protected-route';
import Dashboard from '@/components/dashboard';

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    </Suspense>
  );
}
