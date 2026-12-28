import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { StudentForm } from '@/components/dashboard/StudentForm';

export const metadata: Metadata = {
  title: 'Edit Profile',
};

export const dynamic = 'force-dynamic';

interface EditStudentPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function EditStudentPage({ searchParams }: EditStudentPageProps) {
  const { id } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  let student = null;

  if (id) {
    const { data } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();
    student = data;
  }

  if (!student) {
    const { data } = await supabase
      .from('students')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();
    student = data;
  }

  const meta = user.user_metadata ?? {};

  return (
    <StudentForm
      mode={student ? 'edit' : 'create'}
      userId={user.id}
      initialStudent={student}
      defaultValues={
        student
          ? undefined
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
