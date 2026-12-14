"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { GithubApiError } from "./github";
import { generateWrappedMetrics } from "./metrics";
import { getWrapped, insertReaction, saveWrapped } from "./wrapped";
import type { ReactionKind } from "./types";

export type ActionState = {
  status: "idle" | "error" | "success";
  message: string;
};

export const initialActionState: ActionState = { status: "idle", message: "" };

function isValidUsername(username: string) {
  return /^[a-zA-Z0-9](?:-?[a-zA-Z0-9]){0,38}$/.test(username);
}

function formValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function errorMessage(error: unknown) {
  if (error instanceof GithubApiError) {
    if (error.status === 404) return "Esse usuário do GitHub não foi encontrado.";
    if (error.status === 403 || error.status === 429) return "O limite da API do GitHub foi atingido. Tente novamente mais tarde.";
  }
  return "Não foi possível concluir a operação. Tente novamente.";
}

export async function gerarWrapped(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  const username = formValue(formData, "username");
  if (!isValidUsername(username)) {
    return { status: "error", message: "Digite um nome de usuário válido do GitHub." };
  }

  const year = new Date().getFullYear();
  try {
    const metrics = await generateWrappedMetrics(username, year);
    await saveWrapped(metrics.username, year, metrics);
    updateTag(`wrapped-${metrics.username.toLowerCase()}`);
    updateTag("wrapped-ranking");
    redirect(`/${encodeURIComponent(metrics.username)}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { status: "error", message: errorMessage(error) };
  }
}

export async function atualizarWrapped(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  const username = formValue(formData, "username");
  if (!isValidUsername(username)) {
    return { status: "error", message: "O nome de usuário deste Wrapped é inválido." };
  }

  updateTag(`github-${username.toLowerCase()}`);
  const year = new Date().getFullYear();
  try {
    const metrics = await generateWrappedMetrics(username, year);
    await saveWrapped(metrics.username, year, metrics);
    updateTag(`wrapped-${metrics.username.toLowerCase()}`);
    updateTag("wrapped-ranking");
    redirect(`/${encodeURIComponent(metrics.username)}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return { status: "error", message: errorMessage(error) };
  }
}

export async function reagir(previousState: ActionState, formData: FormData): Promise<ActionState> {
  void previousState;
  const username = formValue(formData, "username");
  const kind = formValue(formData, "kind") as ReactionKind;
  if (!isValidUsername(username) || !["fogo", "palmas", "uau"].includes(kind)) {
    return { status: "error", message: "Essa reação não é válida." };
  }

  try {
    const wrapped = await getWrapped(username, new Date().getFullYear());
    if (!wrapped) return { status: "error", message: "Wrapped não encontrado." };
    await insertReaction(wrapped.id, kind);
    updateTag(`wrapped-${wrapped.username}`);
    updateTag("wrapped-ranking");
    return { status: "success", message: "Obrigado pela reação!" };
  } catch {
    return { status: "error", message: "Não foi possível salvar sua reação. Tente novamente." };
  }
}
