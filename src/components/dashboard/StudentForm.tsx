'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Save,
  RefreshCw,
  Trash2,
  ArrowLeft,
  User,
  Hash,
  Calendar,
  Mail,
  Phone,
  Building2,
  GraduationCap,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { DEPARTMENTS, GENDER_OPTIONS, YEARS_OF_STUDY } from '@/lib/constants';
import { studentFormSchema, type StudentFormInput } from '@/lib/validation';
import type { GenderOption, Student } from '@/types/database';
import { getReadableAuthError } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/Toast';

interface StudentFormProps {
  mode: 'create' | 'edit';
  userId: string;
  initialStudent?: Student | null;
  defaultValues?: Partial<{
    full_name: string;
    register_number: string;
    email: string;
    department: string;
    year_of_study: string;
  }>;
  existingProfileId?: string | null;
}

type FormState = {
  full_name: string;
  register_number: string;
  date_of_birth: string;
  gender: string;
  email: string;
  phone_number: string;
  department: string;
  year_of_study: string;
  college_name: string;
  address: string;
};

type FieldKey = keyof FormState;

export function StudentForm({
  mode,
  userId,
  initialStudent,
  defaultValues,
  existingProfileId,
}: StudentFormProps) {
  const router = useRouter();
  const toast = useToast();

  const isEditing = mode === 'edit' && Boolean(initialStudent);

  const [values, setValues] = useState<FormState>({
    full_name: initialStudent?.full_name ?? defaultValues?.full_name ?? '',
    register_number:
      initialStudent?.register_number && !initialStudent.register_number.startsWith('PENDING-')
        ? initialStudent.register_number
        : defaultValues?.register_number ?? '',
    date_of_birth: initialStudent?.date_of_birth ?? '',
    gender: initialStudent?.gender ?? '',
    email: initialStudent?.email ?? defaultValues?.email ?? '',
    phone_number: initialStudent?.phone_number ?? '',
    department: initialStudent?.department ?? defaultValues?.department ?? '',
    year_of_study: initialStudent?.year_of_study ?? defaultValues?.year_of_study ?? '',
    college_name: initialStudent?.college_name ?? '',
    address: initialStudent?.address ?? '',
  });

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<'save' | 'update' | 'delete' | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  function updateField(key: FieldKey, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (successMessage) setSuccessMessage(null);
  }

  function validate(): StudentFormInput | null {
    setFormError(null);
    setSuccessMessage(null);
    setFieldErrors({});

    const parsed = studentFormSchema.safeParse(values);
    if (!parsed.success) {
      const errors: Partial<Record<FieldKey, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldKey;
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      setFormError('Please correct the highlighted fields before continuing.');
      return null;
    }

    return parsed.data;
  }

  async function handleSave() {
    const valid = validate();
    if (!valid) return;

    setActiveAction('save');
    try {
      const supabase = createClient();
      const { error } = await supabase.from('students').insert({
        user_id: userId,
        full_name: valid.full_name,
        register_number: valid.register_number.toUpperCase(),
        date_of_birth: valid.date_of_birth,
        gender: valid.gender as GenderOption,
        email: valid.email,
        phone_number: valid.phone_number,
        department: valid.department,
        year_of_study: valid.year_of_study,
        college_name: valid.college_name,
        address: valid.address,
      });

      if (error) {
        setFormError(getReadableAuthError(error));
        return;
      }

      const msg = 'Student details saved successfully to Supabase.';
      setSuccessMessage(msg);
      toast.success('Details Saved', msg);
      router.push('/dashboard/details');
      router.refresh();
    } catch (err) {
      setFormError(getReadableAuthError(err));
    } finally {
      setActiveAction(null);
    }
  }

  async function handleUpdate() {
    if (!initialStudent) return;
    const valid = validate();
    if (!valid) return;

    setActiveAction('update');
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('students')
        .update({
          full_name: valid.full_name,
          register_number: valid.register_number.toUpperCase(),
          date_of_birth: valid.date_of_birth,
          gender: valid.gender as GenderOption,
          email: valid.email,
          phone_number: valid.phone_number,
          department: valid.department,
          year_of_study: valid.year_of_study,
          college_name: valid.college_name,
          address: valid.address,
        })
        .eq('id', initialStudent.id)
        .eq('user_id', userId);

      if (error) {
        setFormError(getReadableAuthError(error));
        return;
      }

      const msg = 'Student details updated successfully.';
      setSuccessMessage(msg);
      toast.success('Profile Updated', msg);
      router.refresh();
    } catch (err) {
      setFormError(getReadableAuthError(err));
    } finally {
      setActiveAction(null);
    }
  }

  async function handleDelete() {
    if (!initialStudent) return;
    setActiveAction('delete');
    setFormError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', initialStudent.id)
        .eq('user_id', userId);

      if (error) {
        setFormError(getReadableAuthError(error));
        return;
      }

      toast.success('Record Deleted', 'Your student record has been removed.');
      setDeleteModalOpen(false);
      router.push('/dashboard/details');
      router.refresh();
    } catch (err) {
      setFormError(getReadableAuthError(err));
    } finally {
      setActiveAction(null);
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isEditing) {
      void handleUpdate();
    } else {
      void handleSave();
    }
  }

  const isBusy = activeAction !== null;

  return (
    <div className="space-y-5 animate-fade-in">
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
            {isEditing ? 'Edit Student Details' : 'Add Student Details'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEditing
              ? 'Update your stored personal and academic record in Supabase.'
              : 'Fill out the form below to save your student details to Supabase.'}
          </p>
        </div>

        {isEditing ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteModalOpen(true)}
            disabled={isBusy}
            leftIcon={<Trash2 className="h-4 w-4 text-rose-500" />}
            className="text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            Delete Record
          </Button>
        ) : null}
      </div>

      {!isEditing && existingProfileId ? (
        <Alert variant="info" title="Existing student profile detected">
          You already have a student record saved. Submitting here will create an additional
          record with a different register number. To modify your current profile instead,{' '}
          <Link
            href={`/dashboard/edit?id=${existingProfileId}`}
            className="font-semibold underline hover:text-sky-700"
          >
            open Edit Profile
          </Link>
          .
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Student Information Form</CardTitle>
          <CardDescription>
            Fields marked with <span className="text-rose-500">*</span> are required.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {formError ? (
            <Alert variant="error" className="mb-5">
              {formError}
            </Alert>
          ) : null}

          {successMessage ? (
            <Alert variant="success" className="mb-5" title="Success">
              {successMessage}
            </Alert>
          ) : null}

          <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
            {/* Personal Details */}
            <div>
              <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-sky-700">
                Personal Information
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  name="full_name"
                  placeholder="Enter your full name"
                  value={values.full_name}
                  onChange={(e) => updateField('full_name', e.target.value)}
                  error={fieldErrors.full_name}
                  leftIcon={<User className="h-4 w-4" />}
                  required
                />

                <Input
                  label="Register Number"
                  name="register_number"
                  placeholder="e.g. 2026CSE042"
                  value={values.register_number}
                  onChange={(e) => updateField('register_number', e.target.value)}
                  error={fieldErrors.register_number}
                  leftIcon={<Hash className="h-4 w-4" />}
                  required
                />

                <Input
                  label="Date of Birth"
                  name="date_of_birth"
                  type="date"
                  value={values.date_of_birth}
                  onChange={(e) => updateField('date_of_birth', e.target.value)}
                  error={fieldErrors.date_of_birth}
                  leftIcon={<Calendar className="h-4 w-4" />}
                  required
                />

                <Select
                  label="Gender"
                  name="gender"
                  placeholder="Select gender"
                  options={GENDER_OPTIONS}
                  value={values.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                  error={fieldErrors.gender}
                  required
                />
              </div>
            </div>

            {/* Contact Details */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-sky-700">
                Contact Information
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="student@college.edu"
                  value={values.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  error={fieldErrors.email}
                  leftIcon={<Mail className="h-4 w-4" />}
                  required
                />

                <Input
                  label="Phone Number"
                  name="phone_number"
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={values.phone_number}
                  onChange={(e) => updateField('phone_number', e.target.value)}
                  error={fieldErrors.phone_number}
                  leftIcon={<Phone className="h-4 w-4" />}
                  required
                />
              </div>
            </div>

            {/* Academic Details */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-sky-700">
                Academic Information
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Department"
                  name="department"
                  placeholder="Select department"
                  options={DEPARTMENTS}
                  value={values.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  error={fieldErrors.department}
                  leftIcon={<Building2 className="h-4 w-4" />}
                  required
                />

                <Select
                  label="Year of Study"
                  name="year_of_study"
                  placeholder="Select year of study"
                  options={YEARS_OF_STUDY}
                  value={values.year_of_study}
                  onChange={(e) => updateField('year_of_study', e.target.value)}
                  error={fieldErrors.year_of_study}
                  leftIcon={<Calendar className="h-4 w-4" />}
                  required
                />

                <div className="sm:col-span-2">
                  <Input
                    label="College Name"
                    name="college_name"
                    placeholder="Enter your college or university name"
                    value={values.college_name}
                    onChange={(e) => updateField('college_name', e.target.value)}
                    error={fieldErrors.college_name}
                    leftIcon={<GraduationCap className="h-4 w-4" />}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <Textarea
                    label="Address"
                    name="address"
                    rows={3}
                    placeholder="Street address, city, state, postal code"
                    value={values.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    error={fieldErrors.address}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons: Save & Update */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/dashboard/details"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </Link>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button
                  type={isEditing ? 'button' : 'submit'}
                  variant={isEditing ? 'outline' : 'primary'}
                  onClick={isEditing ? handleSave : undefined}
                  isLoading={activeAction === 'save'}
                  disabled={isBusy}
                  leftIcon={<Save className="h-4 w-4" />}
                  title={isEditing ? 'Save as a new student record' : 'Save student details'}
                >
                  {isEditing ? 'Save as New' : 'Save Details'}
                </Button>

                <Button
                  type={isEditing ? 'submit' : 'button'}
                  variant={isEditing ? 'primary' : 'secondary'}
                  onClick={isEditing ? undefined : handleUpdate}
                  isLoading={activeAction === 'update'}
                  disabled={isBusy || !isEditing}
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  title={
                    isEditing
                      ? 'Update this student record'
                      : 'Available when editing an existing record'
                  }
                >
                  Update Details
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Student Record?"
        description="This will permanently remove this student record from Supabase. You can always add a new record later."
        confirmLabel="Yes, Delete"
        isLoading={activeAction === 'delete'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
