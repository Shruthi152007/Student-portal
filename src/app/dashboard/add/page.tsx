import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { StudentForm } from '@/components/dashboard/StudentForm';

export const metadata: Metadata = {
  title: 'Add Student Details',
};

export const dynamic = 'force-dynamic';

export default async function AddStudentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: existing } = await supabase
    .from('students')
    .select('id')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  const meta = user.user_metadata ?? {};

  return (
    <StudentForm
      mode="create"
      userId={user.id}
      existingProfileId={existing?.id ?? null}
      defaultValues={
        existing
          ? { email: user.email ?? '' }
          : {
              full_name: typeof meta.full_name === 'string' ? meta.full_name : '',
              register_number:
                typeof meta.register_number === 'string' ? meta.register_number : '',
              email: user.email ?? '',
              department: typeof meta.department === 'string' ? meta.department : '',
              year_of_study: typeof meta.year_of_study === 'string' ? meta.year_of_study : '',
            }
      }
    />
  );
}
