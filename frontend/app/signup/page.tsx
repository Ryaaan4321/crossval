'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, ApiClientError } from '@/lib/api';
import { setToken, setUser } from '@/lib/auth';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';

interface SignupResponse {
  token: string;
  user: { id: string; email: string };
}

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/documents';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<SignupResponse>('/auth/signup', { name, email, password });
      setToken(res.token);
      setUser(res.user);
      router.push(redirectTarget);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50/80 px-4 py-12 selection:bg-stone-200">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl p-8 border border-stone-200/90 shadow-xs">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-stone-900 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-xs">
                C
              </div>
              <span className="font-bold text-lg tracking-tight text-stone-900">CrossVal</span>
            </div>
            <span className="font-mono text-xs text-stone-400 font-medium">v1.0</span>
          </div>

          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Create your account</h1>
          <p className="mt-1.5 text-xs text-stone-500 font-medium">Start building quotes, managing invoices, and tracking financial metrics.</p>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4.5">
            <Input
              label="Full Name"
              type="text"
              autoComplete="name"
              required
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              placeholder="Min 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" loading={loading} className="mt-2 w-full bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2.5 text-xs rounded-xl shadow-xs cursor-pointer">
              Get Started with CrossVal
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-stone-500 font-medium">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-stone-900 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-stone-50" />}>
      <SignupForm />
    </Suspense>
  );
}