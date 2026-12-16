/**
 * ============================================================
 * TRILHA AUTH — o guarda na porta
 * ------------------------------------------------------------
 * Na Arquitetura Hexagonal, este arquivo é um ADAPTER DE ENTRADA:
 * o guarda fica na PORTA (middleware), nunca dentro da cozinha
 * (service). O service recebe "quem é o usuário" já resolvido.
 * ============================================================
 */
import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../errors/HttpError";
import { env } from "../config/env";
import type { NextFunction, Request, Response } from "express";
import { ForbiddenError } from "../errors/HttpError";

/** O que o token comprova sobre quem chamou. */
export type AuthenticatedUser = {
  id: number;
  name: string;
  role: "admin" | "profissional" | "recepcao";
};

type TokenClaims = { 
  sub: string; 
  name: string;
  role: AuthenticatedUser["role"]
};

const roles = new Set(["admin", "profissional", "recepcao"]);

function isClaims(value: unknown): value is TokenClaims {
  if (!value || typeof value !== "object") {
    return false;
  }
  
  const claims = value as Record<string, unknown>;
  return typeof claims.sub === "string" && /^\d+$/.test(claims.sub) &&  typeof claims.name === "string" && roles.has(String(claims.role));
}

// Anexamos o usuário autenticado ao Request para os controllers lerem.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/* AUTH-5: converte o bearer token em usuário autenticado. JWTs
   ausentes, adulterados ou expirados viram 401 pelo errorHandler. */

export function requireAuth(request: Request, _response: Response, next: NextFunction) {
  const header = request.get("authorization");
  const match = header?.match(/^Bearer ([^\s]+)$/i);
  if (!match) {
    return next(new UnauthorizedError("Autenticação necessária."));
  }
  try {
    const payload: unknown = jwt.verify(match[1]!, env.jwtSecret, {algorithms: ["HS256"]});
    if (!isClaims(payload)) {
      return next(new UnauthorizedError("Autenticação necessária."));
    }
    request.user = { id: Number(payload.sub), name: payload.name, role: payload.role };
    return next();
  } catch {
    return next(new UnauthorizedError("Autenticação necessária."));
  }
}
/* AUTH-6: verifica os papéis autorizados para uma rota. */

export function requireRole(...allowed: AuthenticatedUser["role"][]) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.user) {
      return next(new UnauthorizedError("Autenticação necessária."));
    }

    if (!allowed.includes(request.user.role)) {
      return next(new ForbiddenError("Você não tem permissão para esta ação."));
    }

    return next();
  }
}
