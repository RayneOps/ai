export type Role = 'admin' | 'manager' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthUser extends User {
  token: string;
}
