/**
 * ------------------------------------------------------------
 * AUTH-3 — As portas da identidade
 * ------------------------------------------------------------
 * Rotas públicas de registro e login, e rota autenticada de perfil:
 *
 *   POST /api/auth/register  -> cria usuário (senha vira HASH
 *                               argon2 no service; texto puro
 *                               JAMAIS toca o banco)
 *   POST /api/auth/login     -> confere credenciais e devolve
 *                               { token, user } (JWT assinado)
 *   GET  /api/auth/me        -> devolve o usuário do token
 *                               (protegida por requireAuth)
 *
 * O controller e o service cuidam da tradução HTTP e das regras
 * de identidade; a tabela users nasce na migration Prisma da AUTH.
 * ------------------------------------------------------------ */
import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { loginSchema, registerSchema } from "../validation/auth.schemas";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), authController.register);
authRouter.post("/login", validate(loginSchema), authController.login);
authRouter.get("/me", requireAuth, authController.me)
