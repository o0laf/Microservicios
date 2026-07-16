import { Role } from "./User";

/**
 * Estructura de datos que viaja dentro del JWT.
 * iat (issued at) y exp (expiration) los agrega automáticamente
 * la librería jsonwebtoken al firmar el token.
 */
export interface JwtPayload {
  id: number;
  email: string;
  role: Role;
  iat?: number;
  exp?: number;
}
