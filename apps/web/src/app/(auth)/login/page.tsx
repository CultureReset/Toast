'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { useSession } from '@/lib/session';
import { Alert, Button, Field, Input } from '@/components/ui';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, user, loading } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const next = params.get('next') || '/dashboard';

  // Already signed in — skip the form.
  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, router, next]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(email.trim(), password);
      router.replace(next);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not sign you in. Try again.');
      setSubmitting(false);
    }
  }

  function useDemo() {
    setEmail('owner@harborandvine.com');
    setPassword('Toast1234');
  }

  return (
    <div>
      <h1 className="text-[28px] leading-tight">Welcome back</h1>
      <p className="mt-2 text-[14px] text-ink-500">Sign in to your Toast dashboard.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        {params.get('reset') === '1' && (
          <Alert tone="success">Your password was updated. Sign in with the new one.</Alert>
        )}

        <Field label="Email">
          <Input
            type="email"
            name="email"
            autoComplete="email"
            autoFocus
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@restaurant.com"
          />
        </Field>

        <Field label="Password">
          <Input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>

        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-[13px] font-semibold text-flame-600 hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Sign in
        </Button>
      </form>

      <button
        onClick={useDemo}
        type="button"
        className="mt-4 w-full rounded-lg border border-dashed border-ink-300 bg-ink-50 px-4 py-3 text-left transition-colors hover:border-flame-300 hover:bg-flame-50"
      >
        <span className="block text-[13px] font-bold text-ink-900">Use the demo account</span>
        <span className="mt-0.5 block text-[12px] text-ink-500">
          owner@harborandvine.com · 90 days of live data
        </span>
      </button>

      <p className="mt-8 text-center text-[14px] text-ink-500">
        New to Toast?{' '}
        <Link href="/signup" className="font-bold text-flame-600 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-72" />}>
      <LoginForm />
    </Suspense>
  );
}
