import "dotenv/config"
import type { SignOptions } from "jsonwebtoken";

const secret = process.env.JWT_SECRET;
if (!secret || secret === "troque-este-valor") {
    throw new Error("JWT_SECRET ausente ou não configurado. Configure o .env local.");
}

const expiresIn = process.env.JWT_EXPIRES_IN ?? "15m";

export const env = {
    jwtSecret: secret,
    jwtExpiresIn: expiresIn as SignOptions["expiresIn"],
}