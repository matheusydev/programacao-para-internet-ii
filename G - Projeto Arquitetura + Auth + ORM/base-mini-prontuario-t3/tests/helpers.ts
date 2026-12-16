/**
 * Sobe o app real numa porta efêmera (porta 0 = o SO escolhe uma
 * livre) e devolve uma função `api()` para chamar a API com o
 * fetch nativo do Node. Nenhum mock: é o servidor de verdade.
 */
import type { Server } from "node:http";
import { app } from "../src/app";

export async function startServer(): Promise<{ base: string; server: Server }> {
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      resolve({ base: `http://127.0.0.1:${port}`, server });
    });
  });
}

export function jsonRequest(base: string) {
  return (path: string, options: RequestInit = {}) =>
    fetch(`${base}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
    });
}

/** CNS aleatório para os testes não colidirem entre execuções. */
export function randomCns(): string {
  return `7${Math.floor(Math.random() * 1e14).toString().padStart(14, "0")}`;
}

export async function professionalApi(base: string) {
  const api = jsonRequest(base);
  const suffix = Math.floor(Math.random() * 1e9);
  const credentials = {
    name: "Profissional Smoke",
    email: `smoke.${suffix}@teste.local`,
    password: "senha-forte-de-teste",
    role: "profissional",
  };
  const registered = await api("/api/auth/register", {
    method: "POST", body: JSON.stringify(credentials),
  });

  if (registered.status !== 201) {
    throw new Error(`Register de teste retornou ${registered.status}.`);
  }

  const logged = await api("/api/auth/login", {
    method: "POST", body: JSON.stringify({ email: credentials.email, password: credentials.password}),
  });

  if (logged.status != 200) {
    throw new Error(`Login de teste retornou ${logged.status}.`);
  }

  const { token } = await logged.json() as { token: string};
  const authenticatedApi = (path: string, options: RequestInit = {}) => api(path, {
    ...options,
    headers: { ...(options.headers ?? {}), Authorization: `Bearer ${token}`},
  });
  return { api: authenticatedApi, token };
}
