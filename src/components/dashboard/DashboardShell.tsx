'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UserPlus,
  FileText,
  PencilLine,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { createClient } from '@/lib/supabase/client';
import { cn, getInitials, getReadableAuthError } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

interface DashboardShellProps {
  children: React.ReactNode;
  studentName: string;
  studentEmail: string;
  registerNumber?: string | null;
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/add', label: 'Add Student Details', icon: UserPlus },
  { href: '/dashboard/details', label: 'View My Details', icon: FileText },
  { href: '/dashboard/edit', label: 'Edit Profile', icon: PencilLine },
];

export function DashboardShell({
  children,
  studentName,
  studentEmail,
  registerNumber,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error('Logout failed', getReadableAuthError(error));
        return;
      }
      toast.info('Signed out', 'You have been logged out safely.');
      router.push('/login');
      router.refresh();
    } catch (err) {
      toast.error('Logout failed', getReadableAuthError(err));
    } finally {
      setLoggingOut(false);
    }
  }

  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  }

  const initials = getInitials(studentName);
  const displayRegNo =
    registerNumber && !registerNumber.startsWith('PENDING-') ? registerNumber : null;

  return (
    <div className="min-h-screen bg-[#f4f9ff]">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar (Fixed on Desktop, Drawer on Mobile) */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sky-100 bg-white transition-transform duration-200 ease-out lg:translate-x-0',
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-sky-100 px-6">
          <Logo href="/dashboard" size="md" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-50 hover:text-slate-700 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6" aria-label="Dashboard navigation">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Student Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-sky-700'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      active ? 'text-sky-600' : 'text-slate-400 group-hover:text-sky-600'
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {active ? <ChevronRight className="h-4 w-4 text-sky-500" aria-hidden="true" /> : null}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Student Summary & Logout */}
        <div className="border-t border-sky-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-sky-50/70 p-3 ring-1 ring-sky-100">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-sm font-bold text-white shadow-sm">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{studentName}</p>
              <p className="truncate text-xs text-slate-500">{displayRegNo ?? studentEmail}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{loggingOut ? 'Logging out…' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-72">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sky-100 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-sky-50 hover:text-sky-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {navItems.find((n) => isActive(n.href))?.label ?? 'Student Portal'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-slate-800">{studentName}</p>
              <p className="text-[11px] text-slate-500">{studentEmail}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
