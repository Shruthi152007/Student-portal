export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type GenderOption = 'Male' | 'Female' | 'Non-Binary' | 'Prefer not to say';

export type Student = {
  id: string;
  user_id: string;
  full_name: string;
  register_number: string;
  date_of_birth: string | null;
  gender: GenderOption | null;
  email: string;
  phone_number: string | null;
  department: string | null;
  year_of_study: string | null;
  college_name: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
};

export type StudentInsert = {
  id?: string;
  user_id: string;
  full_name: string;
  register_number: string;
  date_of_birth?: string | null;
  gender?: GenderOption | null;
  email: string;
  phone_number?: string | null;
  department?: string | null;
  year_of_study?: string | null;
  college_name?: string | null;
  address?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type StudentUpdate = {
  full_name?: string;
  register_number?: string;
  date_of_birth?: string | null;
  gender?: GenderOption | null;
  email?: string;
  phone_number?: string | null;
  department?: string | null;
  year_of_study?: string | null;
  college_name?: string | null;
  address?: string | null;
  updated_at?: string;
};

export type Database = {
  public: {
    Tables: {
      students: {
        Row: Student;
        Insert: StudentInsert;
        Update: StudentUpdate;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
