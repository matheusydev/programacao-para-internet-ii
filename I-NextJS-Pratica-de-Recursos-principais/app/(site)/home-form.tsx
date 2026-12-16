"use client";

import { Icon } from "./ui-icon";
import { useActionState } from "react";
import { gerarWrapped } from "@/lib/actions";
import { initialActionState } from "@/lib/action-types";

// Com username, o campo de texto vira um input hidden e o botão gera o Wrapped desse usuário.
export function HomeForm({ username }: { username?: string }) {
  const [state, formAction, pending] = useActionState(gerarWrapped, initialActionState);

  return (
    <form action={formAction} className="w-full max-w-xl">
      {!username && <label className="sr-only" htmlFor="github-username">Usuário do GitHub</label>}
      <div className={`flex flex-col gap-3 sm:flex-row ${username ? "justify-center" : ""}`}>
        {username ? (
          <input name="username" type="hidden" value={username} />
        ) : (
          <div className="relative min-w-0 flex-1">
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-5 flex items-center font-bold text-ink">@</span>
            <input
              autoCapitalize="none"
              autoComplete="off"
              className="w-full rounded-[.875rem] border-2 border-ink bg-white py-3.5 pl-11 pr-4 font-medium text-ink placeholder:text-zinc-600"
              id="github-username"
              name="username"
              pattern="[A-Za-z0-9](?:-?[A-Za-z0-9]){0,38}"
              placeholder="usuário"
              required
              spellCheck={false}
              type="text"
            />
          </div>
        )}
        <button className="action" aria-busy={pending} disabled={pending} type="submit">
          {pending ? "Gerando…" : username ? `Gerar o Wrapped de ${username}` : "Gerar Wrapped"}
          <Icon name={pending ? "loading" : "arrow"} />
        </button>
      </div>
      <p aria-live="polite" className={`empty:hidden mt-4 text-sm ${state.status === "error" ? (username ? "text-rose-300" : "font-semibold text-red-800") : ""}`}>
        {state.message}
      </p>
    </form>
  );
}
