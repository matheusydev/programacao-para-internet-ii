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
          <div className="relative min-w-0 flex-1">
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-5 flex items-center font-semibold text-accent">@</span>
            <input
              autoCapitalize="none"
              autoComplete="off"
              className="w-full rounded-full border border-white/20 bg-white/5 py-3 pl-11 pr-5 placeholder:text-zinc-400"
              id="github-username"
              name="username"
              pattern="[A-Za-z0-9](?:-?[A-Za-z0-9]){0,38}"
              placeholder="octocat"
              required
              spellCheck={false}
              type="text"
            />
          </div>
        )}
        <button className="rounded-full bg-accent px-6 py-3 font-semibold text-black hover:bg-accent/85 disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Gerando…" : username ? `Gerar o Wrapped de ${username}` : "Gerar Wrapped →"}
        </button>
      </div>
      <p aria-live="polite" className={`mt-3 text-sm ${state.status === "error" ? "text-rose-400" : "text-zinc-400"}`}>
        {state.message || "As métricas são buscadas no GitHub e salvas para compartilhar."}
      </p>
    </form>
  );
}
