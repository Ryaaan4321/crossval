'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';

export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      const redirectUrl = pathname && pathname !== '/' && pathname !== '/login'
        ? `/login?redirect=${encodeURIComponent(pathname)}`
        : '/login';
      router.replace(redirectUrl);
      return;
    }
    setReady(true);
  }, [router, pathname]);

  return ready;
}