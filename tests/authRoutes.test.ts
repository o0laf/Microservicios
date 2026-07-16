import request from "supertest";
import app from "../src/app";
import { JwtService } from "../src/services/JwtService";
import { User } from "../src/types/User";

const mockUser: User = { id: 1, email: "test@mail.com", role: "USER" };

describe("GET /api/auth/profile", () => {
  it("debe devolver 401 si no se envía token", async () => {
    const res = await request(app).get("/api/auth/profile");
    expect(res.status).toBe(401);
  });

  it("debe devolver 401 si el token es inválido", async () => {
    const res = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", "Bearer token-invalido");
    expect(res.status).toBe(401);
  });

  it("debe devolver los datos del usuario si el token es válido", async () => {
    const token = JwtService.generateToken(mockUser);

    const res = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: mockUser.id,
      email: mockUser.email,
      role: mockUser.role,
    });
  });
});
