import Image from "next/image";
import type { ReactionCounts, WrappedRow } from "@/lib/types";

// Destaques do Wrapped, usados na página /compartilhar e no modal.
export function SummaryCard({ wrapped, reactions }: { wrapped: WrappedRow; reactions: ReactionCounts }) {
  const { username, profile, totals, languages, featuredRepository, rhythm } = wrapped.data;
  const highlights = [
    ["Linguagem nº 1", languages[0]?.name ?? "sem dados"],
    ["Repositório destaque", featuredRepository?.name ?? "sem dados"],
    ["Dia mais ativo", rhythm.busiestDay],
  ];

  return (
    <article className="rounded-3xl border border-violet-200 bg-violet-50 p-6 text-zinc-900">
      <header className="flex items-center gap-4">
        <Image className="rounded-full" src={profile.avatarUrl} alt={`Avatar de ${username}`} width={64} height={64} />
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-bold">{profile.name ?? username}</h2>
          <p className="text-sm font-semibold text-violet-700">GitHub Wrapped {wrapped.year}</p>
        </div>
      </header>
      <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
        {[
          ["Repositórios", totals.publicRepositories],
          ["Estrelas", totals.stars],
          ["Seguidores", totals.followers],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse rounded-2xl bg-white px-2 py-3">
            <dt className="text-xs text-zinc-600">{label}</dt>
            <dd className="text-xl font-bold text-violet-800">{Number(value).toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>
      <dl className="mt-5 space-y-2 text-sm">
        {highlights.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-zinc-600">{label}</dt>
            <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-zinc-700">🔥 {reactions.fogo} · 👏 {reactions.palmas} · 🤯 {reactions.uau}</p>
    </article>
  );
}

export function SummaryCardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-violet-200 bg-violet-50 p-6" aria-busy="true" aria-label="Carregando resumo do Wrapped">
      <div className="flex items-center gap-4">
        <div className="size-16 rounded-full bg-zinc-200" />
        <div className="space-y-2">
          <div className="h-7 w-40 rounded bg-zinc-200" />
          <div className="h-4 w-32 rounded bg-violet-100" />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="h-17 rounded-2xl bg-white" />
        <div className="h-17 rounded-2xl bg-white" />
        <div className="h-17 rounded-2xl bg-white" />
      </div>
      <div className="mt-5 h-19 rounded bg-zinc-100" />
      <div className="mt-5 h-5 w-32 rounded bg-zinc-100" />
    </div>
  );
}
