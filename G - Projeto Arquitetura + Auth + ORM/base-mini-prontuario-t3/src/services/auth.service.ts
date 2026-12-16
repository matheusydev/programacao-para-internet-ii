import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { ConflictError, UnauthorizedError } from "../errors/HttpError";
import type { UsersRepository, User, UserRole } from "../repositories/users.repository";
import type { LoginInput, RegisterInput } from "../validation/auth.schemas";
import { env } from "../config/env";

let repository: UsersRepository | undefined;

export function configureUsersRepository(repo: UsersRepository) {
    repository = repo;
}

function repo(): UsersRepository {
    if (!repository) {
        throw new Error("UsersRepository não configurado (veja src/app.ts).");
    }
    return repository;
}

function publicUser(user: User) {
    return { id: user.id, name: user.name, role: user.role };
}

export async function register(input: RegisterInput) {
    const email = input.email.trim().toLowerCase();
    if (await repo().findByEmail(email)) {
        throw new ConflictError("Já existe uma conta com este e-mail.");
    }
    const passwordHash = await argon2.hash(input.password);
    const user = await repo().create({
        name: input.name,
        email,
        passwordHash,
        role: input.role as UserRole,
    });
    return publicUser(user);
}

const DUMMY_HASH = await argon2.hash("credencial-ficticia-que-nao-e-uma-conta");

export async function login(input: LoginInput) {
    const email = input.email.trim().toLowerCase();
    const user = await repo().findByEmail(email);
    const valid = await argon2.verify(user?.passwordHash ?? DUMMY_HASH, input.password).catch(() => false);
    if (!user || !valid) {
        throw new UnauthorizedError("Credenciais inválidas.");
    }

    const token = jwt.sign(
        { name: user.name, role: user.role },
        env.jwtSecret,
        { algorithm: "HS256", subject: String(user.id), expiresIn: env.jwtExpiresIn },
    );
    return { token, user: publicUser(user) };
}