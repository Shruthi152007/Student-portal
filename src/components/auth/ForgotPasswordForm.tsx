'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, Send, MailCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { forgotPasswordSchema } from '@/lib/validation';
import { getReadableAuthError, getSiteUrl } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldError(undefined);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message);
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
      });

      if (error) {
        setFormError(getReadableAuthError(error));
        return;
      }

      setSentTo(parsed.data.email);
    } catch (err) {
      setFormError(getReadableAuthError(err));
    } finally {
      setIsLoading(false);
    }
  }

  if (sentTo) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
          <MailCheck className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Reset Link Sent</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          If an account exists for <span className="font-semibold text-slate-900">{sentTo}</span>,
          you will receive a password reset link shortly. Open the link to choose a new password.
        </p>
        <div className="mt-6">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-card sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Forgot Password?</h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter the email address associated with your student account and we&apos;ll send you a
          password reset link.
        </p>
      </div>

      {formError ? (
        <Alert variant="error" className="mb-5">
          {formError}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="student@college.edu"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldError) setFieldError(undefined);
          }}
          error={fieldError}
          leftIcon={<Mail className="h-4 w-4" />}
          required
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isLoading}
          leftIcon={<Send className="h-4 w-4" />}
        >
          Send Reset Link
        </Button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 transition hover:text-sky-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Student Login
        </Link>
      </div>
    </div>
  );
}
