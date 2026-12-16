"use client";

import { useActionState } from "react";
import { reagir } from "@/lib/actions";
import { initialActionState } from "@/lib/action-types";
import type { ReactionCounts } from "@/lib/types";

const reactions = [
  { kind: "fogo", label: "🔥 Fogo" },
  { kind: "palmas", label: "👏 Palmas" },
  { kind: "uau", label: "🤯 Uau" },
] as const;

export function ReactionForm({ username, counts }: { username: string; counts: ReactionCounts }) {
  const [state, formAction, pending] = useActionState(reagir, initialActionState);

  return (
    <form action={formAction} className="mt-8 rounded-3xl border border-current/25 p-6">
      <input type="hidden" name="username" value={username} />
      <p className="font-semibold">Como foi esse Wrapped?</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {reactions.map(({ kind, label }) => (
          <button
            key={kind}
            className="rounded-full border border-current/40 px-4 py-2 text-sm font-medium hover:bg-current/10 disabled:opacity-50"
            disabled={pending}
            name="kind"
            type="submit"
            value={kind}
          >
            {label} <span className="ml-1 tabular-nums opacity-80">{counts[kind]}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-3 text-sm ${state.status === "error" ? "font-semibold" : "opacity-80"}`}>
        {pending ? "Salvando reação…" : state.message}
      </p>
    </form>
  );
}
