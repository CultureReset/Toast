'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { useSession } from '@/lib/session';
import { Alert, Button, Field, Input, Select } from '@/components/ui';
import { Icon } from '@/components/ui/icons';

const SERVICE_MODELS = [
  ['FULL_SERVICE', 'Full service'],
  ['QUICK_SERVICE', 'Quick service'],
  ['CAFE_BAKERY', 'Café or bakery'],
  ['BAR_NIGHTCLUB', 'Bar or nightclub'],
  ['PIZZA', 'Pizzeria'],
  ['FOOD_TRUCK', 'Food truck'],
  ['FINE_DINING', 'Fine dining'],
  ['RETAIL', 'Retail'],
];

/** Mirrors the server's password policy so the rules are visible while typing. */
function passwordChecks(value: string) {
  return [
    { label: 'At least 8 characters', met: value.length >= 8 },
    { label: 'One lowercase letter', met: /[a-z]/.test(value) },
    { label: 'One uppercase letter', met: /[A-Z]/.test(value) },
    { label: 'One number', met: /[0-9]/.test(value) },
  ];
}

export default function SignupPage() {
  const router = useRouter();
  const { register } = useSession();

  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    organizationName: '',
    restaurantName: '',
    serviceModel: 'FULL_SERVICE',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const checks = passwordChecks(form.password);
  const passwordValid = checks.every((c) => c.met);
  const stepOneValid =
    form.firstName.trim() && form.lastName.trim() && form.email.trim() && passwordValid;

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();

    if (step === 1) {
      if (!stepOneValid) {
        setError('Fill in every field and meet the password requirements.');
        return;
      }
      setError('');
      setStep(2);
      return;
    }

    setSubmitting(true);
    setError('');
    setFieldErrors({});

    try {
      await register({
        ...form,
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || undefined,
        organizationName: form.organizationName.trim() || form.restaurantName.trim(),
      });
      router.replace('/dashboard');
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
        // Send them back to step 1 when the problem is on that step.
        if (['firstName', 'lastName', 'email', 'password'].some((f) => f in caught.fieldErrors)) {
          setStep(1);
        }
      } else {
        setError('Could not create your account. Try again.');
      }
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        {[1, 2].map((n) => (
          <span
            key={n}
            className={`h-1.5 flex-1 rounded-full ${step >= n ? 'bg-flame-500' : 'bg-ink-200'}`}
          />
        ))}
      </div>

      <h1 className="text-[28px] leading-tight">
        {step === 1 ? 'Create your account' : 'Tell us about the restaurant'}
      </h1>
      <p className="mt-2 text-[14px] text-ink-500">
        {step === 1
          ? 'Free to start. No card required.'
          : 'We will set up a starter menu and floor plan to match.'}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}

        {step === 1 ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name" error={fieldErrors.firstName}>
                <Input
                  autoComplete="given-name"
                  autoFocus
                  value={form.firstName}
                  onChange={(e) => set('firstName', e.target.value)}
                  required
                />
              </Field>
              <Field label="Last name" error={fieldErrors.lastName}>
                <Input
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(e) => set('lastName', e.target.value)}
                  required
                />
              </Field>
            </div>

            <Field label="Work email" error={fieldErrors.email}>
              <Input
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="you@restaurant.com"
                required
              />
            </Field>

            <Field label="Password" error={fieldErrors.password}>
              <Input
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                required
              />
            </Field>

            {form.password.length > 0 && (
              <ul className="grid grid-cols-2 gap-1.5">
                {checks.map((check) => (
                  <li
                    key={check.label}
                    className={`flex items-center gap-1.5 text-[12px] ${
                      check.met ? 'text-sage-600' : 'text-ink-400'
                    }`}
                  >
                    <Icon.Check size={13} strokeWidth={3} />
                    {check.label}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <>
            <Field label="Restaurant name" error={fieldErrors.restaurantName}>
              <Input
                autoFocus
                value={form.restaurantName}
                onChange={(e) => set('restaurantName', e.target.value)}
                placeholder="Harbor & Vine"
                required
              />
            </Field>

            <Field
              label="Business name"
              hint="Leave blank to use the restaurant name."
              error={fieldErrors.organizationName}
            >
              <Input
                value={form.organizationName}
                onChange={(e) => set('organizationName', e.target.value)}
                placeholder="Harbor & Vine Hospitality"
              />
            </Field>

            <Field label="Type of restaurant">
              <Select value={form.serviceModel} onChange={(e) => set('serviceModel', e.target.value)}>
                {SERVICE_MODELS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Phone" hint="Optional." error={fieldErrors.phone}>
              <Input
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
              />
            </Field>
          </>
        )}

        <div className="flex gap-3 pt-1">
          {step === 2 && (
            <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>
              Back
            </Button>
          )}
          <Button
            type="submit"
            size="lg"
            className="flex-1"
            loading={submitting}
            disabled={step === 2 && !form.restaurantName.trim()}
          >
            {step === 1 ? 'Continue' : 'Create account'}
          </Button>
        </div>
      </form>

      <p className="mt-8 text-center text-[14px] text-ink-500">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-flame-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
