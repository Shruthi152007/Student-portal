import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Student Login',
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[460px] animate-pulse rounded-2xl border border-sky-100 bg-white/80 p-8 shadow-card" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
