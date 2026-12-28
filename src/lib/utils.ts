import type { Student } from '@/types/database';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Not provided';
  const parsed = new Date(dateString.includes('T') ? dateString : `${dateString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return 'Not provided';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name: string | null | undefined): string {
  if (!name || !name.trim()) return 'ST';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getProfileCompletion(student: Student | null): {
  completed: number;
  total: number;
  percentage: number;
  missingFields: string[];
} {
  const fields: Array<{ key: keyof Student; label: string }> = [
    { key: 'full_name', label: 'Full Name' },
    { key: 'register_number', label: 'Register Number' },
    { key: 'date_of_birth', label: 'Date of Birth' },
    { key: 'gender', label: 'Gender' },
    { key: 'email', label: 'Email' },
    { key: 'phone_number', label: 'Phone Number' },
    { key: 'department', label: 'Department' },
    { key: 'year_of_study', label: 'Year of Study' },
    { key: 'college_name', label: 'College Name' },
    { key: 'address', label: 'Address' },
  ];

  if (!student) {
    return {
      completed: 0,
      total: fields.length,
      percentage: 0,
      missingFields: fields.map((f) => f.label),
    };
  }

  const missingFields = fields
    .filter(({ key }) => {
      const value = student[key];
      if (!value) return true;
      if (key === 'register_number' && String(value).startsWith('PENDING-')) return true;
      return String(value).trim().length === 0;
    })
    .map((f) => f.label);

  const completed = fields.length - missingFields.length;
  const percentage = Math.round((completed / fields.length) * 100);

  return {
    completed,
    total: fields.length,
    percentage,
    missingFields,
  };
}

export function getReadableAuthError(error: unknown): string {
  if (!error) return 'An unexpected error occurred. Please try again.';

  const message =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === 'object' && 'message' in error && typeof error.message === 'string'
          ? error.message
          : 'An unexpected error occurred. Please try again.';

  const lower = message.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email address or password. Please check your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before signing in. Check your inbox for the confirmation link.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email address already exists. Please sign in instead.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.';
  }
  if (lower.includes('rate limit')) {
    return 'Too many requests. Please wait a moment before trying again.';
  }
  if (lower.includes('idx_students_user_register_number') || lower.includes('duplicate key')) {
    return 'A student record with this register number already exists in your account.';
  }

  return message;
}

export function getSiteUrl(): string {
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000';
}
