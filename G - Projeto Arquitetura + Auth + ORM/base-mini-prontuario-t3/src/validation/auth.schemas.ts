/**
 * ------------------------------------------------------------
 * AUTH-4 — Schemas de registro e login
 * ------------------------------------------------------------
 * Crie e exporte:
 *   registerSchema: { name, email (z.email()), password (min 8),
 *                     role: z.enum(["admin","profissional","recepcao"]) }
 *   loginSchema:    { email, password }
 *
 * Pergunta de projeto (responda no README): por que o schema de
 * REGISTRO valida o tamanho mínimo da senha, mas o de LOGIN não
 * deve rejeitar senha curta com 400? (Dica: o que um atacante
 * aprende com cada resposta diferente?)
 * ------------------------------------------------------------ */
import { z } from "zod";

const emailSchema = z.email().trim().toLowerCase();

export const registerSchema = z.object({
    name: z.string().trim().min(1, "Informe o nome."),
    email: emailSchema,
    password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
    role: z.enum(["admin", "profissional", "recepcao"]),
});

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "informe a senha."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
