'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UserPlus,
  PencilLine,
  Trash2,
  Mail,
  Phone,
  Building2,
  Calendar,
  GraduationCap,
  MapPin,
  Cake,
  Hash,
  User as UserIcon,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import type { Student } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { formatDate, formatDateTime, getInitials, getReadableAuthError } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/Toast';

interface StudentDetailsViewProps {
  students: Student[];
  userId: string;
  dbError?: string | null;
}

export function StudentDetailsView({
  students: initialStudents,
  userId,
  dbError,
}: StudentDetailsViewProps) {
  const router = useRouter();
  const toast = useToast();

  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [recordToDelete, setRecordToDelete] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function confirmDelete() {
    if (!recordToDelete) return;
    setIsDeleting(true);
    setActionError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', recordToDelete.id)
        .eq('user_id', userId);

      if (error) {
        setActionError(getReadableAuthError(error));
        return;
      }

      setStudents((prev) => prev.filter((item) => item.id !== recordToDelete.id));
      toast.success('Record Deleted', 'Student record removed from Supabase.');
      setRecordToDelete(null);
      router.refresh();
    } catch (err) {
      setActionError(getReadableAuthError(err));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Student Details
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View, update, or remove your records stored securely in Supabase.
          </p>
        </div>

        <Link
          href="/dashboard/add"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add New Record</span>
        </Link>
      </div>

      {dbError ? (
        <Alert variant="error" title="Could not load student records">
          {dbError}
        </Alert>
      ) : null}

      {actionError ? (
        <Alert variant="error">{actionError}</Alert>
      ) : null}

      {students.length === 0 ? (
        <Card className="p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
            <UserIcon className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">No Records Found</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            You don&apos;t have any student records saved yet. Add your details to get started.
          </p>
          <Link
            href="/dashboard/add"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Student Details</span>
          </Link>
        </Card>
      ) : (
        <div className="space-y-6">
          {students.map((student, index) => {
            const displayRegNo = student.register_number.startsWith('PENDING-')
              ? 'Not provided'
              : student.register_number;

            const fields = [
              { label: 'Full Name', value: student.full_name, icon: UserIcon },
              { label: 'Register Number', value: displayRegNo, icon: Hash },
              { label: 'Date of Birth', value: formatDate(student.date_of_birth), icon: Cake },
              { label: 'Gender', value: student.gender || 'Not provided', icon: UserIcon },
              { label: 'Email', value: student.email, icon: Mail },
              { label: 'Phone Number', value: student.phone_number || 'Not provided', icon: Phone },
              { label: 'Department', value: student.department || 'Not provided', icon: Building2 },
              { label: 'Year of Study', value: student.year_of_study || 'Not provided', icon: Calendar },
              { label: 'College Name', value: student.college_name || 'Not provided', icon: GraduationCap },
            ];

            return (
              <Card key={student.id} className="overflow-hidden">
                <CardHeader className="flex flex-col gap-4 bg-gradient-to-r from-sky-50/90 to-white sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-base font-bold text-white shadow-sm">
                      {getInitials(student.full_name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-lg font-bold text-slate-900">
                          {student.full_name}
                        </h2>
                        {index === 0 ? (
                          <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                            Primary Profile
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-slate-500">
                        {displayRegNo} • {student.department || 'Department not set'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/edit?id=${student.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3.5 text-sm font-semibold text-sky-700 shadow-sm transition hover:bg-sky-50"
                    >
                      <PencilLine className="h-4 w-4" />
                      <span>Edit</span>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRecordToDelete(student)}
                      leftIcon={<Trash2 className="h-4 w-4 text-rose-500" />}
                      className="text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                      Delete
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {fields.map((field) => {
                      const Icon = field.icon;
                      const isMissing = field.value === 'Not provided';
                      return (
                        <div
                          key={field.label}
                          className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
                        >
                          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Icon className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                            <span>{field.label}</span>
                          </p>
                          <p
                            className={`mt-1.5 break-words text-sm ${
                              isMissing
                                ? 'italic text-slate-400'
                                : 'font-semibold text-slate-900'
                            }`}
                          >
                            {field.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                      <span>Address</span>
                    </p>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed ${
                        student.address ? 'font-medium text-slate-800' : 'italic text-slate-400'
                      }`}
                    >
                      {student.address || 'Not provided'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Created: {formatDateTime(student.created_at)}
                    </span>
                    <span>Last updated: {formatDateTime(student.updated_at)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(recordToDelete)}
        title="Delete Student Record?"
        description={`Are you sure you want to permanently delete the record for "${recordToDelete?.full_name ?? ''}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setRecordToDelete(null)}
      />
    </div>
  );
}
