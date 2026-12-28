import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';

export const metadata: Metadata = {
  title: 'Student Dashboard',
};

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: students, error } = await supabase
    .from('students')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });

  const primaryStudent = students && students.length > 0 ? students[0] : null;
  const totalRecords = students?.length ?? 0;

  const metadataName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : null;

  const studentName =
    primaryStudent?.full_name || metadataName || user.email?.split('@')[0] || 'Student';

  return (
    <DashboardOverview
      studentName={studentName}
      studentEmail={user.email ?? ''}
      primaryStudent={primaryStudent}
      totalRecords={totalRecords}
      dbError={error ? error.message : null}
    />
  );
}
