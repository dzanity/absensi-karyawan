export interface User {
  id: number;
  email: string;
  role: 'employee' | 'admin';
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  photo: string | null;
  position: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: number;
  date: string;
  clock_in: string | null;
  clock_out: string | null;
  employee?: { id: number; name: string; position: string };
  created_at: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface Notification {
  id: string;
  employeeName: string;
  message: string;
  timestamp: string;
  read: boolean;
}
