import jwt from "jsonwebtoken";
import { JwtService, InvalidTokenError } from "../src/services/JwtService";
import { User } from "../src/types/User";

const mockUser: User = {
  id: 1,
  email: "test@mail.com",
  role: "USER",
};

describe("JwtService", () => {
  describe("generateToken", () => {
    it("debe generar un token correctamente (string no vacío)", () => {
      const token = JwtService.generateToken(mockUser);
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
      // Un JWT tiene 3 partes separadas por punto: header.payload.signature
      expect(token.split(".")).toHaveLength(3);
    });

    it("el token generado debe contener el email del usuario", () => {
      const token = JwtService.generateToken(mockUser);
      const decoded = JwtService.decodeToken(token);
      expect(decoded?.email).toBe(mockUser.email);
    });

    it("el token generado debe contener el id del usuario", () => {
      const token = JwtService.generateToken(mockUser);
      const decoded = JwtService.decodeToken(token);
      expect(decoded?.id).toBe(mockUser.id);
    });

    it("el token generado debe tener un tiempo de expiración (exp)", () => {
      const token = JwtService.generateToken(mockUser);
      const decoded = JwtService.decodeToken(token);
      expect(decoded?.exp).toBeDefined();
      expect(decoded?.iat).toBeDefined();
      // exp debe ser posterior a iat (1 hora = 3600 segundos)
      expect(decoded!.exp! - decoded!.iat!).toBe(3600);
    });
  });

  describe("verifyToken", () => {
    it("debe verificar correctamente un token válido", () => {
      const token = JwtService.generateToken(mockUser);
      const payload = JwtService.verifyToken(token);
      expect(payload.id).toBe(mockUser.id);
      expect(payload.email).toBe(mockUser.email);
      expect(payload.role).toBe(mockUser.role);
    });

    it("debe rechazar un token modificado", () => {
      const token = JwtService.generateToken(mockUser);
      // Alteramos un caracter del payload para "romper" la firma
      const partes = token.split(".");
      const payloadAlterado = partes[1].slice(0, -1) + (partes[1].slice(-1) === "a" ? "b" : "a");
      const tokenModificado = `${partes[0]}.${payloadAlterado}.${partes[2]}`;

      expect(() => JwtService.verifyToken(tokenModificado)).toThrow(InvalidTokenError);
    });

    it("debe rechazar un token vencido", () => {
      // Generamos un token que ya expiró hace 1 segundo, firmado con la misma clave
      const secret = process.env.JWT_SECRET || "super-secreto-cambiame-en-produccion";
      const tokenVencido = jwt.sign(
        { id: 1, email: "test@mail.com", role: "USER" },
        secret,
        { expiresIn: -1 } // ya vencido
      );

      expect(() => JwtService.verifyToken(tokenVencido)).toThrow(InvalidTokenError);
      expect(() => JwtService.verifyToken(tokenVencido)).toThrow(/expir/i);
    });

    it("debe rechazar un token firmado con otra clave secreta", () => {
      const tokenOtraClave = jwt.sign(
        { id: 1, email: "test@mail.com", role: "USER" },
        "otra-clave-secreta-distinta",
        { expiresIn: "1h" }
      );

      expect(() => JwtService.verifyToken(tokenOtraClave)).toThrow(InvalidTokenError);
    });
  });

  describe("decodeToken", () => {
    it("debe decodificar el token y permitir leer su información", () => {
      const token = JwtService.generateToken(mockUser);
      const decoded = JwtService.decodeToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.id).toBe(mockUser.id);
      expect(decoded?.email).toBe(mockUser.email);
      expect(decoded?.role).toBe(mockUser.role);
      expect(decoded?.exp).toBeDefined();
    });

    it("debe devolver null si el token es inválido", () => {
      const decoded = JwtService.decodeToken("esto-no-es-un-token-valido");
      expect(decoded).toBeNull();
    });
  });
});
