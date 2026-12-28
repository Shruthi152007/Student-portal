import Link from 'next/link';
import {
  UserPlus,
  FileText,
  PencilLine,
  Mail,
  Phone,
  Building2,
  Calendar,
  Hash,
  GraduationCap,
  MapPin,
  Cake,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  User as UserIcon,
} from 'lucide-react';
import type { Student } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { formatDate, getInitials, getProfileCompletion } from '@/lib/utils';

interface DashboardOverviewProps {
  studentName: string;
  studentEmail: string;
  primaryStudent: Student | null;
  totalRecords: number;
  dbError?: string | null;
}

export function DashboardOverview({
  studentName,
  studentEmail,
  primaryStudent,
  totalRecords,
  dbError,
}: DashboardOverviewProps) {
  const completion = getProfileCompletion(primaryStudent);
  const firstName = studentName.trim().split(/\s+/)[0] || 'Student';
  const displayRegNo =
    primaryStudent?.register_number && !primaryStudent.register_number.startsWith('PENDING-')
      ? primaryStudent.register_number
      : 'Not added yet';

  const infoItems = primaryStudent
    ? [
        { label: 'Register Number', value: displayRegNo, icon: Hash },
        { label: 'Email Address', value: primaryStudent.email || studentEmail, icon: Mail },
        { label: 'Phone Number', value: primaryStudent.phone_number || 'Not provided', icon: Phone },
        { label: 'Department', value: primaryStudent.department || 'Not provided', icon: Building2 },
        { label: 'Year of Study', value: primaryStudent.year_of_study || 'Not provided', icon: Calendar },
        { label: 'College Name', value: primaryStudent.college_name || 'Not provided', icon: GraduationCap },
        { label: 'Date of Birth', value: formatDate(primaryStudent.date_of_birth), icon: Cake },
        { label: 'Gender', value: primaryStudent.gender || 'Not provided', icon: UserIcon },
      ]
    : [];

  return (
    <div className="space-y-6 animate-fade-in">
      {dbError ? (
        <Alert variant="error" title="Database table not reachable">
          {dbError} — make sure you have executed{' '}
          <code className="rounded bg-rose-100 px-1.5 py-0.5 text-xs font-mono">
            supabase/schema.sql
          </code>{' '}
          in your Supabase SQL Editor.
        </Alert>
      ) : null}

      {/* Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-600 via-sky-500 to-blue-600 p-6 text-white shadow-lg shadow-sky-200/60 sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-blue-900/20 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold text-white ring-1 ring-white/30 backdrop-blur-sm sm:h-16 sm:w-16">
              {getInitials(studentName)}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-100">
                Student Dashboard
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back, {firstName}!
              </h1>
              <p className="mt-1.5 text-sm text-sky-100">
                {primaryStudent
                  ? `${primaryStudent.department ?? 'Student'} • ${primaryStudent.year_of_study ?? 'Profile active'}`
                  : 'Get started by adding your personal and academic details.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/add"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-sky-700 shadow-sm transition hover:bg-sky-50"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Student Details</span>
            </Link>
            <Link
              href="/dashboard/details"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm transition hover:bg-white/25"
            >
              <FileText className="h-4 w-4" />
              <span>View My Details</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats / Completion Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Profile Completion
            </p>
            {completion.percentage === 100 ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <AlertCircle className="h-5 w-5 text-sky-500" />
            )}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {completion.percentage}%
            </span>
            <span className="text-xs text-slate-500">
              {completion.completed}/{completion.total} fields
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-500"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Saved Records
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {totalRecords}
            </span>
            <span className="text-xs text-slate-500">
              {totalRecords === 1 ? 'record in database' : 'records in database'}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Protected by Supabase Row Level Security.
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Register Number
          </p>
          <p className="mt-2 truncate text-xl font-bold tracking-tight text-slate-900">
            {displayRegNo}
          </p>
          <Link
            href="/dashboard/edit"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 hover:underline"
          >
            <span>Edit Profile</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/add"
          className="group flex items-start gap-4 rounded-2xl border border-sky-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-soft"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100 transition group-hover:bg-sky-600 group-hover:text-white">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Add Student Details</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Enter and save personal, contact, and college information.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/details"
          className="group flex items-start gap-4 rounded-2xl border border-sky-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-soft"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 transition group-hover:bg-blue-600 group-hover:text-white">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">View My Details</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Inspect your complete student records stored in Supabase.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/edit"
          className="group flex items-start gap-4 rounded-2xl border border-sky-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-soft"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 ring-1 ring-cyan-100 transition group-hover:bg-cyan-600 group-hover:text-white">
            <PencilLine className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Edit Profile</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Update or remove your existing student information anytime.
            </p>
          </div>
        </Link>
      </div>

      {/* Student Profile Information Card */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Student Profile Information</CardTitle>
            <CardDescription>
              {primaryStudent
                ? 'Summary of your primary student record stored in Supabase.'
                : 'No student details record found yet.'}
            </CardDescription>
          </div>
          {primaryStudent ? (
            <Link
              href={`/dashboard/edit?id=${primaryStudent.id}`}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 text-sm font-semibold text-sky-700 transition hover:bg-sky-100"
            >
              <PencilLine className="h-4 w-4" />
              <span>Edit Profile</span>
            </Link>
          ) : null}
        </CardHeader>

        <CardContent>
          {primaryStudent ? (
            <div className="space-y-5">
              {completion.percentage < 100 ? (
                <Alert variant="info" title="Complete your student profile">
                  A few fields are still missing ({completion.missingFields.join(', ')}).{' '}
                  <Link
                    href={`/dashboard/edit?id=${primaryStudent.id}`}
                    className="font-semibold underline hover:text-sky-700"
                  >
                    Click here to update your profile
                  </Link>
                  .
                </Alert>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {infoItems.map((item) => {
                  const Icon = item.icon;
                  const isMissing =
                    item.value === 'Not provided' || item.value === 'Not added yet';
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <Icon className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                        <span>{item.label}</span>
                      </div>
                      <p
                        className={`mt-1.5 break-words text-sm font-semibold ${
                          isMissing ? 'italic text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                  <span>Address</span>
                </div>
                <p
                  className={`mt-1.5 text-sm leading-relaxed ${
                    primaryStudent.address ? 'font-medium text-slate-800' : 'italic text-slate-400'
                  }`}
                >
                  {primaryStudent.address || 'Not provided'}
                </p>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                <UserPlus className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                No Student Details Saved Yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
                Add your full name, register number, date of birth, contact info, college name,
                and address to complete your profile.
              </p>
              <Link
                href="/dashboard/add"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700"
              >
                <UserPlus className="h-4 w-4" />
                <span>Add Student Details</span>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
