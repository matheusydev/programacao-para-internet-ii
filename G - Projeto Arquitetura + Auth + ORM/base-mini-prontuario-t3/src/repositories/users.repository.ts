export type UserRole = "admin" | "profissional" | "recepcao";

export type User = {
    id: number;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
};

export type NewUser = Omit<User, "id">

export interface UsersRepository {
    findByEmail(email: string): Promise<User | null>;
    create(data: NewUser): Promise<User>;
}