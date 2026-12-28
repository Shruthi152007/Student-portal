import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { DashboardShell } from '@/components/dashboard/DashboardShell';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (!hasSupabaseEnv()) {
    redirect('/login?error=missing_config');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Defense-in-depth auth guard in addition to middleware.ts
  if (!user) {
    redirect('/login');
  }

  // Fetch the student's primary profile row for header/sidebar display
  const { data: primaryStudent } = await supabase
    .from('students')
    .select('full_name, register_number')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  const metadataName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : null;

  const fallbackName = user.email?.split('@')[0] ?? 'Student';
  const studentName = primaryStudent?.full_name || metadataName || fallbackName;
  const studentEmail = user.email ?? '';
  const registerNumber =
    primaryStudent?.register_number ??
    (typeof user.user_metadata?.register_number === 'string'
      ? user.user_metadata.register_number
      : null);

  return (
    <DashboardShell
      studentName={studentName}
      studentEmail={studentEmail}
      registerNumber={registerNumber}
    >
      {children}
    </DashboardShell>
  );
}
