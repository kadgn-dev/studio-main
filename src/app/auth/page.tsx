"use client"

import { useEffect } from 'react';

import { useRouter } from 'next/navigation';

import { AuthPage } from '@/components/auth/auth-page';
import { useAuth } from '@/context/auth-context';

export default function AuthPageRoute() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen">
      <AuthPage onAuthSuccess={() => router.push('/')} />
    </div>
  );
}
