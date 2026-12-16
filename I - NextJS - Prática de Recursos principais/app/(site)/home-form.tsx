"use client";

import { useActionState } from "react";
import { gerarWrapped } from "@/lib/actions";
import { initialActionState } from "@/lib/action-types";

// Com username, o campo de texto vira um input hidden e o botão gera o Wrapped desse usuário.
export function HomeForm({ username }: { username?: string }) {
  const [state, formAction, pending] = useActionState(gerarWrapped, initialActionState);

  return (
    <form action={formAction} className="w-full max-w-xl">
      {!username && <label className="mb-2 block text-sm font-semibold" htmlFor="github-username">Usuário do GitHub</label>}
      <div className={`flex flex-col gap-3 sm:flex-row ${username ? "justify-center" : ""}`}>
        {username ? (
          <input name="username" type="hidden" value={username} />
        ) : (
          <input
            autoComplete="off"
            className="min-w-0 flex-1 rounded-full border border-zinc-300 bg-white px-5 py-3 outline-none focus:border-violet-700 focus:ring-2 focus:ring-violet-200"
            id="github-username"
            name="username"
            pattern="[A-Za-z0-9](?:-?[A-Za-z0-9]){0,38}"
            placeholder="ex.: octocat"
            required
            type="text"
          />
        )}
        <button className="rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Gerando…" : username ? `Gerar o Wrapped de ${username}` : "Gerar Wrapped"}
        </button>
      </div>
      <p aria-live="polite" className={`mt-3 text-sm ${state.status === "error" ? "text-rose-700" : "text-zinc-600"}`}>
        {state.message || "As métricas são buscadas no GitHub e salvas para compartilhar."}
      </p>
    </form>
  );
}
