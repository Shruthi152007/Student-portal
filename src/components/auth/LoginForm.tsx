'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, LogIn } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { loginSchema } from '@/lib/validation';
import { getReadableAuthError } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const rawRedirect = searchParams.get('redirect') ?? '/dashboard';
  const redirectTo =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/dashboard';
  const queryError = searchParams.get('error');
  const registered = searchParams.get('registered') === 'true';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'email' | 'password', string>>>({});
  const [formError, setFormError] = useState<string | null>(
    queryError === 'auth_callback_failed'
      ? 'We could not verify your authentication link. It may have expired. Please try again.'
      : queryError === 'missing_config'
        ? 'Supabase environment variables are missing. Please configure .env.local first.'
        : null
  );
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errors: Partial<Record<'email' | 'password', string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as 'email' | 'password';
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        setFormError(getReadableAuthError(error));
        return;
      }

      toast.success('Welcome back!', 'Signed in successfully.');
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setFormError(getReadableAuthError(err));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-card sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Student Login</h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Sign in with your student email and password to access your dashboard.
        </p>
      </div>

      {registered ? (
        <Alert variant="success" className="mb-5" title="Account created!">
          Your registration succeeded. Please verify your email if required, then sign in below.
        </Alert>
      ) : null}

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
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          required
        />

        <div className="space-y-1.5">
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={fieldErrors.password}
            leftIcon={<Lock className="h-4 w-4" />}
            required
          />
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-sky-600 transition hover:text-sky-700 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          isLoading={isLoading}
          leftIcon={<LogIn className="h-4 w-4" />}
        >
          Login to Portal
        </Button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
        New student?{' '}
        <Link
          href="/register"
          className="font-semibold text-sky-600 transition hover:text-sky-700 hover:underline"
        >
          Create a student account
        </Link>
      </div>
    </div>
  );
}
