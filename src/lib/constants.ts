import type { GenderOption } from '@/types/database';

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical & Electronics',
  'Mechanical Engineering',
  'Civil Engineering',
  'Artificial Intelligence & Data Science',
  'Biotechnology',
  'Business Administration',
  'Mathematics & Computing',
  'Physics',
  'Other',
] as const;

export const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Postgraduate - 1st Year',
  'Postgraduate - 2nd Year',
] as const;

export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Non-Binary',
  'Prefer not to say',
] as const satisfies readonly [GenderOption, ...GenderOption[]];

export const APP_NAME = 'EduPortal';
export const APP_TAGLINE = 'Student Login & Data Management System';
