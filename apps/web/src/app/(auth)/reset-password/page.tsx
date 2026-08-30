'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { Alert, Button, Field, Input } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

function checks(value: string) {
  return [
    { label: 'At least 8 characters', met: value.length >= 8 },
    { label: 'One lowercase letter', met: /[a-z]/.test(value) },
    { label: 'One uppercase letter', met: /[A-Z]/.test(value) },
    { label: 'One number', met: /[0-9]/.test(value) },
  ];
}

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const rules = checks(password);
  const valid = rules.every((r) => r.met) && password === confirm;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password !== confirm) {
      setError('Those passwords do not match.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, password }, { anonymous: true });
      router.replace('/login?reset=1');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not reset your password.');
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div>
        <h1 className="text-[28px] leading-tight">This link is not valid</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
          The reset link is missing its token. Request a new one and it will arrive fresh.
        </p>
        <Link href="/forgot-password" className="mt-8 block">
          <Button size="lg" className="w-full">
            Request a new link
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[28px] leading-tight">Choose a new password</h1>
      <p className="mt-2 text-[14px] text-ink-500">
        You will be signed out everywhere else once this is saved.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}

        <Field label="New password">
          <Input
            type="password"
            autoComplete="new-password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        <Field label="Confirm password" error={confirm && password !== confirm ? 'Passwords do not match' : undefined}>
          <Input
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </Field>

        {password.length > 0 && (
          <ul className="grid grid-cols-2 gap-1.5">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className={`flex items-center gap-1.5 text-[12px] ${rule.met ? 'text-sage-600' : 'text-ink-400'}`}
              >
                <Icon.Check size={13} strokeWidth={3} />
                {rule.label}
              </li>
            ))}
          </ul>
        )}

        <Button type="submit" size="lg" className="w-full" loading={submitting} disabled={!valid}>
          Update password
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="h-72" />}>
      <ResetForm />
    </Suspense>
  );
}
