'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ApiError, api } from '@/lib/api';
import { Alert, Button, Field, Input } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const result = await api.post<{ message: string; devToken?: string }>(
        '/auth/forgot-password',
        { email: email.trim().toLowerCase() },
        { anonymous: true },
      );
      setDevToken(result.devToken ?? null);
      setSent(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div>
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-sage-100 text-sage-600">
          <Icon.Mail size={22} />
        </span>
        <h1 className="text-[28px] leading-tight">Check your inbox</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
          If an account exists for <span className="font-semibold text-ink-900">{email}</span>, a reset link is on
          its way. The link expires in one hour.
        </p>

        {devToken && (
          <div className="mt-6 rounded-lg border border-dashed border-ink-300 bg-ink-50 p-4">
            <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500">Development only</p>
            <p className="mt-1.5 text-[13px] text-ink-600">
              No mail transport is configured, so here is the link directly:
            </p>
            <Link
              href={`/reset-password?token=${devToken}`}
              className="mt-2 block break-all text-[13px] font-semibold text-flame-600 hover:underline"
            >
              /reset-password?token={devToken.slice(0, 20)}…
            </Link>
          </div>
        )}

        <Link href="/login" className="mt-8 block">
          <Button variant="outline" size="lg" className="w-full">
            Back to sign in
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[28px] leading-tight">Reset your password</h1>
      <p className="mt-2 text-[14px] text-ink-500">
        Enter the email on your account and we will send a reset link.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}

        <Field label="Email">
          <Input
            type="email"
            autoComplete="email"
            autoFocus
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@restaurant.com"
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Send reset link
        </Button>
      </form>

      <p className="mt-8 text-center text-[14px] text-ink-500">
        Remembered it?{' '}
        <Link href="/login" className="font-bold text-flame-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
