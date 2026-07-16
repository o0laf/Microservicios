import { Request, Response, NextFunction } from "express";
import { JwtService, InvalidTokenError } from "../services/JwtService";
import { JwtPayload } from "../types/JwtPayload";

// Extendemos el Request de Express para poder colgar el usuario decodificado.
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * Espera un header: Authorization: Bearer <token>
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token no provisto" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = JwtService.verifyToken(token);
    req.user = payload;
    next();
  } catch (error) {
    if (error instanceof InvalidTokenError) {
      return res.status(401).json({ message: error.message });
    }
    return res.status(500).json({ message: "Error al validar el token" });
  }
}
