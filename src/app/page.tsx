import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { Alert } from '@/components/ui/Alert';
import { APP_NAME } from '@/lib/constants';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const configured = hasSupabaseEnv();
  let isAuthenticated = false;

  if (configured) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  const features = [
    {
      icon: Lock,
      title: 'Secure Authentication',
      description:
        'Sign up, log in, and reset your password securely using Supabase Auth with encrypted sessions.',
    },
    {
      icon: LayoutDashboard,
      title: 'Personal Dashboard',
      description:
        'Track your profile completion, review academic info, and manage records from a clean interface.',
    },
    {
      icon: Database,
      title: 'Full Student Records',
      description:
        'Create, view, update, and delete personal and college details synced live to PostgreSQL.',
    },
    {
      icon: ShieldCheck,
      title: 'Row Level Security',
      description:
        'Protected by strict Supabase RLS policies so only you can ever view or modify your own data.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-[#f4f9ff]">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-sky-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo href="/" />
          <nav className="flex items-center gap-2.5 sm:gap-3">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:bg-sky-700"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold text-slate-700 transition hover:bg-sky-50 hover:text-sky-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:bg-sky-700"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Register</span>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-grid-light">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            {!configured ? (
              <div className="mx-auto mb-8 max-w-2xl">
                <Alert variant="warning" title="Supabase environment not configured yet">
                  Copy <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-mono">.env.example</code> to{' '}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-mono">.env.local</code>, add your
                  Supabase URL and Anon Key, and run{' '}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-mono">supabase/schema.sql</code>{' '}
                  in the Supabase SQL Editor to enable live authentication and database features.
                </Alert>
              </div>
            ) : null}

            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50/90 px-4 py-1.5 text-xs font-semibold text-sky-700 shadow-sm">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" />
                <span>Powered by Next.js, TypeScript &amp; Supabase</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Manage Your{' '}
                <span className="bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
                  Student Profile
                </span>{' '}
                in One Secure Place
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                A clean, responsive student portal for registration, secure sign-in, and managing
                personal, contact, and academic records with real-time database protection.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-7 text-base font-semibold text-white shadow-md shadow-sky-200 transition hover:bg-sky-700 sm:w-auto"
                  >
                    <span>Go to My Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-7 text-base font-semibold text-white shadow-md shadow-sky-200 transition hover:bg-sky-700 sm:w-auto"
                    >
                      <span>New Student Registration</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-white px-7 text-base font-semibold text-sky-700 shadow-sm transition hover:border-sky-300 hover:bg-sky-50 sm:w-auto"
                    >
                      <span>Student Login</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Everything Students Need
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
              Built for simplicity, privacy, and seamless access on desktop and mobile.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-sky-100 bg-white p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-soft"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100 transition group-hover:bg-sky-600 group-hover:text-white group-hover:ring-sky-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-sky-100 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 lg:px-8">
          <Logo href="/" size="sm" />
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} {APP_NAME}. Built with Next.js, Tailwind CSS &amp; Supabase.
          </p>
        </div>
      </footer>
    </div>
  );
}
