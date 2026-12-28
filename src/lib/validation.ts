import { z } from 'zod';
import { GENDER_OPTIONS } from '@/lib/constants';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Student name must be at least 2 characters.')
      .max(100, 'Student name must be under 100 characters.'),
    registerNumber: z
      .string()
      .trim()
      .min(3, 'Register number must be at least 3 characters.')
      .max(40, 'Register number must be under 40 characters.')
      .regex(/^[A-Za-z0-9\-/]+$/, 'Use only letters, numbers, hyphens, or slashes.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Please enter a valid email address.'),
    department: z.string().trim().min(1, 'Please select your department.'),
    yearOfStudy: z.string().trim().min(1, 'Please select your year of study.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .regex(/[A-Za-z]/, 'Password must include at least one letter.')
      .regex(/\d/, 'Password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Please enter a valid email address.'),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .regex(/[A-Za-z]/, 'Password must include at least one letter.')
      .regex(/\d/, 'Password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const studentFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(100, 'Full name must be under 100 characters.'),
  register_number: z
    .string()
    .trim()
    .min(3, 'Register number must be at least 3 characters.')
    .max(40, 'Register number must be under 40 characters.')
    .regex(/^[A-Za-z0-9\-/]+$/, 'Use only letters, numbers, hyphens, or slashes.'),
  date_of_birth: z
    .string()
    .trim()
    .min(1, 'Date of birth is required.')
    .refine((value) => {
      const date = new Date(`${value}T00:00:00`);
      if (Number.isNaN(date.getTime())) return false;
      const now = new Date();
      return date <= now && date.getFullYear() >= 1950;
    }, 'Please enter a valid date of birth.'),
  gender: z.enum(GENDER_OPTIONS, {
    errorMap: () => ({ message: 'Please select a gender.' }),
  }),
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Please enter a valid email address.'),
  phone_number: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number.')
    .max(20, 'Phone number is too long.')
    .regex(/^[+\d\s\-()]+$/, 'Phone number contains invalid characters.'),
  department: z.string().trim().min(1, 'Please select your department.'),
  year_of_study: z.string().trim().min(1, 'Please select your year of study.'),
  college_name: z
    .string()
    .trim()
    .min(2, 'College name must be at least 2 characters.')
    .max(150, 'College name must be under 150 characters.'),
  address: z
    .string()
    .trim()
    .min(5, 'Please enter your complete address.')
    .max(400, 'Address must be under 400 characters.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type StudentFormInput = z.infer<typeof studentFormSchema>;
