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
    <form action={formAction} aria-busy={pending}>
      <input type="hidden" name="username" value={username} />
      <p className="font-bold">Como foi esse Wrapped?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {reactions.map(({ kind, emoji, label }) => (
          <button
            key={kind}
            className="flex min-h-11 grow cursor-pointer items-center justify-center gap-1 rounded-xl border-2 border-black bg-paper px-2 text-sm font-bold shadow-[2px_2px_black] hover:bg-lilac disabled:cursor-wait"
            disabled={pending}
            name="kind"
            type="submit"
            value={kind}
          >
            <span className="text-lg leading-none">{emoji}</span> {label} <span className="tabular-nums">{counts[kind]}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-2 text-sm empty:hidden ${state.status === "error" ? "font-semibold" : "opacity-80"}`}>
        {pending ? "Salvando reação…" : state.message}
      </p>
    </form>
  );
}
