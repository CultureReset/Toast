import type { SVGProps } from 'react';

/**
 * Single-stroke 24px icon set. Every icon inherits `currentColor` and is
 * decorative by default — give the surrounding control the accessible name.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Icon = {
  Home: (p: IconProps) => (
    <Base {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></Base>
  ),
  Receipt: (p: IconProps) => (
    <Base {...p}><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></Base>
  ),
  Menu: (p: IconProps) => (
    <Base {...p}><path d="M4 6h16M4 12h16M4 18h10" /></Base>
  ),
  Book: (p: IconProps) => (
    <Base {...p}><path d="M4 4.5A2 2 0 0 1 6 3h13v18H6a2 2 0 0 1-2-2V4.5Z" /><path d="M8 3v18" /></Base>
  ),
  Grid: (p: IconProps) => (
    <Base {...p}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></Base>
  ),
  Users: (p: IconProps) => (
    <Base {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M16 5.2a3.2 3.2 0 0 1 0 5.9M18 14.8c1.9.7 3 2.4 3 5.2" /></Base>
  ),
  User: (p: IconProps) => (
    <Base {...p}><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c0-3.6 3.2-6 7.5-6s7.5 2.4 7.5 6" /></Base>
  ),
  Chart: (p: IconProps) => (
    <Base {...p}><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8 16v-5M13 16V8M18 16v-3" /></Base>
  ),
  Card: (p: IconProps) => (
    <Base {...p}><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 10h19" /></Base>
  ),
  Box: (p: IconProps) => (
    <Base {...p}><path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></Base>
  ),
  Megaphone: (p: IconProps) => (
    <Base {...p}><path d="M4 10v4a2 2 0 0 0 2 2h2l8 4V4L8 8H6a2 2 0 0 0-2 2Z" /><path d="M19 9a3.5 3.5 0 0 1 0 6" /></Base>
  ),
  Settings: (p: IconProps) => (
    <Base {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 14.5a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.4 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.4-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.4 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1Z" /></Base>
  ),
  Clock: (p: IconProps) => (
    <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></Base>
  ),
  Device: (p: IconProps) => (
    <Base {...p}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></Base>
  ),
  Plus: (p: IconProps) => (<Base {...p}><path d="M12 5v14M5 12h14" /></Base>),
  Minus: (p: IconProps) => (<Base {...p}><path d="M5 12h14" /></Base>),
  Check: (p: IconProps) => (<Base {...p}><path d="m4.5 12.5 5 5 10-11" /></Base>),
  X: (p: IconProps) => (<Base {...p}><path d="M6 6l12 12M18 6 6 18" /></Base>),
  Search: (p: IconProps) => (
    <Base {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></Base>
  ),
  ChevronDown: (p: IconProps) => (<Base {...p}><path d="m6 9.5 6 6 6-6" /></Base>),
  ChevronRight: (p: IconProps) => (<Base {...p}><path d="m9.5 6 6 6-6 6" /></Base>),
  ChevronLeft: (p: IconProps) => (<Base {...p}><path d="m14.5 6-6 6 6 6" /></Base>),
  ArrowRight: (p: IconProps) => (<Base {...p}><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></Base>),
  ArrowUp: (p: IconProps) => (<Base {...p}><path d="M12 20V5" /><path d="m6 11 6-6 6 6" /></Base>),
  ArrowDown: (p: IconProps) => (<Base {...p}><path d="M12 4v15" /><path d="m6 13 6 6 6-6" /></Base>),
  Trash: (p: IconProps) => (
    <Base {...p}><path d="M4 7h16" /><path d="M9 7V4.5h6V7" /><path d="M6.5 7 7.5 21h9L17.5 7" /></Base>
  ),
  Edit: (p: IconProps) => (
    <Base {...p}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m14.5 5.5 4 4" /></Base>
  ),
  Logout: (p: IconProps) => (
    <Base {...p}><path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9" /><path d="M15 8.5 18.5 12 15 15.5" /><path d="M18 12H9" /></Base>
  ),
  Bell: (p: IconProps) => (
    <Base {...p}><path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10Z" /><path d="M10 19a2.2 2.2 0 0 0 4 0" /></Base>
  ),
  Store: (p: IconProps) => (
    <Base {...p}><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" /><path d="M5.5 11.5V20h13v-8.5" /></Base>
  ),
  Bolt: (p: IconProps) => (<Base {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" /></Base>),
  Shield: (p: IconProps) => (
    <Base {...p}><path d="M12 3 4.5 6v6c0 4.5 3 7.8 7.5 9 4.5-1.2 7.5-4.5 7.5-9V6L12 3Z" /><path d="m9 12 2 2 4-4" /></Base>
  ),
  Phone: (p: IconProps) => (
    <Base {...p}><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a1.5 1.5 0 0 1-1.7 1.5C10.3 19.6 4.4 13.7 3.5 5.7A1.5 1.5 0 0 1 5 4Z" /></Base>
  ),
  Mail: (p: IconProps) => (
    <Base {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6 8.5-6" /></Base>
  ),
  Pin: (p: IconProps) => (
    <Base {...p}><path d="M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></Base>
  ),
  Fire: (p: IconProps) => (
    <Base {...p}><path d="M12 3c1 3-2 4-2 7a3 3 0 0 0 6 0c0-1-.4-1.8-1-2.5 3 1.5 4 4 4 6.5a7 7 0 1 1-14 0c0-4.5 3-8 7-11Z" /></Base>
  ),
  Cart: (p: IconProps) => (
    <Base {...p}><path d="M3 4h2l2.5 11h10L20 7H6" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></Base>
  ),
  Sparkle: (p: IconProps) => (
    <Base {...p}><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18.5l-1.8-5.9L4.5 10.8 10.2 9 12 3.5Z" /></Base>
  ),
  Play: (p: IconProps) => (<Base {...p}><path d="M7 4.5v15l13-7.5-13-7.5Z" /></Base>),
  Filter: (p: IconProps) => (<Base {...p}><path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" /></Base>),
  Refresh: (p: IconProps) => (
    <Base {...p}><path d="M20 11a8 8 0 0 0-14-4.5L4 9" /><path d="M4 5v4h4" /><path d="M4 13a8 8 0 0 0 14 4.5L20 15" /><path d="M20 19v-4h-4" /></Base>
  ),
};
