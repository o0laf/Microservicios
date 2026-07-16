import jwt, {
  JsonWebTokenError,
  TokenExpiredError,
  SignOptions,
} from "jsonwebtoken";
import { User } from "../types/User";
import { JwtPayload } from "../types/JwtPayload";

const JWT_SECRET: string = process.env.JWT_SECRET || "super-secreto-cambiame-en-produccion";
const JWT_EXPIRES_IN: SignOptions["expiresIn"] = "1h";

/**
 * Error custom para poder identificar en los controllers/tests
 * qué tipo de problema tuvo la validación del token.
 */
export class InvalidTokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidTokenError";
  }
}

export class JwtService {
  /**
   * Genera un JWT firmado a partir de los datos "públicos" del usuario.
   * IMPORTANTE: nunca se incluye la contraseña ni otros datos sensibles.
   */
  static generateToken(user: User): string {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
  }

  /**
   * Verifica el token: chequea la firma (que haya sido firmado con
   * nuestra JWT_SECRET) y que no esté vencido.
   * Si algo falla, lanza un InvalidTokenError.
   */
  static verifyToken(token: string): JwtPayload {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      return decoded as JwtPayload;
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new InvalidTokenError("El token expiró");
      }
      if (error instanceof JsonWebTokenError) {
        throw new InvalidTokenError("El token es inválido");
      }
      throw new InvalidTokenError("No se pudo verificar el token");
    }
  }

  /**
   * Decodifica el token SIN validar la firma ni la expiración.
   * Sirve para leer la información contenida (id, email, role, exp),
   * pero NO garantiza que el token sea auténtico ni que esté vigente.
   * Devuelve null si el token está mal formado.
   */
  static decodeToken(token: string): JwtPayload | null {
    const decoded = jwt.decode(token);

    if (!decoded || typeof decoded === "string") {
      return null;
    }

    return decoded as JwtPayload;
  }
}
