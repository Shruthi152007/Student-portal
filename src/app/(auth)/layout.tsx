import { ShieldCheck, BookOpen, Smartphone } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { Alert } from '@/components/ui/Alert';
import { hasSupabaseEnv } from '@/lib/supabase/env';

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const configured = hasSupabaseEnv();

  const highlights = [
    {
      icon: ShieldCheck,
      title: 'Private & Protected',
      text: 'Row Level Security ensures your academic records belong exclusively to you.',
    },
    {
      icon: BookOpen,
      title: 'Organized Profile Data',
      text: 'Keep your register number, department, college, and contact details updated anytime.',
    },
    {
      icon: Smartphone,
      title: 'Mobile Ready',
      text: 'Clean, responsive design that works smoothly on phones, tablets, and desktops.',
    },
  ];

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Brand Panel (Desktop) */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-sky-600 via-sky-500 to-blue-700 px-10 py-12 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:px-14">
        {/* Decorative background rings */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-20 h-96 w-96 rounded-full bg-blue-900/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Logo href="/" size="lg" inverted />
        </div>

        <div className="relative z-10 my-10 space-y-8">
          <div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
              Your Academic Hub, Simplified &amp; Secure.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-sky-100 xl:text-base">
              Register your student account, sign in securely, and manage all your personal
              and academic details backed by Supabase.
            </p>
          </div>

          <ul className="space-y-5">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
                    <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-sky-100">
                      {item.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-sky-100/80">
          Secured with Supabase Authentication &amp; PostgreSQL RLS
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-col items-center justify-center bg-gradient-to-b from-sky-50/80 via-[#f4f9ff] to-white px-4 py-10 sm:px-6 lg:col-span-7 lg:px-10">
        <div className="mb-7 lg:hidden">
          <Logo href="/" size="lg" />
        </div>

        <div className="w-full max-w-lg">
          {!configured ? (
            <div className="mb-5">
              <Alert variant="warning" title="Supabase setup required">
                Add <code className="rounded bg-amber-100 px-1 py-0.5 text-xs font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 text-xs font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{' '}
                in <code className="rounded bg-amber-100 px-1 py-0.5 text-xs font-mono">.env.local</code> before signing in.
              </Alert>
            </div>
          ) : null}

          {children}
        </div>
      </main>
    </div>
  );
}
