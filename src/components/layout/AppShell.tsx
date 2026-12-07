import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Clock,
  Home,
  LogOut,
  Plus,
  Tag,
  UserCircle2,
  Users,
  Wallet,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { QuickAddModal } from '@/components/transactions/QuickAddModal';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/i18n';
import {
  DEFAULT_TIMEZONE,
  formatMonthYearLabel,
  getGreetingKey,
} from '@/lib/format';

export function AppShell() {
  const { profile, settings, user, signOut } = useAuth();
  const { t } = useI18n();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const timeZone = settings?.timezone ?? DEFAULT_TIMEZONE;
  const greeting = t.greetings[getGreetingKey(new Date(), timeZone)];
  const currentMonth = formatMonthYearLabel(new Date(), timeZone);
  const displayName =
    profile?.full_name?.trim() ||
    user?.email?.split('@')[0] ||
    'Friend';

  const navItems = [
    { to: '/app', label: t.nav.home, icon: Home, end: true },
    { to: '/app/history', label: t.nav.history, icon: Clock, end: false },
    { to: '/app/reports', label: t.nav.reports, icon: BarChart3, end: false },
    { to: '/app/people', label: t.nav.people, icon: Users, end: false },
  ];

  const secondaryItems = [
    { to: '/app/accounts', label: 'Accounts', icon: Wallet },
    { to: '/app/categories', label: 'Categories', icon: Tag },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center px-5 border-b border-slate-100">
          <Logo size="md" />
        </div>

        <nav aria-label="Primary" className="flex-1 space-y-1.5 px-3 py-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#16A34A]/10 text-[#15803D]'
                      : 'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-100 space-y-1.5">
            <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Manage
            </p>
            {secondaryItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-100 text-[#0F172A]'
                        : 'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-slate-100 p-3 space-y-1.5">
          <NavLink
            to="/app/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]'
              }`
            }
          >
            <UserCircle2 className="h-5 w-5 shrink-0" />
            <span className="truncate">{t.nav.profile}</span>
          </NavLink>

          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#64748B] hover:bg-red-50 hover:text-[#EF4444] transition-colors"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>{t.auth.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                {currentMonth}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-[#0F172A]">
                {greeting}, {displayName}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => setQuickAddOpen(true)}
                className="hidden sm:inline-flex"
              >
                Add
              </Button>
              <Link
                to="/app/profile"
                aria-label={t.nav.profile}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[#0F172A] hover:bg-slate-100 transition-colors"
              >
                <UserCircle2 className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-5 pb-28 sm:px-6 md:py-7 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile Floating Quick Add Button */}
      <button
        type="button"
        aria-label="Quick Add Transaction"
        onClick={() => setQuickAddOpen(true)}
        className="md:hidden fixed bottom-20 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-lg hover:bg-[#15803D] active:scale-95 transition-transform"
      >
        <Plus className="h-7 w-7" />
      </button>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Primary"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm pb-safe"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'text-[#16A34A] bg-[#16A34A]/8'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <QuickAddModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  );
}
