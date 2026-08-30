'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ApiError, api } from '@/lib/api';
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { CheckList, Eyebrow } from '@/components/marketing/sections';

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

export default function DemoPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      [...form.entries()].filter(([, value]) => String(value).trim() !== ''),
    );

    try {
      await api.post('/leads', payload, { anonymous: true });
      setSubmitted(true);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  }

  if (submitted) {
    return (
      <section className="py-24">
        <div className="container-page max-w-lg text-center">
          <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-sage-100 text-sage-600">
            <Icon.Check size={28} strokeWidth={2.6} />
          </span>
          <h1 className="text-3xl">Thanks — we have it</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-ink-600">
            A specialist will reach out within one business day. If you would rather not wait, you can create an
            account and start poking around right now.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto">Start free</Button>
            </Link>
            <Link href="/">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">Back to home</Button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16">
      <div className="container-page grid gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <Eyebrow>Get a demo</Eyebrow>
          <h1 className="mt-4 text-[38px] leading-tight tracking-tight">
            See it running on a menu like yours
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-ink-600">
            Thirty minutes with someone who has worked in restaurants. We will build a couple of your real menu
            items and run a check end to end.
          </p>

          <CheckList
            className="mt-8"
            items={[
              'A walkthrough on your actual menu, not a canned demo',
              'Straight pricing for your volume and check average',
              'An honest answer on whether switching is worth it',
              'No obligation and no follow-up campaign',
            ]}
          />

          <div className="mt-10 rounded-xl border border-ink-200 bg-ink-50 p-5">
            <p className="text-[13px] font-bold text-ink-900">Prefer to talk now?</p>
            <p className="mt-1.5 flex items-center gap-2 text-[14px] text-ink-600">
              <Icon.Phone size={16} className="text-flame-600" />
              (617) 555-0100 · 24/7
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-200 bg-white p-7 shadow-lg">
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {error && <Alert>{error}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First name" required error={fieldErrors.firstName}>
                <Input name="firstName" autoComplete="given-name" required />
              </Field>
              <Field label="Last name" required error={fieldErrors.lastName}>
                <Input name="lastName" autoComplete="family-name" required />
              </Field>
            </div>

            <Field label="Work email" required error={fieldErrors.email}>
              <Input name="email" type="email" autoComplete="email" required />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" error={fieldErrors.phone}>
                <Input name="phone" type="tel" autoComplete="tel" />
              </Field>
              <Field label="Restaurant name" error={fieldErrors.restaurantName}>
                <Input name="restaurantName" />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Type of restaurant">
                <Select name="serviceModel" defaultValue="FULL_SERVICE">
                  {SERVICE_MODELS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Locations">
                <Select name="locations" defaultValue="1">
                  <option value="1">1 location</option>
                  <option value="2-5">2–5 locations</option>
                  <option value="6-20">6–20 locations</option>
                  <option value="20+">20+ locations</option>
                </Select>
              </Field>
            </div>

            <Field label="Anything we should know?" hint="What you run today, what is not working.">
              <Textarea name="message" rows={3} />
            </Field>

            <Button type="submit" size="lg" className="w-full" loading={saving}>
              Request a demo
            </Button>

            <p className="text-center text-[12px] leading-relaxed text-ink-500">
              By submitting you agree to be contacted about Toast. We will not sell your information.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
