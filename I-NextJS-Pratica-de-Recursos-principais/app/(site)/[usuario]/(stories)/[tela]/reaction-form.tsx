"use client";

import { useActionState } from "react";
import { reagir } from "@/lib/actions";
import { initialActionState } from "@/lib/action-types";
import type { ReactionCounts } from "@/lib/types";

const reactions = [
  { kind: "fogo", emoji: "🔥", label: "Fogo" },
  { kind: "palmas", emoji: "👏", label: "Palmas" },
  { kind: "uau", emoji: "🤯", label: "Uau" },
] as const;

export function ReactionForm({ username, counts }: { username: string; counts: ReactionCounts }) {
  const [state, formAction, pending] = useActionState(reagir, initialActionState);

  return (
    <form action={formAction} className="mt-8">
      <input type="hidden" name="username" value={username} />
      <p className="font-semibold">Como foi esse Wrapped?</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {reactions.map(({ kind, emoji, label }) => (
          <button
            key={kind}
            className="flex items-center gap-2 rounded-full bg-black/15 px-4 py-2 text-sm font-semibold hover:bg-black/20 disabled:opacity-50"
            disabled={pending}
            name="kind"
            type="submit"
            value={kind}
          >
            <span className="text-2xl leading-none">{emoji}</span> {label} <span className="tabular-nums">{counts[kind]}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-3 text-sm ${state.status === "error" ? "font-semibold" : "opacity-80"}`}>
        {pending ? "Salvando reação…" : state.message}
      </p>
    </form>
  );
}
