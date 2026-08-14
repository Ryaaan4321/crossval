'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';

export default function AuthPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(isAuthenticated() ? '/documents' : '/login');
  }, [router]);

  return <div className="min-h-screen bg-background" />;
}