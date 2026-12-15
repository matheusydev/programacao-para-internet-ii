import { Prisma } from "@prisma/client";
import { ConflictError } from "../errors/HttpError";
import { prisma } from "./prisma-client";
import type { NewUser, User, UsersRepository } from "./users.repository";

function toUser(record: {
    id: number;
    name: string;
    email: string;
    passwordHash: string;
    role: string;
}): User {
    if (record.role !== "admin" && record.role !== "profissional" && record.role !== "recepcao") {
        throw new Error("Papel inválido armazenado em users.");
    }
    return { ...record, role: record.role };
}

export class PrismaUsersRepository implements UsersRepository {
    async findByEmail(email: string): Promise<User | null> {
        const record = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase()}});
        return record ? toUser(record) : null;
    }

    async create(data: NewUser): Promise<User> {
        try {
            const record = await prisma.user.create({
                data: { ...data, email: data.email.trim().toLowerCase() },
            });
            return toUser(record);
        }   catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                throw new ConflictError("Já existe uma conta com este e-mail.");
            }
            throw error;
        }
    }
}