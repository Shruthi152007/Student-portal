'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, KeyRound, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { resetPasswordSchema } from '@/lib/validation';
import { getReadableAuthError } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';

export function ResetPasswordForm() {
  const router = useRouter();
  const toast = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'password' | 'confirmPassword', string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      const errors: Partial<Record<'password' | 'confirmPassword', string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as 'password' | 'confirmPassword';
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (error) {
        setFormError(getReadableAuthError(error));
        return;
      }

      setDone(true);
      toast.success('Password updated!', 'You can now use your new password.');
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh();
      }, 1500);
    } catch (err) {
      setFormError(getReadableAuthError(err));
    } finally {
      setIsLoading(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Password Updated</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your password has been changed successfully. Redirecting to your dashboard…
        </p>
        <div className="mt-6">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            Open Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-card sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Set New Password</h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Choose a strong password with at least 8 characters including a letter and a number.
        </p>
      </div>

      {formError ? (
        <Alert variant="error" className="mb-5">
          {formError}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="New Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Min 8 chars & a number"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={fieldErrors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          required
        />

        <Input
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }
          }}
          error={fieldErrors.confirmPassword}
          leftIcon={<Lock className="h-4 w-4" />}
          required
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isLoading}
          leftIcon={<KeyRound className="h-4 w-4" />}
        >
          Update Password
        </Button>
      </form>
    </div>
  );
}
