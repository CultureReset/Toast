'use client';

import {
  forwardRef,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-flame-500 text-white hover:bg-flame-600 active:bg-flame-700 shadow-sm',
  secondary: 'bg-ink-900 text-white hover:bg-ink-800 active:bg-ink-950',
  outline: 'border border-ink-300 bg-white text-ink-900 hover:bg-ink-50 hover:border-ink-400',
  ghost: 'text-ink-700 hover:bg-ink-100 hover:text-ink-900',
  danger: 'bg-danger-600 text-white hover:brightness-110',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', loading, icon, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-semibold transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-55',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner className="h-4 w-4" /> : icon}
      {children}
    </button>
  );
});

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn('animate-spin', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Form fields                                                         */
/* ------------------------------------------------------------------ */

const FIELD_BASE =
  'w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 placeholder:text-ink-400 ' +
  'transition-colors hover:border-ink-400 focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20 ' +
  'disabled:bg-ink-50 disabled:text-ink-400';

interface FieldWrapperProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({ label, hint, error, required, children, className }: FieldWrapperProps) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="mb-1.5 flex items-center gap-1 text-[13px] font-semibold text-ink-800">
          {label}
          {required && <span className="text-flame-600">*</span>}
        </span>
      )}
      {children}
      {error ? (
        <span className="mt-1.5 block text-[12px] font-medium text-danger-600">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-[12px] text-ink-500">{hint}</span>
      ) : null}
    </label>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  prefix?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, prefix, ...props },
  ref,
) {
  if (prefix) {
    return (
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-500">
          {prefix}
        </span>
        <input
          ref={ref}
          className={cn(FIELD_BASE, 'h-10 pl-7', invalid && 'border-danger-600', className)}
          {...props}
        />
      </div>
    );
  }
  return (
    <input ref={ref} className={cn(FIELD_BASE, 'h-10', invalid && 'border-danger-600', className)} {...props} />
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return <textarea ref={ref} rows={4} className={cn(FIELD_BASE, 'py-2.5', className)} {...props} />;
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select ref={ref} className={cn(FIELD_BASE, 'h-10 pr-8', className)} {...props}>
        {children}
      </select>
    );
  },
);

export function Checkbox({
  label,
  description,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; description?: string }) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5', className)}>
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-ink-300 text-flame-500 accent-[var(--color-flame-500)]"
        {...props}
      />
      <span>
        <span className="block text-sm font-medium text-ink-800">{label}</span>
        {description && <span className="block text-[12px] text-ink-500">{description}</span>}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */

