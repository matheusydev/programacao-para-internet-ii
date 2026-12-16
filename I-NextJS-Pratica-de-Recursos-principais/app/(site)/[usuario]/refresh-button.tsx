"use client";

import { useActionState } from "react";
import { atualizarWrapped } from "@/lib/actions";
import { initialActionState } from "@/lib/action-types";

export function RefreshButton({ username }: { username: string }) {
  const [state, formAction, pending] = useActionState(atualizarWrapped, initialActionState);

  return (
    <form action={formAction} className="flex flex-col items-center gap-2">
      <input type="hidden" name="username" value={username} />
      <button className="rounded-full border border-white/20 px-6 py-3 font-semibold hover:bg-white/10 disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Atualizando…" : "Atualizar dados"}
      </button>
      {state.message && <p aria-live="polite" className={`text-sm ${state.status === "error" ? "text-rose-400" : "text-zinc-400"}`}>{state.message}</p>}
    </form>
  );
}
