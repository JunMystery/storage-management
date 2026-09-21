export type EmployeeGender = 'male' | 'female' | 'other';

export interface EmployeeProfile {
  id?: string;
  user_id: string;
  employee_code?: string;
  job_title?: string;
  phone_number?: string;
  avatar_url?: string;
  gender?: EmployeeGender;
  date_of_birth?: string;
  address?: string;
  joined_date?: string;
  bio?: string;
  created_at?: string;
  updated_at?: string;

  // Enriched fields
  full_name?: string;
  username?: string;
  email?: string;
  role?: string;
  department_id?: string;
  department_code?: string;
  department_name?: string;
  is_active?: boolean;
}

export interface UpdateEmployeeProfilePayload {
  full_name: string;
  email: string;
  phone_number?: string;
  address?: string;
  gender?: EmployeeGender;
  date_of_birth?: string;
  bio?: string;
  avatar_url?: string;
  employee_code?: string;
  job_title?: string;
  department_id?: string;
  joined_date?: string;
}