export function Card({
  className,
  children,
  padded = true,
}: {
  className?: string;
  children: ReactNode;
  padded?: boolean;
}) {
  return <div className={cn('card', padded && 'p-5', className)}>{children}</div>;
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <h3 className="text-[15px] font-bold text-ink-950">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[13px] text-ink-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Badge                                                               */
/* ------------------------------------------------------------------ */

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'flame';

const TONES: Record<Tone, string> = {
  neutral: 'bg-ink-100 text-ink-700',
  success: 'bg-sage-100 text-sage-600',
  warning: 'bg-[#fdf0d9] text-[var(--color-amber-alt)]',
  danger: 'bg-danger-100 text-danger-600',
  info: 'bg-[#e2edfb] text-[#1f5fa9]',
  flame: 'bg-flame-100 text-flame-600',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Shared status → tone mapping so colors stay consistent across screens. */
export function statusTone(status: string): Tone {
  const map: Record<string, Tone> = {
    OPEN: 'info',
    SENT: 'warning',
    IN_PROGRESS: 'warning',
    READY: 'success',
    COMPLETED: 'success',
    CANCELED: 'neutral',
    REFUNDED: 'danger',
    DRAFT: 'neutral',
    ACTIVE: 'success',
    ONBOARDING: 'warning',
    SUSPENDED: 'danger',
    AVAILABLE: 'success',
    OUT_OF_STOCK: 'danger',
    HIDDEN: 'neutral',
    SEATED: 'info',
    DIRTY: 'warning',
    RESERVED: 'flame',
    OUT_OF_SERVICE: 'neutral',
    ONLINE: 'success',
    OFFLINE: 'danger',
    NEEDS_SETUP: 'warning',
    CAPTURED: 'success',
    PARTIALLY_REFUNDED: 'warning',
    SCHEDULED: 'info',
    PAUSED: 'neutral',
    CLOCKED_IN: 'success',
    CLOCKED_OUT: 'neutral',
  };
  return map[status] ?? 'neutral';
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <div className="sheet-shell fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-950/50 p-4 sm:items-center">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'sheet-panel relative z-10 w-full animate-fade-up rounded-2xl bg-white shadow-2xl',
          widths[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-ink-950">{title}</h2>
            {description && <p className="mt-0.5 text-[13px] text-ink-500">{description}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 rounded-lg p-1.5 text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="sheet-body max-h-[70vh] overflow-y-auto px-5 py-4 scrollbar-thin">{children}</div>
        {footer && (
          <div className="sheet-footer flex flex-wrap items-center justify-end gap-2 border-t border-ink-200 bg-ink-50 px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Feedback                                                            */
/* ------------------------------------------------------------------ */

export function Alert({
  tone = 'danger',
  children,
  className,
}: {
  tone?: 'danger' | 'success' | 'info' | 'warning';
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    danger: 'bg-danger-100 text-danger-600 border-danger-600/25',
    success: 'bg-sage-100 text-sage-600 border-sage-600/25',
    info: 'bg-[#e2edfb] text-[#1f5fa9] border-[#1f5fa9]/25',
    warning: 'bg-[#fdf0d9] text-[var(--color-amber-alt)] border-[var(--color-amber-alt)]/25',
  };
  return (
    <div role="alert" className={cn('rounded-lg border px-3.5 py-2.5 text-[13px] font-medium', tones[tone], className)}>
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      {icon && <div className="text-ink-300">{icon}</div>}
      <div>
        <h3 className="text-[15px] font-bold text-ink-900">{title}</h3>
        {description && <p className="mx-auto mt-1 max-w-sm text-[13px] text-ink-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-ink-100', className)} />;
}

export function LoadingRows({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('space-y-2 p-4', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-11 w-full" />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toast notifications                                                 */
/* ------------------------------------------------------------------ */

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'danger' | 'info';
}

let toastId = 0;
const listeners = new Set<(messages: ToastMessage[]) => void>();
let messages: ToastMessage[] = [];

function emit() {
  listeners.forEach((listener) => listener([...messages]));
}

export function notify(message: string, tone: ToastMessage['tone'] = 'success') {
  const entry = { id: (toastId += 1), message, tone };
  messages = [...messages, entry];
  emit();
  setTimeout(() => {
    messages = messages.filter((m) => m.id !== entry.id);
    emit();
  }, 4500);
}

export function Toaster() {
  const [items, setItems] = useState<ToastMessage[]>([]);

  useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;

  const tones = {
    success: 'bg-ink-950 text-white',
    danger: 'bg-danger-600 text-white',
    info: 'bg-ink-800 text-white',
  };

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            'pointer-events-auto animate-fade-up rounded-xl px-4 py-2.5 text-sm font-semibold shadow-xl',
            tones[item.tone],
          )}
        >
          {item.message}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: { value: T; label: string; count?: number }[];
  active: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex gap-1 overflow-x-auto border-b border-ink-200 scrollbar-thin', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            '-mb-px shrink-0 border-b-2 px-3.5 py-2.5 text-[13px] font-semibold transition-colors',
            active === tab.value
              ? 'border-flame-500 text-ink-950'
              : 'border-transparent text-ink-500 hover:text-ink-800',
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className="ml-1.5 rounded-full bg-ink-100 px-1.5 py-0.5 text-[11px] text-ink-600">
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Table                                                               */
/* ------------------------------------------------------------------ */

/**
 * Below 768px each row becomes a card and each cell a label/value line —
 * see the `table.responsive` rules in globals.css. Pass `label` on every
 * <Td> so the card has something to name the value, and `primary` on the
 * one or two cells that should lead the card.
 */
export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('w-full md:overflow-x-auto md:scrollbar-thin', className)}>
      <table className="responsive w-full border-collapse text-sm md:min-w-[640px]">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        'border-b border-ink-200 bg-ink-50 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wide text-ink-500',
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  label,
  primary,
  hideOnMobile,
}: {
  children?: ReactNode;
  className?: string;
  /** Column name, shown beside the value once the row becomes a card. */
  label?: string;
  /** Leads the card at full width, without a label. */
  primary?: boolean;
  /** Dropped from the card to keep it scannable. */
  hideOnMobile?: boolean;
}) {
  return (
    <td
      data-label={label}
      data-primary={primary ? '' : undefined}
      data-hide-sm={hideOnMobile ? '' : undefined}
      className={cn('border-b border-ink-100 px-4 py-3 text-ink-800', className)}
    >
      {children}
    </td>
  );
}

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */

export function Avatar({
  name,
  src,
  size = 36,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-ink-900 font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink-900">{label}</p>
        {description && <p className="mt-0.5 text-[12px] text-ink-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50',
          checked ? 'bg-flame-500' : 'bg-ink-300',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}
