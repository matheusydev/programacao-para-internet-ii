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
    <form action={formAction} className="mt-8 rounded-3xl border border-zinc-200 bg-white p-6">
      <input type="hidden" name="username" value={username} />
      <p className="font-semibold">Como foi esse Wrapped?</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {reactions.map(({ kind, label }) => (
          <button
            key={kind}
            className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium hover:border-violet-500 hover:bg-violet-50 disabled:opacity-50"
            disabled={pending}
            name="kind"
            type="submit"
            value={kind}
          >
            {label} <span className="ml-1 text-zinc-500">{counts[kind]}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-3 text-sm ${state.status === "error" ? "text-rose-700" : "text-zinc-600"}`}>
        {pending ? "Salvando reação…" : state.message}
      </p>
    </form>
  );
}
