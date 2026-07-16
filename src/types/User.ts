export type Role = "USER" | "ADMIN";

export interface User {
  id: number;
  email: string;
  role: Role;
}
