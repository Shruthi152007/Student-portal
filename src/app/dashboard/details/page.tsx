import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { StudentDetailsView } from '@/components/dashboard/StudentDetailsView';

export const metadata: Metadata = {
  title: 'View My Details',
};

export const dynamic = 'force-dynamic';

export default async function StudentDetailsPage() {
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

  return (
    <StudentDetailsView
      students={students ?? []}
      userId={user.id}
      dbError={error ? error.message : null}
    />
  );
}
