# EduPortal — Student Login & Data Management Website

A modern, responsive Student Login and Data Management Website built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Features

- **Secure Student Authentication (Supabase Auth)**
  - Login page (`/login`) with Email, Password, show/hide password toggle, **New Student Registration**, and **Forgot Password** links.
  - Registration page (`/register`) with Student Name, Register Number, Email Address, Password, Confirm Password, Department, and Year of Study.
  - Forgot Password (`/forgot-password`) and Reset Password (`/reset-password`) flow via email recovery link.
  - Email verification & auth callback route (`/auth/callback`).
  - Route protection via both Next.js Middleware (`src/middleware.ts`) and Server Component auth checks (`src/app/dashboard/layout.tsx`).
- **Student Dashboard (`/dashboard`)**
  - Personalized welcome message with student name.
  - Profile completion progress tracker and live record count.
  - Student profile information summary card.
  - Quick actions: **Add Student Details**, **View My Details**, **Edit Profile**, and **Logout**.
- **Student Data Management (Full CRUD with Supabase PostgreSQL)**
  - **Create** (`/dashboard/add`): Enter all 10 required fields (Full Name, Register Number, Date of Birth, Gender, Email, Phone Number, Department, Year of Study, College Name, Address) with Zod validation.
  - **Read** (`/dashboard/details`): View complete stored student record(s) with timestamps.
  - **Update** (`/dashboard/edit`): Edit and update existing student details with **Save** and **Update** controls.
  - **Delete**: Safely delete student records with a confirmation modal dialog.
- **Database Security**
  - Row Level Security (RLS) enabled on `public.students`.
  - Policies ensure authenticated students can only `SELECT`, `INSERT`, `UPDATE`, and `DELETE` rows where `auth.uid() = user_id`.
  - Zero service-role keys exposed in frontend code.
- **Modern Responsive UI**
  - Clean light-blue and white theme designed for students.
  - Responsive sidebar drawer for mobile and fixed sidebar for desktop.
  - Toast notifications, inline alerts, and accessible form error messages.

---

## Project Structure

```text
├── .env.example                 # Template for environment variables
├── supabase/
│   └── schema.sql               # SQL script: students table, RLS policies & triggers
└── src/
    ├── middleware.ts            # Session refresh & /dashboard route protection
    ├── types/
    │   └── database.ts          # TypeScript types for Supabase tables
    ├── lib/
    │   ├── constants.ts         # Departments, Years of Study, Gender options
    │   ├── utils.ts             # Formatting, initials, completion, error helpers
    │   ├── validation.ts        # Zod validation schemas for all forms
    │   └── supabase/
    │       ├── env.ts           # Safe env check helper
    │       ├── client.ts        # Browser Supabase client
    │       ├── server.ts        # Server Component / Route Handler client
    │       └── middleware.ts    # Middleware session refresh utility
    ├── app/
    │   ├── layout.tsx           # Root layout + Inter font + ToastProvider
    │   ├── page.tsx             # Landing page
    │   ├── not-found.tsx        # 404 page
    │   ├── auth/callback/route.ts
    │   ├── (auth)/
    │   │   ├── layout.tsx       # Split-screen auth layout
    │   │   ├── login/page.tsx
    │   │   ├── register/page.tsx
    │   │   ├── forgot-password/page.tsx
    │   │   └── reset-password/page.tsx
    │   └── dashboard/
    │       ├── layout.tsx       # Protected server layout + DashboardShell
    │       ├── page.tsx         # Student Dashboard overview
    │       ├── add/page.tsx     # Add Student Details form
    │       ├── details/page.tsx # View My Details (+ Delete)
    │       └── edit/page.tsx    # Edit Profile & Student Details
    └── components/
        ├── layout/Logo.tsx
        ├── ui/                  # Alert, Button, Card, ConfirmModal, Input, Select, Textarea, Toast
        ├── auth/                # LoginForm, RegisterForm, ForgotPasswordForm, ResetPasswordForm
        └── dashboard/           # DashboardShell, DashboardOverview, StudentDetailsView, StudentForm
```

---

## Prerequisites

- **Node.js** 18.18+ or 20+ LTS ([download from nodejs.org](https://nodejs.org/))
- A free **Supabase** account ([supabase.com](https://supabase.com/))

---

## Step-by-Step Supabase & Local Setup

### 1. Create a Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Click **New Project**.
3. Choose your organization, enter a project name (e.g. `student-portal`), set a strong database password, select a region close to you, and click **Create new project**.
4. Wait 1–2 minutes for the database to finish provisioning.

### 2. Run the SQL Schema & RLS Policies

1. In your Supabase project dashboard, open **SQL Editor** from the left sidebar.
2. Click **New query**.
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and paste it into the editor.
4. Click **Run**.
5. Verify in **Table Editor** that the `students` table exists with RLS enabled (shield icon active).

What this SQL creates:
- `public.students` table with `id`, `user_id`, `full_name`, `register_number`, `date_of_birth`, `gender`, `email`, `phone_number`, `department`, `year_of_study`, `college_name`, `address`, `created_at`, and `updated_at`.
- Row Level Security (RLS) policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE` scoped to `auth.uid() = user_id`.
- An automatic `updated_at` timestamp trigger.
- A `handle_new_user` trigger on `auth.users` that automatically creates a student's initial record from their registration form metadata (so it works seamlessly even when email confirmation is enabled).

### 3. Configure Supabase Authentication URLs

1. In Supabase Dashboard, go to **Authentication → URL Configuration**.
2. Set **Site URL** to:
   ```text
   http://localhost:3000
   ```
3. Under **Redirect URLs**, add:
   ```text
   http://localhost:3000/auth/callback
   http://localhost:3000/reset-password
   ```
4. Click **Save**.

*(Tip for local testing: Under **Authentication → Providers → Email**, you can temporarily toggle off **Confirm email** if you want students to land on the dashboard immediately upon registration without clicking an email link first. For production, keep email confirmation enabled.)*

### 4. Copy Your API Keys into `.env.local`

1. In Supabase Dashboard, go to **Project Settings → API** (or **API Keys**).
2. Copy your **Project URL** and your public **`anon` key** (called **Publishable key** in newer dashboards).
   > **Security note:** NEVER copy or expose the `service_role` / secret key in `.env.local` with a `NEXT_PUBLIC_` prefix or anywhere in frontend code.
3. In the project root, copy `.env.example` to `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
4. Fill in `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

### 5. Install Dependencies & Run the App

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Run the production build locally |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint checks |

---

## Security Checklist

- `.env.local` is ignored by `.gitignore` and never committed to source control.
- Only `NEXT_PUBLIC_SUPABASE_URL` and the public `NEXT_PUBLIC_SUPABASE_ANON_KEY` are used in client code.
- No `service_role` key is used anywhere in this repository.
- All `/dashboard/*` routes are protected by both `src/middleware.ts` and `src/app/dashboard/layout.tsx` using `supabase.auth.getUser()`.
- Supabase RLS enforces strict per-user data isolation at the PostgreSQL database level.
