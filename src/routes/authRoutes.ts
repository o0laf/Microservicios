import { Router, Request, Response } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { JwtService } from "../services/JwtService";
import { User } from "../types/User";

const router = Router();

/**
 * Ruta de prueba para generar un token (simula un login).
 * En un caso real esto validaría email/password contra la base de datos.
 */
router.post("/login", (req: Request, res: Response) => {
  const mockUser: User = { id: 1, email: "test@mail.com", role: "USER" };
  const token = JwtService.generateToken(mockUser);
  res.json({ token });
});

/**
 * GET /api/auth/profile
 * Ruta protegida: devuelve los datos del usuario extraídos del token.
 */
router.get("/profile", authMiddleware, (req: Request, res: Response) => {
  const { id, email, role } = req.user!;
  res.json({ id, email, role });
});

export default router;
