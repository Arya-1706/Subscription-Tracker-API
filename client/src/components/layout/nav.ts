import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Settings,
  Timer,
  Wallet,
} from 'lucide-react';

export const NAV = [
  { to: '', label: 'Dashboard', icon: LayoutDashboard },
  { to: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: 'calendar', label: 'Calendar', icon: CalendarDays },
  { to: 'budget', label: 'Budget', icon: Wallet },
  { to: 'trials', label: 'Trials', icon: Timer },
  { to: 'settings', label: 'Settings', icon: Settings },
] as const;