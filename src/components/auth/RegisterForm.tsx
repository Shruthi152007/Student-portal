'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Hash,
  Mail,
  Lock,
  Building2,
  Calendar,
  UserPlus,
  MailCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { registerSchema, type RegisterInput } from '@/lib/validation';
import { DEPARTMENTS, YEARS_OF_STUDY } from '@/lib/constants';
import { getReadableAuthError, getSiteUrl } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';

type FieldKey = keyof RegisterInput;

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();

  const [values, setValues] = useState<RegisterInput>({
    fullName: '',
    registerNumber: '',
    email: '',
    department: '',
    yearOfStudy: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  function updateField<K extends FieldKey>(key: K, value: RegisterInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      const errors: Partial<Record<FieldKey, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldKey;
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/dashboard`,
          data: {
            full_name: parsed.data.fullName,
            register_number: parsed.data.registerNumber.toUpperCase(),
            department: parsed.data.department,
            year_of_study: parsed.data.yearOfStudy,
          },
        },
      });

      if (error) {
        setFormError(getReadableAuthError(error));
        return;
      }

      // If email confirmation is disabled in Supabase, session is active immediately
      if (data.session && data.user) {
        // Ensure a student record exists even if the DB trigger wasn't executed yet
        const { data: existing } = await supabase
          .from('students')
          .select('id')
          .eq('user_id', data.user.id)
          .limit(1);

        if (!existing || existing.length === 0) {
          await supabase.from('students').insert({
            user_id: data.user.id,
            full_name: parsed.data.fullName,
            register_number: parsed.data.registerNumber.toUpperCase(),
            email: parsed.data.email,
            department: parsed.data.department,
            year_of_study: parsed.data.yearOfStudy,
          });
        }

        toast.success('Registration successful!', 'Welcome to your student dashboard.');
        router.push('/dashboard');
        router.refresh();
        return;
      }

      // Email confirmation required
      setConfirmationEmail(parsed.data.email);
      toast.success('Verification email sent', 'Please check your inbox to activate your account.');
    } catch (err) {
      setFormError(getReadableAuthError(err));
    } finally {
      setIsLoading(false);
    }
  }

  if (confirmationEmail) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
          <MailCheck className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Check Your Email
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          We&apos;ve sent a verification link to{' '}
          <span className="font-semibold text-slate-900">{confirmationEmail}</span>. Click the
          link in your inbox to activate your account, then sign in to complete your profile.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700"
          >
            Go to Student Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-card sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          New Student Registration
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Create your account to securely manage your academic and personal details.
        </p>
      </div>

      {formError ? (
        <Alert variant="error" className="mb-5">
          {formError}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Student Name"
            name="fullName"
            placeholder="e.g. Ananya Sharma"
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            error={fieldErrors.fullName}
            leftIcon={<User className="h-4 w-4" />}
            required
          />

          <Input
            label="Register Number"
            name="registerNumber"
            placeholder="e.g. 2026CSE042"
            value={values.registerNumber}
            onChange={(e) => updateField('registerNumber', e.target.value)}
            error={fieldErrors.registerNumber}
            leftIcon={<Hash className="h-4 w-4" />}
            required
          />
        </div>

        <Input
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="student@college.edu"
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          required
        />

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
            name="yearOfStudy"
            placeholder="Select year"
            options={YEARS_OF_STUDY}
            value={values.yearOfStudy}
            onChange={(e) => updateField('yearOfStudy', e.target.value)}
            error={fieldErrors.yearOfStudy}
            leftIcon={<Calendar className="h-4 w-4" />}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Min 8 chars & a number"
            value={values.password}
            onChange={(e) => updateField('password', e.target.value)}
            error={fieldErrors.password}
            leftIcon={<Lock className="h-4 w-4" />}
            required
          />

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter password"
            value={values.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            error={fieldErrors.confirmPassword}
            leftIcon={<Lock className="h-4 w-4" />}
            required
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          isLoading={isLoading}
          leftIcon={<UserPlus className="h-4 w-4" />}
        >
          Register Account
        </Button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-semibold text-sky-600 transition hover:text-sky-700 hover:underline"
        >
          Sign in here
        </Link>
      </div>
    </div>
  );
}
